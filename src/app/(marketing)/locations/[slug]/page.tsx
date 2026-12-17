import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { LocationPage } from "@/components/sections/LocationPage"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import { pageTitle } from "@/utils/title"
import {
  getCaseStudy,
  getLocation,
  getLocations,
  getServicePath,
} from "@/services/contentService"

type Props = { params: Promise<{ slug: string }> }

/** Only published locations are built; any other slug is a 404. */
export const dynamicParams = false

export async function generateStaticParams() {
  const locations = await getLocations()
  return locations.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const location = await getLocation((await params).slug)
  if (!location) return {}
  const { seo_meta: seo } = location
  const canonical = site.url
    ? new URL(paths.location(location.slug), site.url).href
    : undefined
  return {
    title: pageTitle(seo.meta_title),
    description: seo.meta_description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      title: seo.og_title,
      description: seo.og_description,
      url: canonical,
      siteName: site.name,
      images: seo.og_image ? [seo.og_image] : undefined,
    },
  }
}

export default async function LocationRoute({ params }: Props) {
  const location = await getLocation((await params).slug)
  if (!location) notFound()

  const serviceHref = await getServicePath(location.service.slug)
  const caseStudyHrefs = new Map<string, string>()
  for (const { slug } of location.local_case_studies) {
    if (await getCaseStudy(slug))
      caseStudyHrefs.set(slug, paths.caseStudy(slug))
  }

  return (
    <LocationPage
      location={location}
      serviceHref={serviceHref}
      caseStudyHrefs={caseStudyHrefs}
    />
  )
}
