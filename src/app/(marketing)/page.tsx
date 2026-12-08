import { HeroSection } from "@/components/sections/HeroSection"
import { TrustSection } from "@/components/sections/TrustSection"
import { BusinessProblemsSection } from "@/components/sections/BusinessProblemsSection"
import { ServicesGrid } from "@/components/sections/ServicesGrid"
import { BusinessGoalsSection } from "@/components/sections/BusinessGoalsSection"
import { AIWorkflowSection } from "@/components/sections/AIWorkflowSection"
import { FeaturedWorkSection } from "@/components/sections/FeaturedWorkSection"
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
import { organization, website } from "@/utils/jsonLd"

import {
  getBootstrapData,
  getFeaturedSolutionGroups,
  getFeaturedInsights,
} from "@/services/contentService"
import { getHomeServiceCards } from "@/services/serviceCategoryService"

export const metadata: Metadata = {
  alternates: site.url ? { canonical: site.url } : undefined,
  openGraph: {
    type: "website",
    title: site.title,
    description: site.description,
    siteName: site.name,
    url: site.url,
  },
  twitter: {
    card: "summary",
    title: site.title,
    description: site.description,
  },
}
export default async function Home() {
  const { homepage } = await getBootstrapData()
  const [featuredServices, insights, solutionGroups] = await Promise.all([
    getHomeServiceCards(homepage),
    getFeaturedInsights(),
    getFeaturedSolutionGroups(),
  ])
  // Featured solution groups fill their homepage sections by id.
  const featuredGroup = (id: string) =>
    solutionGroups.find((group) => group.id === id)
  return (
    <main id="main" tabIndex={-1}>
      <JsonLd data={[organization, website]} />
      <HomeAnimation />
      <HeroSection homepage={homepage} />
      <TrustSection
        logos={homepage.trusted_logos}
        label={homepage.trust_label}
      />
      <BusinessProblemsSection />
      <ServicesGrid services={featuredServices} />
      <BusinessGoalsSection group={featuredGroup("goal")} />
      <AIWorkflowSection />
      <FeaturedWorkSection />
      <CaseStudySpotlightSection />
      <IndustriesSection group={featuredGroup("industry")} />
      <ProcessSection />
      <WhyChooseUsSection />
      <TestimonialsSection />
      <TechnologyStackSection />
      <CtaBanner />
      <InsightsSection insights={insights} />
      <FAQSection />
      <ContactSection />
    </main>
  )
}
