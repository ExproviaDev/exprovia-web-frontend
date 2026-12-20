/**
 * Contract for /careers: the jobs, the teams that hire, from the backend.
 *
 * GET /careers/jobs?closed=true&limit=&cursor=
 *                                   → { items: JobSummary[], nextCursor, total }
 * GET /careers/jobs/{slug}          → Job
 * GET /careers/departments          → { items: Department[] }
 *
 * A job is "open" until the end of its closing day (UTC), then "closed"
 * for 30 days: it stays on the board (after the open ones) and its page
 * says so, without the form. After that, or once HR closes it, it is gone
 * (404 JOB_NOT_FOUND). Unknown extra fields are ignored. List items are
 * checked one by one, so one malformed job is skipped instead of emptying
 * the board.
 */
import { z } from "zod"

export const workplaces = ["Remote", "Hybrid", "On-site"] as const
export type Workplace = (typeof workplaces)[number]

export const employmentTypes = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
] as const
export type EmploymentType = (typeof employmentTypes)[number]

/** The API's orders for GET /careers/jobs (`sort`). */
export const jobSorts = ["newest", "oldest", "closing", "title"] as const
export type JobSort = (typeof jobSorts)[number]

const text = z.string().trim().min(1)
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
/** A list of lines; blank lines are dropped. */
const lines = z
  .array(z.string())
  .catch([])
  .transform((items) => items.map((item) => item.trim()).filter(Boolean))

const salaryUnits = ["HOUR", "DAY", "WEEK", "MONTH", "YEAR"] as const

/** A job as the board lists it. */
export const jobSummarySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,160}$/),
  title: text,
  /** A department id. */
  department: text,
  /** Ready to show, time zone included, e.g. "Austin, TX (US Central Time, UTC-6/-5)". */
  location: text,
  workplace: z.enum(workplaces),
  employment: z.enum(employmentTypes),
  /** e.g. "Senior". */
  level: text,
  /** e.g. "5+ years". */
  experience: z.string().trim().catch(""),
  /** Ready to show, e.g. "$70k – $95k / year"; null hides it. */
  salary: text.nullable().catch(null),
  /** For JobPosting structured data only. */
  baseSalary: z
    .object({
      currency: z.string().regex(/^[A-Z]{3}$/),
      min: z.number().nonnegative().nullable().catch(null),
      max: z.number().nonnegative().nullable().catch(null),
      unit: z.enum(salaryUnits),
    })
    .nullable()
    .catch(null),
  /** For JobPosting structured data only; each part may be missing. */
  jobLocation: z
    .object({
      city: text.nullable().catch(null),
      region: text.nullable().catch(null),
      country: text.nullable().catch(null),
    })
    .nullable()
    .catch(null),
  /** Two-letter country codes a remote job is open to; [] means anywhere. */
  remoteCountries: z.array(z.string().regex(/^[A-Z]{2}$/)).catch([]),
  postedAt: isoDate,
  /** null: no closing date. */
  closesAt: isoDate.nullable().catch(null),
  /** "closed" once the closing day has passed. */
  status: z.enum(["open", "closed"]).catch("open"),
  /** Days left to apply (UTC): 0 on the last day and after; null without a closing date. */
  daysLeft: z.number().int().nonnegative().nullable().catch(null),
  /** Marked "Hiring fast". */
  urgent: z.boolean().catch(false),
  /** One or two sentences for the board and the page's description. */
  summary: text,
  /** Tools and skills, shown as tags. */
  skills: lines,
})
export type JobSummary = z.output<typeof jobSummarySchema>

/** Whether people can still apply. */
export const isOpenJob = (job: Pick<JobSummary, "status">) =>
  job.status === "open"

/** A job's own page. Each list may be empty; its section then hides. */
export const jobSchema = jobSummarySchema.extend({
  about: lines,
  responsibilities: lines,
  requirements: lines,
  niceToHave: lines,
  seo: z
    .object({ title: z.string().trim(), description: z.string().trim() })
    .partial()
    .catch({}),
})
export type Job = z.output<typeof jobSchema>

export const jobPageSchema = z.object({
  items: z.array(z.unknown()),
  nextCursor: z.string().min(1).nullable().catch(null),
  /** Every job that matches, on all pages. */
  total: z.number().int().nonnegative().optional().catch(undefined),
})

/** A team that hires; jobs name one, and the board filters by them. */
export const departmentSchema = z.object({
  id: text,
  label: text,
  tone: z.enum(["p", "s", "t"]).catch("p"),
  order: z.number().catch(0),
  /** The team's open jobs on this website. */
  openJobs: z.number().int().nonnegative().catch(0),
})
export type Department = z.output<typeof departmentSchema>

export const departmentListSchema = z.object({
  items: z.array(z.unknown()),
})

/** GET /careers/stats: the hero's numbers, open jobs only. */
export const careerStatsSchema = z.object({
  openJobs: z.number().int().nonnegative(),
  hiringTeams: z.number().int().nonnegative(),
  remoteJobs: z.number().int().nonnegative(),
  /** Up to four skills the most open jobs ask for: the hero's searches. */
  topSkills: z.array(z.string().trim().min(1)).max(10).catch([]),
})
export type CareerStats = z.output<typeof careerStatsSchema>
