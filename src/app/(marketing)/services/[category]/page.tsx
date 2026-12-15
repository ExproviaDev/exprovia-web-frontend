import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import { ServiceCategoryPage } from "@/components/sections/ServiceCategoryPage"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import {
  getServiceCatalog,
  getServiceCategoryPage,
  getServicePath,
} from "@/services/contentService"

type Props = { params: Promise<{ category: string }> }

/**
 * /services/{category}: one page per service category. The hero, Overview
 * and first services come from GET /service-categories/{slug}?limit=12, and
 * "Load more" brings the rest. The catalog (every category) gives the
 * static params, the guide count and the other categories. A category added
 * later renders on its first visit. A service slug (the old
 * /services/{service} links) moves to its page under its category; anything
 * else is a 404.
 */
export const dynamicParams = true

export async function generateStaticParams() {
  const catalog = await getServiceCatalog()
  return catalog.map(({ id }) => ({ category: id }))
}

async function findCategory(slug: string) {
  const catalog = await getServiceCatalog()
  const category = catalog.find(({ id }) => id === slug)
  return category && { category, catalog }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findCategory((await params).category)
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
  const slug = (await params).category
  const found = await findCategory(slug)
  if (!found) {
    const servicePath = await getServicePath(slug)
    if (servicePath) permanentRedirect(servicePath)
    notFound()
  }
  const { category: listed, catalog } = found
  const page = await getServiceCategoryPage(listed.id)
  if (!page) notFound()
  return (
    <ServiceCategoryPage
      category={page.category}
      nextCursor={page.nextCursor}
      // Every service is in the catalog, so the count is not only this page's.
      guides={listed.services.filter(({ slug }) => slug).length}
      others={catalog.filter(({ id }) => id !== listed.id)}
    />
  )
}
