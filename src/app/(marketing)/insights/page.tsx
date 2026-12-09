import type { Metadata } from "next"
import { InsightsPage } from "@/components/sections/InsightsPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { topicLabel } from "@/config/insights"
import { getInsightCategories, getInsights } from "@/services/contentService"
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
  const [insights, topics] = await Promise.all([
    getInsights(),
    getInsightCategories(),
  ])
  // Filters: the API topics in admin order, then any topic it does not list.
  // Topics without articles are hidden by the filter itself.
  const known = new Set(topics.map(({ id }) => id))
  const categories = [
    ...topics.map(({ id, label }) => ({ id, label })),
    ...[...new Set(insights.map(({ category }) => category))]
      .filter((id) => !known.has(id))
      .map((id) => ({ id, label: topicLabel(id) })),
  ]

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
      <InsightsPage insights={insights} categories={categories} />
    </>
  )
}
