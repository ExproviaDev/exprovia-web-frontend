import { formatJobDate } from "@/content/careers"
import type { JobSummary } from "@/schemas/career.schema"

/**
 * What the board shows of a job: `posted` is the formatted date, and
 * `closes` the days left to apply (0 on the last day) and the closing date.
 * A closed job (`status`) stays listed, marked "Closed", without Apply.
 */
export type BoardJob = Pick<
  JobSummary,
  | "slug"
  | "title"
  | "department"
  | "location"
  | "workplace"
  | "employment"
  | "level"
  | "salary"
  | "urgent"
  | "skills"
  | "status"
> & { posted: string; closes?: { days: number; date: string } }

/** A job from the API, as a row of the board. */
export function toBoardJob(job: JobSummary): BoardJob {
  return {
    slug: job.slug,
    title: job.title,
    department: job.department,
    location: job.location,
    workplace: job.workplace,
    employment: job.employment,
    level: job.level,
    salary: job.salary,
    urgent: job.urgent,
    skills: job.skills,
    status: job.status,
    posted: formatJobDate(job.postedAt),
    closes:
      job.closesAt && job.daysLeft !== null
        ? { days: job.daysLeft, date: formatJobDate(job.closesAt) }
        : undefined,
  }
}
