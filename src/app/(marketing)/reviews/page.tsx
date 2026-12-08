import type { Metadata } from "next"
import { ReviewsPage } from "@/components/sections/ReviewsPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import {
  clientCountries,
  reviewSummary,
  reviewThemes,
} from "@/mocks/reviews.mock"
import { getReviews } from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

const description =
  "Read what clients say about working with Exprovia on AI chatbots, automation, websites and e-commerce: a 4.9 average from 593+ reviews."
const canonical = site.url ? new URL(pages.reviews, site.url).href : undefined

export const metadata: Metadata = {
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

export default async function ReviewsRoute() {
  const reviews = await getReviews()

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
        reviews={reviews}
        summary={reviewSummary}
        themes={reviewThemes}
        clientMap={clientCountries}
      />
    </>
  )
}
