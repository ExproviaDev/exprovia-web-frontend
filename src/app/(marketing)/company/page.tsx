import type { Metadata } from "next"
import { CompanyPage } from "@/components/sections/CompanyPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { clientCountries } from "@/content/company"
import {
  getBootstrapData,
  getCaseStudies,
  getReviewSummary,
  getServiceCatalog,
} from "@/services/contentService"
import { breadcrumbJsonLd, organization } from "@/utils/jsonLd"

const description = `Meet Exprovia: the team that designs, builds and runs AI agents, automation and software for growing businesses in ${clientCountries.length} countries.`
const canonical = site.url ? new URL(pages.company, site.url).href : undefined

export const metadata: Metadata = {
  title: "About Exprovia: AI Software Development Company",
  description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    title: `About ${site.name}`,
    description,
    url: canonical,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `About ${site.name}`,
    description,
  },
}

export default async function CompanyRoute() {
  const [pillars, { homepage }, summary, studies] = await Promise.all([
    getServiceCatalog(),
    getBootstrapData(),
    getReviewSummary(),
    getCaseStudies(),
  ])

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            organization,
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Company", path: pages.company },
            ]),
          ]}
        />
      )}
      <CompanyPage
        pillars={pillars}
        clients={homepage.trusted_logos.map(({ company_name }) => company_name)}
        summary={summary}
        studies={studies}
      />
    </>
  )
}
