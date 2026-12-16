import type { Metadata } from "next"
import { CareersPage } from "@/components/sections/CareersPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { careersAreDemo } from "@/content/careers"
import { clientCountries } from "@/content/company"
import { getJobs } from "@/services/careerService"
import { getReviewSummary } from "@/services/contentService"
import { breadcrumbJsonLd, organization } from "@/utils/jsonLd"

const title = "Careers: AI Engineering and Design Jobs"
const description = `Join Exprovia and build AI agents, automation and software that businesses in ${clientCountries.length} countries run on. See open positions and apply online.`
const canonical = site.url ? new URL(pages.careers, site.url).href : undefined

export const metadata: Metadata = {
  title,
  description,
  alternates: canonical ? { canonical } : undefined,
  // Sample jobs stay out of search results (see src/content/careers.ts).
  robots: careersAreDemo ? { index: false, follow: true } : undefined,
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
// leaves the board once its closing date has passed.
export const revalidate = 3600

// Each job carries JobPosting structured data on its own page (Google's job
// posting guidelines); this overview carries none.
export default async function CareersRoute() {
  const [jobs, summary] = await Promise.all([getJobs(), getReviewSummary()])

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
      <CareersPage jobs={jobs} summary={summary} />
    </>
  )
}
