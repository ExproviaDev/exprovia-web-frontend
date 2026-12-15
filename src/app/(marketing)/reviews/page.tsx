import type { Metadata } from "next"
import { ReviewsPage } from "@/components/sections/ReviewsPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { clientCountries as countries } from "@/content/company"
import { clientCountries, reviewThemes } from "@/content/reviews"
import { getReviewSummary, getReviewsPage } from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

const canonical = site.url ? new URL(pages.reviews, site.url).href : undefined

export async function generateMetadata(): Promise<Metadata> {
  // The figures come from GET /reviews/summary; without them, leave them out.
  const summary = await getReviewSummary()
  const description = `Read what clients say about working with Exprovia on AI chatbots, automation, websites and e-commerce${
    summary
      ? `: a ${summary.average} average from ${summary.count} review${summary.count === "1" ? "" : "s"}.`
      : "."
  }`
  return {
    title: "Client Reviews & Testimonials",
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      title: `Client Reviews | ${site.name}`,
      description,
      url: canonical,
      siteName: site.name,
    },
    twitter: {
      card: "summary",
      title: `Client Reviews | ${site.name}`,
      description,
    },
  }
}

export default async function ReviewsRoute() {
  const [firstPage, summary] = await Promise.all([
    // The first page; the wall fetches more through /api/reviews.
    getReviewsPage(),
    getReviewSummary(),
  ])

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Reviews", path: pages.reviews },
            ]),
          ]}
        />
      )}
      <ReviewsPage
        firstPage={firstPage}
        summary={summary}
        countries={countries}
        themes={reviewThemes}
        clientMap={clientCountries}
      />
    </>
  )
}
