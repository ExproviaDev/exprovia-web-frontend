import type { Metadata } from "next"
import { InsightsPage } from "@/components/sections/InsightsPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { topicLabel } from "@/config/insights"
import {
  getInsightCategories,
  getInsights,
  getInsightsPage,
} from "@/services/contentService"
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
  const [firstPage, picks, all, topics] = await Promise.all([
    // The cards: the first page; "Load more" fetches the rest.
    getInsightsPage(),
    // The Editor's pick may be on any page, so it is asked for on its own.
    getInsightsPage({ featured: true, limit: 1 }),
    // Every article, for the counts only (shared with the sitemap).
    getInsights(),
    getInsightCategories(),
  ])
  const counts = new Map<string, number>()
  for (const { category } of all)
    counts.set(category, (counts.get(category) ?? 0) + 1)
  // Filters: the API topics in admin order, then any topic it does not list.
  // Topics without articles are hidden by the filter itself.
  const known = new Set(topics.map(({ id }) => id))
  const categories = [
    ...topics.map(({ id, label }) => ({
      id,
      label,
      count: counts.get(id) ?? 0,
    })),
    ...[...counts]
      .filter(([id]) => !known.has(id))
      .map(([id, count]) => ({ id, label: topicLabel(id), count })),
  ]
  const featured =
    picks.items.find((insight) => insight.featured) ?? firstPage.items[0]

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
        firstPage={firstPage}
        featured={featured}
        total={Math.max(all.length, firstPage.items.length)}
        categories={categories}
      />
    </>
  )
}
