import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { EngineeringCaseStudyPage } from "@/components/sections/case-study/EngineeringCaseStudyPage"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import { getCaseStudies, getCaseStudy } from "@/services/contentService"

type Props = { params: Promise<{ slug: string }> }

/**
 * Published case studies are built ahead of time. A study published later is
 * rendered on its first request, and an unknown slug is a 404.
 */
export const dynamicParams = true

export async function generateStaticParams() {
  const studies = await getCaseStudies()
  return studies.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const study = await getCaseStudy((await params).slug)
  if (!study) return {}
  const canonical = site.url
    ? new URL(paths.caseStudy(study.slug), site.url).href
    : undefined
  return {
    title: `${study.client} Case Study`,
    description: study.summary,
    alternates: canonical ? { canonical } : undefined,
    // Demonstration studies stay out of search results.
    robots: study.demo ? { index: false, follow: true } : undefined,
    openGraph: {
      title: `${study.client} · ${site.name} Case Study`,
      description: study.summary,
      url: canonical,
      images: [{ url: study.cover.src, alt: study.cover.alt }],
    },
  }
}

export default async function CaseStudyRoute({ params }: Props) {
  const study = await getCaseStudy((await params).slug)
  if (!study) notFound()
  return <EngineeringCaseStudyPage study={study} />
}
