import type { Metadata } from "next"
import { CareersPage } from "@/components/sections/CareersPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { clientCountries } from "@/content/company"
import {
  getCareerStats,
  getDepartments,
  getJobBoard,
} from "@/services/careerService"
import { getReviewSummary } from "@/services/contentService"
import { breadcrumbJsonLd, organization } from "@/utils/jsonLd"

const title = "Careers: AI Engineering and Design Jobs"
const description = `Join Exprovia and build AI agents, automation and software that businesses in ${clientCountries.length} countries run on. See open positions and apply online.`
const canonical = site.url ? new URL(pages.careers, site.url).href : undefined

export const metadata: Metadata = {
  title,
  description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    title: `Careers at ${site.name}`,
    description,
    url: canonical,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `Careers at ${site.name}`,
    description,
  },
}

// Rebuilt at most hourly, so the days left on each job stay current and a job
// leaves the board once its closing date has passed. Publishing or closing a
// job in the dashboard refreshes it sooner (the "career-jobs" tag).
export const revalidate = 3600

// Each job carries JobPosting structured data on its own page (Google's job
// posting guidelines); this overview carries none.
export default async function CareersRoute() {
  const [board, stats, departments, summary] = await Promise.all([
    getJobBoard(),
    getCareerStats(),
    getDepartments(),
    getReviewSummary(),
  ])

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            organization,
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Careers", path: pages.careers },
            ]),
          ]}
        />
      )}
      <CareersPage
        board={board}
        careerStats={stats}
        departments={departments}
        summary={summary}
      />
    </>
  )
}
