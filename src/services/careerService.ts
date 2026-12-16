import "server-only"

import { isOpen, jobs, type Job } from "@/content/careers"
import type { JobApplication } from "@/schemas/jobApplication.schema"
import { apiClient } from "./apiClient"
import type { Visitor } from "./leadService"

/**
 * Jobs and applications for /careers.
 *
 * The jobs come from src/content/careers.ts for now (demo data). When the
 * backend serves them, load them here and keep the Job shape, so the pages
 * do not change.
 */

/**
 * Open positions, the newest first. A job leaves the board, its page and the
 * application route once its closing date has passed.
 */
export async function getJobs(): Promise<readonly Job[]> {
  const now = new Date()
  return jobs
    .filter((job) => isOpen(job, now))
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
}

export async function getJob(slug: string): Promise<Job | undefined> {
  return (await getJobs()).find((job) => job.slug === slug)
}

/**
 * POST /careers/applications (multipart): the fields, the job's title and
 * the CV as `cv`. Throws ApiError for any non-2xx status.
 */
export async function submitApplication(
  application: JobApplication,
  job: Job,
  cv: File,
  visitor: Visitor,
): Promise<void> {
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
  body.set("jobTitle", job.title)
  body.set("cv", cv, cv.name)

  const headers = new Headers()
  if (visitor.ip) headers.set("x-forwarded-for", visitor.ip)
  if (visitor.userAgent) headers.set("user-agent", visitor.userAgent)
  await apiClient<unknown>("/careers/applications", {
    method: "POST",
    body,
    headers,
    revalidate: 0,
  })
}
