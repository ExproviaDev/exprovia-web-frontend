import type { Metadata } from "next"
import { InsightsPage } from "@/components/sections/InsightsPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { topicLabel } from "@/config/insights"
import {
  INSIGHTS_PAGE_SIZE,
  getInsightCategories,
  getInsights,
  getInsightsPage,
} from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

const description =
  "Practical guides on AI agents, automation, web and mobile app development for business owners, with real costs, timelines and trade offs. No jargon."
/** The share title. */
const shareTitle = `${site.name} Insights | Clear thinking on AI for real businesses`
const canonical = site.url ? new URL(pages.insights, site.url).href : undefined

export const metadata: Metadata = {
  title: { absolute: `AI, Web and App Guides for Business | ${site.name}` },
  description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    title: shareTitle,
    description,
    url: canonical,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: shareTitle,
    description,
  },
}

export default async function InsightsRoute() {
  const [page, picks, all, topics] = await Promise.all([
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
    picks.items.find((insight) => insight.featured) ?? page.items[0]
  // "All articles" leaves out the article the hero features. When it is on
  // the first page, that page is asked for with one more, so the grid stays
  // full.
  const firstPage =
    featured &&
    page.nextCursor &&
    page.items.some(({ slug }) => slug === featured.slug)
      ? await getInsightsPage({ limit: INSIGHTS_PAGE_SIZE + 1 })
      : page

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
