import type { Metadata } from "next"
import { CaseStudiesPage } from "@/components/sections/CaseStudiesPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { getCaseStudies, getCaseStudiesPage } from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

const description =
  "Solution blueprints and case studies for AI agents, automation, websites and mobile apps by Exprovia, from the first problem statement to the target results."
/** The share title. */
const shareTitle = `${site.name} case studies | From problem to proof`

export const metadata: Metadata = {
  title: { absolute: `AI Solution Blueprints and Case Studies | ${site.name}` },
  description,
  alternates: site.url
    ? { canonical: new URL(pages.caseStudies, site.url).href }
    : undefined,
  openGraph: {
    type: "website",
    title: shareTitle,
    description,
    url: site.url ? new URL(pages.caseStudies, site.url).href : undefined,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: shareTitle,
    description,
  },
}

export default async function CaseStudiesRoute() {
  // The grid pages through the API; the hero counts every case study.
  const [studies, firstPage] = await Promise.all([
    getCaseStudies(),
    getCaseStudiesPage(),
  ])

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Case studies", path: pages.caseStudies },
            ]),
          ]}
        />
      )}
      <CaseStudiesPage studies={studies} firstPage={firstPage} />
    </>
  )
}
