import { HeroSection } from "@/features/home/sections/HeroSection"
import { TrustSection } from "@/features/home/sections/TrustSection"
import { BusinessProblemsSection } from "@/features/home/sections/BusinessProblemsSection"
import { ServicesSection } from "@/features/home/sections/ServicesSection"
import { BusinessGoalsSection } from "@/features/home/sections/BusinessGoalsSection"
import { AIWorkflowSection } from "@/features/home/sections/AIWorkflowSection"
import { FeaturedWorkSection } from "@/features/home/sections/FeaturedWorkSection"
import { CaseStudySpotlightSection } from "@/features/home/sections/CaseStudySpotlightSection"
import { IndustriesSection } from "@/features/home/sections/IndustriesSection"
import { ProcessSection } from "@/features/home/sections/ProcessSection"
import { WhyChooseUsSection } from "@/features/home/sections/WhyChooseUsSection"
import { TestimonialsSection } from "@/features/home/sections/TestimonialsSection"
import { TechnologyStackSection } from "@/features/home/sections/TechnologyStackSection"
import { DiscoverySprintSection } from "@/features/home/sections/DiscoverySprintSection"
import { InsightsSection } from "@/features/home/sections/InsightsSection"
import { FAQSection } from "@/features/home/sections/FAQSection"
import { ContactSection } from "@/features/home/sections/ContactSection"
import { HomeAnimation } from "@/features/home/HomeAnimation"
import type { Metadata } from "next"
import { site } from "@/config/site"
import { JsonLd, organization, website } from "@/lib/structured-data"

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
export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <JsonLd data={[organization, website]} />
      <HomeAnimation />
      <HeroSection />
      <TrustSection />
      <BusinessProblemsSection />
      <ServicesSection />
      <BusinessGoalsSection />
      <AIWorkflowSection />
      <FeaturedWorkSection />
      <CaseStudySpotlightSection />
      <IndustriesSection />
      <ProcessSection />
      <WhyChooseUsSection />
      <TestimonialsSection />
      <TechnologyStackSection />
      <DiscoverySprintSection />
      <InsightsSection />
      <FAQSection />
      <ContactSection />
    </main>
  )
}
