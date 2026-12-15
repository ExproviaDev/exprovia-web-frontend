import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ServiceCategoryPage } from "@/components/sections/ServiceCategoryPage"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import {
  getServiceCatalog,
  getServiceCategoryDetails,
} from "@/services/contentService"

type Props = { params: Promise<{ slug: string }> }

/**
 * One page per service category, from the same catalog as /services
 * (GET /service-categories when live, otherwise the mock catalog). A category
 * added later renders on its first visit; unknown slugs return 404.
 */
export const dynamicParams = true

export async function generateStaticParams() {
  const catalog = await getServiceCatalog()
  return catalog.map(({ id }) => ({ slug: id }))
}

async function findCategory(slug: string) {
  const catalog = await getServiceCatalog()
  const category = catalog.find(({ id }) => id === slug)
  return category && { category, catalog }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findCategory((await params).slug)
  if (!found) return {}
  const { category } = found
  const description =
    category.description ||
    category.tagline ||
    `${category.title} services from ${site.name}.`
  const canonical = site.url
    ? new URL(paths.serviceCategory(category.id), site.url).href
    : undefined
  const title = `${category.title} Services`
  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      title: `${title} | ${site.name}`,
      description,
      url: canonical,
      siteName: site.name,
    },
    twitter: { card: "summary", title: `${title} | ${site.name}`, description },
  }
}

export default async function ServiceCategoryRoute({ params }: Props) {
  const found = await findCategory((await params).slug)
  if (!found) notFound()
  const { category, catalog } = found
  // The Overview: GET /service-categories/{slug} when live, then the mock
  // text for this slug, then what the catalog list sent.
  const details =
    (await getServiceCategoryDetails(category.id)) ?? category.details
  return (
    <ServiceCategoryPage
      category={category}
      details={details}
      others={catalog.filter(({ id }) => id !== category.id)}
    />
  )
}
