import type { Metadata } from "next"
import { InsightsPage } from "@/components/sections/InsightsPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { insightFilters } from "@/config/insights"
import { getInsights } from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

const description =
  "Practical guides on AI agents, chatbots, automation, AI search and data security for business owners, written by the Exprovia team."
const canonical = site.url ? new URL(pages.insights, site.url).href : undefined

export const metadata: Metadata = {
  title: "Insights: Practical AI Guides for Business",
  description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    title: `Insights & AI Guides | ${site.name}`,
    description,
    url: canonical,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `Insights & AI Guides | ${site.name}`,
    description,
  },
}

export default async function InsightsRoute() {
  const insights = await getInsights()

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Insights", path: pages.insights },
            ]),
          ]}
        />
      )}
      <InsightsPage
        insights={insights}
        categories={insightFilters(insights.map(({ category }) => category))}
      />
    </>
  )
}
