import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { JobPage } from "@/components/sections/JobPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import { careersAreDemo, type Job } from "@/content/careers"
import { getJob, getJobs } from "@/services/careerService"
import { breadcrumbJsonLd, organization } from "@/utils/jsonLd"

type Props = { params: Promise<{ slug: string }> }

/** Open jobs are built ahead of time; an unknown slug is a 404. */
export const dynamicParams = true

/** Rebuilt at most hourly, so a job that has closed turns into a 404. */
export const revalidate = 3600

export async function generateStaticParams() {
  return (await getJobs()).map(({ slug }) => ({ slug }))
}

const employmentType: Record<Job["employment"], string> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Contract: "CONTRACTOR",
  Internship: "INTERN",
}

/** schema.org JobPosting, for a real job that is open. */
function jobPostingJsonLd(job: Job): Record<string, unknown> {
  const escape = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  const list = (items: readonly string[]) =>
    `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`
  const description = [
    ...job.about.map((paragraph) => `<p>${escape(paragraph)}</p>`),
    "<h3>What you’ll do</h3>",
    list(job.responsibilities),
    "<h3>What you’ll bring</h3>",
    list(job.requirements),
  ].join("")
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description,
    datePosted: job.postedAt,
    validThrough: job.closesAt,
    employmentType: employmentType[job.employment],
    hiringOrganization: {
      "@type": "Organization",
      name: site.name,
      sameAs: site.url?.href,
    },
    directApply: true,
    ...(job.workplace === "Remote"
      ? { jobLocationType: "TELECOMMUTE" }
      : {
          jobLocation: {
            "@type": "Place",
            address: organization.address,
          },
        }),
    url: site.url ? new URL(paths.job(job.slug), site.url).href : undefined,
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getJob((await params).slug)
  if (!job) return {}
  const canonical = site.url
    ? new URL(paths.job(job.slug), site.url).href
    : undefined
  const title = `${job.title}: ${job.workplace} ${job.employment} Job`
  return {
    title,
    description: job.summary,
    alternates: canonical ? { canonical } : undefined,
    // Sample jobs stay out of search results (see src/content/careers.ts).
    robots: careersAreDemo ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      title: `${job.title} · Careers at ${site.name}`,
      description: job.summary,
      url: canonical,
      siteName: site.name,
    },
    twitter: {
      card: "summary",
      title: `${job.title} · Careers at ${site.name}`,
      description: job.summary,
    },
  }
}

export default async function JobRoute({ params }: Props) {
  const { slug } = await params
  const jobs = await getJobs()
  const job = jobs.find((item) => item.slug === slug)
  if (!job) notFound()
  // Other jobs in the same team first, then the newest.
  const others = jobs
    .filter((item) => item.slug !== job.slug)
    .sort(
      (a, b) =>
        Number(b.department === job.department) -
        Number(a.department === job.department),
    )
    .slice(0, 3)

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Careers", path: paths.careers },
              { name: job.title, path: paths.job(job.slug) },
            ]),
            ...(careersAreDemo ? [] : [jobPostingJsonLd(job)]),
          ]}
        />
      )}
      <JobPage job={job} others={others} />
    </>
  )
}
