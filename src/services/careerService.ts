import "server-only"

import { cache } from "react"
import { z } from "zod"
import { isOpen } from "@/content/careers"
import { unwrapApiData } from "@/schemas/apiEnvelope"
import {
  departmentListSchema,
  departmentSchema,
  jobPageSchema,
  jobSchema,
  jobSummarySchema,
  type Department,
  type Job,
  type JobSummary,
} from "@/schemas/career.schema"
import type { JobApplication } from "@/schemas/jobApplication.schema"
import { ApiError, apiClient, isApiConfigured } from "./apiClient"
import type { Visitor } from "./leadService"

/**
 * Jobs, teams and applications for /careers, from the backend. HR publishes
 * and closes jobs in the dashboard; the backend then revalidates these tags:
 * - "careers": the departments
 * - "career-jobs": every fetch of jobs, job pages included
 * - "career-job:<slug>": one job page
 *
 * Without a site key, or while the API is down, the board is empty and job
 * pages are 404s: the page itself never breaks.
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

/**
 * Open positions, the newest first. GET /careers/jobs, every page. A job
 * leaves the board once its closing date has passed, even between refreshes.
 */
export const getJobs = cache(async (): Promise<readonly JobSummary[]> => {
  if (!isApiConfigured()) return []
  try {
    const jobs: JobSummary[] = []
    let cursor: string | null = null
    for (let page = 0; page < MAX_PAGES; page++) {
      const search = new URLSearchParams({
        limit: String(PAGE_LIMIT),
        sort: "newest",
      })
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
      jobs.push(...parseEach(data.items, jobSummarySchema, endpoint))
      cursor = data.nextCursor
      if (!cursor) break
    }
    const now = new Date()
    return jobs
      .filter((job) => isOpen(job, now))
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
  } catch (error) {
    console.error("[careers] Could not load the jobs; none shown.", error)
    return []
  }
})

/**
 * One open job with its full description, or undefined when it is closed,
 * unknown or not this site's (404 JOB_NOT_FOUND, or 400 for a malformed
 * slug). GET /careers/jobs/{slug}.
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
    return isOpen(parsed.data) ? parsed.data : undefined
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
