import "server-only"

import { cache } from "react"
import { z } from "zod"
import { unwrapApiData } from "@/schemas/apiEnvelope"
import {
  departmentListSchema,
  careerStatsSchema,
  departmentSchema,
  jobPageSchema,
  jobSchema,
  jobSummarySchema,
  type CareerStats,
  type Department,
  type EmploymentType,
  type Job,
  type JobSort,
  type JobSummary,
  type Workplace,
} from "@/schemas/career.schema"
import type { JobApplication } from "@/schemas/jobApplication.schema"
import { ApiError, apiClient, isApiConfigured } from "./apiClient"
import type { Visitor } from "./leadService"

/**
 * Jobs, teams and applications for /careers, from the backend. HR publishes
 * and closes jobs in the dashboard; the backend then revalidates these tags:
 * - "careers": the departments and the numbers (/careers/stats)
 * - "career-jobs": every fetch of jobs, job pages included
 * - "career-job:<slug>": one job page
 *
 * Without a site key, or while the API is down, the board is empty and job
 * pages are 404s: the page itself never breaks. Every search, filter and
 * order is the API's own; the site only shows what it answers. Only open
 * jobs count: the numbers, the sitemap, static params and JobPosting data.
 */

const REVALIDATE = 3600
/** The most jobs asked for at once, and the most pages followed. */
const PAGE_LIMIT = 100
const MAX_PAGES = 20

/** Checks each item on its own: a malformed one is skipped, not fatal. */
function parseEach<T>(
  items: readonly unknown[],
  schema: z.ZodType<T>,
  source: string,
): T[] {
  return items.flatMap((item) => {
    const parsed = schema.safeParse(item)
    if (parsed.success) return [parsed.data]
    console.error(`[careers] Skipped an invalid item from ${source}.`, {
      slug: (item as { slug?: unknown } | null)?.slug,
      issues: z.prettifyError(parsed.error),
    })
    return []
  })
}

/** What GET /careers/jobs can be asked for. */
export type JobQuery = {
  /** Words to find in any field of the card, 2–100 characters. */
  q?: string
  department?: string
  workplace?: Workplace
  employment?: EmploymentType
  /** The board's order; closed jobs always come after the open ones. */
  sort?: JobSort
  /** Also the jobs closed in the last 30 days. */
  closed?: boolean
  /** Leave this job out ("Other open positions"). */
  exclude?: string
}

/** One page of GET /careers/jobs. */
export type JobPage = {
  items: readonly JobSummary[]
  /** The next page's cursor, or null on the last page. */
  nextCursor: string | null
  /** Every job that matches, on all pages. */
  total: number
}

/** Jobs a page of the board shows. */
export const BOARD_PAGE_SIZE = 12

/** A cursor is opaque: only checked for size and characters, then sent back. */
export const isJobCursor = (value: string) => /^[\w.~:=+/-]{1,512}$/.test(value)

/**
 * One page of GET /careers/jobs with these filters, in the API's order. The
 * API does the searching, filtering, sorting and paging. Throws when the
 * API fails or refuses the query.
 */
async function fetchJobPage(
  query: JobQuery,
  { limit, cursor }: { limit: number; cursor?: string },
): Promise<JobPage> {
  const search = new URLSearchParams({
    limit: String(limit),
    sort: query.sort ?? "newest",
  })
  if (query.closed) search.set("closed", "true")
  if (query.q) search.set("q", query.q)
  if (query.department) search.set("department", query.department)
  if (query.workplace) search.set("workplace", query.workplace)
  if (query.employment) search.set("employment", query.employment)
  if (query.exclude) search.set("exclude", query.exclude)
  if (cursor) search.set("cursor", cursor)
  const endpoint = `/careers/jobs?${search}` as const
  const data = jobPageSchema.parse(
    unwrapApiData(
      await apiClient<unknown>(endpoint, {
        tags: ["career-jobs"],
        revalidate: REVALIDATE,
      }),
      endpoint,
    ),
  )
  const items = parseEach(data.items, jobSummarySchema, endpoint)
  return {
    items,
    nextCursor: data.nextCursor,
    total: data.total ?? items.length,
  }
}

/** Every page of GET /careers/jobs, or the first `limit` jobs. */
async function fetchJobs(
  query: JobQuery,
  limit = Number.POSITIVE_INFINITY,
): Promise<readonly JobSummary[]> {
  const jobs: JobSummary[] = []
  let cursor: string | undefined
  for (let page = 0; page < MAX_PAGES && jobs.length < limit; page++) {
    const answer = await fetchJobPage(query, {
      limit: Math.min(PAGE_LIMIT, limit - jobs.length),
      cursor,
    })
    jobs.push(...answer.items)
    if (!answer.nextCursor) break
    cursor = answer.nextCursor
  }
  return jobs
}

const emptyPage: JobPage = { items: [], nextCursor: null, total: 0 }

/**
 * The board as the page first shows it: the first page of jobs, open ones
 * newest first, then those closed in the last 30 days. GET
 * /careers/jobs?closed=true&limit=12.
 */
export const getJobBoard = cache(async (): Promise<JobPage> => {
  if (!isApiConfigured()) return emptyPage
  try {
    return await fetchJobPage({ closed: true }, { limit: BOARD_PAGE_SIZE })
  } catch (error) {
    console.error("[careers] Could not load the jobs; none shown.", error)
    return emptyPage
  }
})

/**
 * Every job people can still apply for, newest first: GET /careers/jobs
 * without `closed`, every page (the sitemap and static params).
 */
export const getOpenJobs = cache(async (): Promise<readonly JobSummary[]> => {
  if (!isApiConfigured()) return []
  try {
    return await fetchJobs({})
  } catch (error) {
    console.error("[careers] Could not load the open jobs.", error)
    return []
  }
})

/**
 * A page of the board's search: the API searches, filters, sorts and pages,
 * closed jobs included (after the open ones). Throws when the API fails or
 * refuses the query.
 */
export async function searchJobs(
  query: Omit<JobQuery, "closed" | "exclude">,
  cursor?: string,
): Promise<JobPage> {
  if (!isApiConfigured()) return emptyPage
  return fetchJobPage(
    { ...query, closed: true },
    { limit: BOARD_PAGE_SIZE, cursor },
  )
}

/**
 * Up to three other open jobs for a job page: the same team first, then
 * the newest. Both lists come from the API (`exclude`, `department`).
 */
export async function getOtherJobs(
  job: Pick<JobSummary, "slug" | "department">,
  count = 3,
): Promise<readonly JobSummary[]> {
  if (!isApiConfigured()) return []
  try {
    const sameTeam = await fetchJobs(
      { exclude: job.slug, department: job.department },
      count,
    )
    if (sameTeam.length >= count) return sameTeam
    const newest = await fetchJobs({ exclude: job.slug }, count * 2)
    const seen = new Set(sameTeam.map(({ slug }) => slug))
    return [...sameTeam, ...newest.filter(({ slug }) => !seen.has(slug))].slice(
      0,
      count,
    )
  } catch (error) {
    console.error("[careers] Could not load the other jobs.", error)
    return []
  }
}

/**
 * The hero's numbers: GET /careers/stats. null when the API cannot say.
 */
export const getCareerStats = cache(async (): Promise<CareerStats | null> => {
  if (!isApiConfigured()) return null
  const endpoint = "/careers/stats"
  try {
    return careerStatsSchema.parse(
      unwrapApiData(
        await apiClient<unknown>(endpoint, {
          tags: ["careers", "career-jobs"],
          revalidate: REVALIDATE,
        }),
        endpoint,
      ),
    )
  } catch (error) {
    console.error("[careers] Could not load /careers/stats.", error)
    return null
  }
})

/**
 * One job with its full description, open or closed in the last 30 days
 * (`status`), or undefined when it is unknown, closed by HR, closed longer
 * ago or not this site's (404 JOB_NOT_FOUND, or 400 for a malformed slug).
 * GET /careers/jobs/{slug}.
 */
export const getJob = cache(async (slug: string): Promise<Job | undefined> => {
  if (!/^[a-z0-9-]{1,160}$/.test(slug) || !isApiConfigured()) return undefined
  const endpoint = `/careers/jobs/${slug}` as const
  try {
    const data = unwrapApiData(
      await apiClient<unknown>(endpoint, {
        tags: ["career-jobs", `career-job:${slug}`],
        revalidate: REVALIDATE,
      }),
      endpoint,
    )
    const parsed = jobSchema.safeParse(data)
    if (!parsed.success)
      throw new Error(`Invalid job from ${endpoint}`, {
        cause: z.prettifyError(parsed.error),
      })
    return parsed.data
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 404 || error.status === 400)
    )
      return undefined
    console.error(`[careers] Could not load ${endpoint}.`, error)
    return undefined
  }
})

/**
 * The teams that hire, in the dashboard's order. GET /careers/departments.
 * Teams without an open job come too; the board shows only those with one.
 */
export const getDepartments = cache(
  async (): Promise<readonly Department[]> => {
    if (!isApiConfigured()) return []
    const endpoint = "/careers/departments"
    try {
      const data = departmentListSchema.parse(
        unwrapApiData(
          await apiClient<unknown>(endpoint, {
            tags: ["careers"],
            revalidate: REVALIDATE,
          }),
          endpoint,
        ),
      )
      return parseEach(data.items, departmentSchema, endpoint).sort(
        (a, b) => a.order - b.order,
      )
    } catch (error) {
      console.error("[careers] Could not load the departments.", error)
      return []
    }
  },
)

/**
 * POST /careers/applications (multipart): the fields, the consent and the
 * CV as `cv`. Returns the backend's reference, e.g. "EXP-2026-00042".
 * Throws ApiError for any non-2xx status.
 */
export async function submitApplication(
  application: JobApplication,
  cv: File,
  visitor: Visitor,
): Promise<{ reference?: string }> {
  const body = new FormData()
  const fields: Record<string, string | undefined> = {
    job: application.job,
    fullName: application.fullName,
    email: application.email,
    phone: application.phone,
    location: application.location,
    linkedinUrl: application.linkedinUrl,
    portfolioUrl: application.portfolioUrl,
    coverLetter: application.coverLetter,
  }
  for (const [name, value] of Object.entries(fields))
    if (value !== undefined) body.set(name, value)
  body.set("consent", "true")
  body.set("cv", cv, cv.name)

  const headers = new Headers()
  if (visitor.ip) headers.set("x-forwarded-for", visitor.ip)
  if (visitor.userAgent) headers.set("user-agent", visitor.userAgent)
  const response = await apiClient<unknown>("/careers/applications", {
    method: "POST",
    body,
    headers,
    revalidate: 0,
  })
  const created = z
    .object({ data: z.object({ reference: z.string().min(1) }).partial() })
    .partial()
    .safeParse(response)
  return {
    reference: created.success ? created.data.data?.reference : undefined,
  }
}
