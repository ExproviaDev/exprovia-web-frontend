import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { InsightArticlePage } from "@/components/sections/InsightArticlePage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages, paths } from "@/config/routes"
import { site } from "@/config/site"
import { pageTitle } from "@/utils/title"
import { getInsight, getInsights } from "@/services/contentService"
import { plainText } from "@/components/ui/InlineText"
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd } from "@/utils/jsonLd"

type Props = { params: Promise<{ slug: string }> }

/**
 * Published articles are built ahead; one published later renders on its
 * first visit, so new articles need no rebuild. Unknown slugs are a 404.
 */
export const dynamicParams = true

export async function generateStaticParams() {
  const insights = await getInsights()
  return insights.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const insight = await getInsight((await params).slug)
  if (!insight) return {}
  const canonical = site.url
    ? new URL(paths.insight(insight.slug), site.url).href
    : undefined
  const images =
    site.url && insight.cover
      ? [
          {
            url: new URL(insight.cover.src, site.url).href,
            alt: insight.cover.alt,
          },
        ]
      : undefined
  // SEO fields from the dashboard, else the title and excerpt.
  const title = pageTitle(insight.seo?.title ?? insight.title)
  const description = insight.seo?.description ?? insight.excerpt
  return {
    title,
    description,
    keywords: insight.seo?.keywords.length ? insight.seo.keywords : undefined,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      siteName: site.name,
      publishedTime: insight.publishedAt,
      modifiedTime: insight.updatedAt ?? insight.publishedAt,
      authors: [insight.author.name],
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  }
}

export default async function InsightRoute({ params }: Props) {
  const [insight, all] = await Promise.all([
    getInsight((await params).slug),
    getInsights(),
  ])
  if (!insight) notFound()

  const bySlug = new Map(all.map((item) => [item.slug, item]))
  const related = (insight.related ?? [])
    .map((slug) => bySlug.get(slug))
    .filter((item) => item !== undefined)
  // Fill up to three with the newest other articles.
  for (const item of all) {
    if (related.length >= 3) break
    if (item.slug !== insight.slug && !related.includes(item))
      related.push(item)
  }

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            articleJsonLd({
              title: insight.title,
              description: insight.excerpt,
              path: paths.insight(insight.slug),
              image: insight.cover?.src,
              publishedAt: insight.publishedAt,
              updatedAt: insight.updatedAt,
              author: insight.author.name,
            }),
            ...(insight.faqs.length > 0
              ? [
                  faqJsonLd(
                    insight.faqs.map(({ question, answer }) => ({
                      question,
                      answer: plainText(answer),
                    })),
                  ),
                ]
              : []),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Insights", path: pages.insights },
              { name: insight.title, path: paths.insight(insight.slug) },
            ]),
          ]}
        />
      )}
      <InsightArticlePage insight={insight} related={related.slice(0, 3)} />
    </>
  )
}
