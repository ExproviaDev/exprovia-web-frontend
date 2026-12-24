import { HeroSection } from "@/components/sections/HeroSection"
import { TrustSection } from "@/components/sections/TrustSection"
import { ServicesGrid } from "@/components/sections/ServicesGrid"
import { HomeSolutionsSection } from "@/components/sections/HomeSolutionsSection"
import { FeaturedCaseStudiesSection } from "@/components/sections/FeaturedCaseStudiesSection"
import { ProcessSection } from "@/components/sections/ProcessSection"
import { EngagementModelsSection } from "@/components/sections/EngagementModelsSection"
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection"
import { TestimonialsSection } from "@/components/sections/TestimonialsSection"
import { InsightsSection } from "@/components/sections/InsightsSection"
import { TechnologyStackSection } from "@/components/sections/TechnologyStackSection"
import { FAQSection } from "@/components/sections/FAQSection"
import { ContactSection } from "@/components/sections/ContactSection"
import { HomeAnimation } from "@/components/widgets/HomeAnimation"
import type { Metadata } from "next"
import { site } from "@/config/site"
import { JsonLd } from "@/components/ui/JsonLd"
import { faqs } from "@/content/faqs"
import { faqJsonLd, organization, website } from "@/utils/jsonLd"

import { withReviewFigures } from "@/content/site"
import {
  getBootstrapData,
  getFeaturedCaseStudies,
  getFeaturedInsights,
  getHomeSolutions,
  getReviewSummary,
} from "@/services/contentService"
import { getHomeServiceCards } from "@/services/serviceCategoryService"

/** The share title: the brand first, then what it builds. */
const shareTitle = `${site.name} | AI Software, Web and Mobile App Development`

export const metadata: Metadata = {
  alternates: site.url ? { canonical: site.url } : undefined,
  openGraph: {
    type: "website",
    title: shareTitle,
    description: site.description,
    siteName: site.name,
    url: site.url,
  },
  twitter: {
    card: "summary",
    title: shareTitle,
    description: site.description,
  },
}
export default async function Home() {
  const [
    { homepage: content },
    featuredServices,
    summary,
    caseStudies,
    insights,
    solutions,
  ] = await Promise.all([
    getBootstrapData(),
    getHomeServiceCards(),
    getReviewSummary(),
    getFeaturedCaseStudies(),
    getFeaturedInsights(),
    getHomeSolutions(),
  ])
  // The hero's review figures come from GET /reviews/summary.
  const homepage = withReviewFigures(content, summary)
  return (
    <main id="main" tabIndex={-1}>
      <JsonLd data={[organization, website, faqJsonLd(faqs)]} />
      <HomeAnimation />
      <HeroSection homepage={homepage} />
      <TrustSection
        logos={homepage.trusted_logos}
        label={homepage.trust_label}
      />
      <ServicesGrid services={featuredServices} />
      <HomeSolutionsSection solutions={solutions} />
      <FeaturedCaseStudiesSection studies={caseStudies} />
      <ProcessSection />
      <TechnologyStackSection />
      <EngagementModelsSection />
      <WhyChooseUsSection />
      <TestimonialsSection />
      <InsightsSection insights={insights} />
      <ContactSection />
      <FAQSection />
    </main>
  )
}
