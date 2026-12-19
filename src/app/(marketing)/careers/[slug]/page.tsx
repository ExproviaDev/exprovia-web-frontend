import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { JobPage } from "@/components/sections/JobPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import { getDepartments, getJob, getOpenJobs } from "@/services/careerService"
import { jobPostingJsonLd } from "@/utils/jobPosting"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

type Props = { params: Promise<{ slug: string }> }

/** Open jobs are built ahead of time; one published later, or one that has
 * closed (shown as Closed for 30 days), renders on its first visit. An
 * unknown slug is a 404. */
export const dynamicParams = true

/** Rebuilt at most hourly, so the days left stay current and a job that
 * has closed says so. The backend refreshes it sooner ("career-jobs" and
 * "career-job:<slug>"). */
export const revalidate = 3600

export async function generateStaticParams() {
  return (await getOpenJobs()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getJob((await params).slug)
  if (!job) return {}
  const canonical = site.url
    ? new URL(paths.job(job.slug), site.url).href
    : undefined
  const title =
    job.seo.title || `${job.title}: ${job.workplace} ${job.employment} Job`
  const description = job.seo.description || job.summary
  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      title: `${job.title} · Careers at ${site.name}`,
      description,
      url: canonical,
      siteName: site.name,
    },
    twitter: {
      card: "summary",
      title: `${job.title} · Careers at ${site.name}`,
      description,
    },
  }
}

export default async function JobRoute({ params }: Props) {
  const { slug } = await params
  const job = await getJob(slug)
  if (!job) notFound()
  const [jobs, departments] = await Promise.all([
    getOpenJobs(),
    getDepartments(),
  ])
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
            // A closed job is no longer a job posting.
            ...(job.status === "open" ? [jobPostingJsonLd(job)] : []),
          ]}
        />
      )}
      <JobPage job={job} others={others} departments={departments} />
    </>
  )
}
