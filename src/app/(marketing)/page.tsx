import { HeroSection } from "@/components/sections/HeroSection"
import { TrustSection } from "@/components/sections/TrustSection"
import { BusinessProblemsSection } from "@/components/sections/BusinessProblemsSection"
import { ServicesGrid } from "@/components/sections/ServicesGrid"
import { BusinessGoalsSection } from "@/components/sections/BusinessGoalsSection"
import { AIWorkflowSection } from "@/components/sections/AIWorkflowSection"
import { CaseStudySpotlightSection } from "@/components/sections/CaseStudySpotlightSection"
import { IndustriesSection } from "@/components/sections/IndustriesSection"
import { ProcessSection } from "@/components/sections/ProcessSection"
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection"
import { TestimonialsSection } from "@/components/sections/TestimonialsSection"
import { TechnologyStackSection } from "@/components/sections/TechnologyStackSection"
import { CtaBanner } from "@/components/sections/CtaBanner"
import { InsightsSection } from "@/components/sections/InsightsSection"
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
  getFeaturedSolutionGroups,
  getHomeInsights,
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
    insights,
    solutionGroups,
    summary,
  ] = await Promise.all([
    getBootstrapData(),
    getHomeServiceCards(),
    getHomeInsights(),
    getFeaturedSolutionGroups(),
    getReviewSummary(),
  ])
  // The hero's review figures come from GET /reviews/summary.
  const homepage = withReviewFigures(content, summary)
  // Featured solution groups fill their homepage sections by id.
  const featuredGroup = (id: string) =>
    solutionGroups.find((group) => group.id === id)
  return (
    <main id="main" tabIndex={-1}>
      <JsonLd data={[organization, website, faqJsonLd(faqs)]} />
      <HomeAnimation />
      <HeroSection homepage={homepage} />
      <TrustSection
        logos={homepage.trusted_logos}
        label={homepage.trust_label}
      />
      <BusinessProblemsSection />
      <ServicesGrid services={featuredServices} />
      <BusinessGoalsSection
        group={featuredGroup("business-goal") ?? featuredGroup("goal")}
      />
      <AIWorkflowSection />
      <CaseStudySpotlightSection />
      <IndustriesSection group={featuredGroup("industry")} />
      <ProcessSection />
      <WhyChooseUsSection summary={summary} />
      <TestimonialsSection />
      <TechnologyStackSection />
      <CtaBanner />
      <InsightsSection insights={insights} />
      <FAQSection />
      <ContactSection />
    </main>
  )
}
