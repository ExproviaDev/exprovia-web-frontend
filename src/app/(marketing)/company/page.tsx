import type { Metadata } from "next"
import { CompanyPage } from "@/components/sections/CompanyPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { clientCountryCount } from "@/content/company"
import { getReviewSummary, getServiceCatalog } from "@/services/contentService"
import { breadcrumbJsonLd, organization } from "@/utils/jsonLd"

const description = `Exprovia is an AI software development company building AI agents, automation, websites and mobile apps for growing businesses in ${clientCountryCount} countries.`
const canonical = site.url ? new URL(pages.company, site.url).href : undefined

export const metadata: Metadata = {
  title: { absolute: "About Exprovia | AI Software Development Company" },
  description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    title: `About ${site.name} | The AI and software partner for growing businesses`,
    description,
    url: canonical,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `About ${site.name} | The AI and software partner for growing businesses`,
    description,
  },
}

export default async function CompanyRoute() {
  const [pillars, summary] = await Promise.all([
    getServiceCatalog(),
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
              { name: "Company", path: pages.company },
            ]),
          ]}
        />
      )}
      <CompanyPage pillars={pillars} summary={summary} />
    </>
  )
}
