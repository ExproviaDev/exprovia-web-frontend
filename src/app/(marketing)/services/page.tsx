import type { Metadata } from "next"
import {
  ServicesOverviewPage,
  servicesFaqs,
} from "@/components/sections/ServicesOverviewPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import {
  getReviewSummary,
  getServiceCatalog,
  getServiceCategoriesPage,
  getServiceGoals,
} from "@/services/contentService"
import { breadcrumbJsonLd, faqJsonLd } from "@/utils/jsonLd"

export const metadata: Metadata = {
  title: "AI Services & Software Development",
  description:
    "Explore Exprovia’s AI agents, web products, commerce, integrations, growth and AI operations services, built around the way your business works.",
  alternates: site.url
    ? { canonical: new URL(pages.services, site.url).href }
    : undefined,
  openGraph: {
    type: "website",
    title: `AI Services & Software Development | ${site.name}`,
    description:
      "Connected AI capabilities to help your business build smarter, move faster and grow with AI.",
    url: site.url ? new URL(pages.services, site.url).href : undefined,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `AI Services & Software Development | ${site.name}`,
    description:
      "Connected AI capabilities to help your business build smarter, move faster and grow with AI.",
  },
}

export default async function ServicesPage() {
  const [pillars, firstPage, goals, summary] = await Promise.all([
    getServiceCatalog(),
    getServiceCategoriesPage(),
    getServiceGoals(),
    getReviewSummary(),
  ])

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Services", path: pages.services },
            ]),
            faqJsonLd(servicesFaqs),
          ]}
        />
      )}
      <ServicesOverviewPage
        pillars={pillars}
        firstPage={firstPage}
        goals={goals}
        summary={summary}
      />
    </>
  )
}
