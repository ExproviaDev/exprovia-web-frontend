import type { Metadata } from "next"
import { CaseStudiesPage } from "@/components/sections/CaseStudiesPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { getCaseStudies, getCaseStudiesPage } from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

const description =
  "Explore Exprovia case studies to see the challenges, solutions and outcomes behind our AI, software and automation projects."

export const metadata: Metadata = {
  title: "Case Studies: AI, Software & Automation Projects",
  description,
  alternates: site.url
    ? { canonical: new URL(pages.caseStudies, site.url).href }
    : undefined,
  openGraph: {
    type: "website",
    title: `Case Studies | ${site.name}`,
    description,
    url: site.url ? new URL(pages.caseStudies, site.url).href : undefined,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `Case Studies | ${site.name}`,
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
