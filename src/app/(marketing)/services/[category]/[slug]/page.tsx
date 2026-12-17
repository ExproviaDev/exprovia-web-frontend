import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import { ServiceDetailPage } from "@/components/sections/ServiceDetailPage"
import { ChatbotPreview } from "@/components/widgets/ChatbotPreview"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import { pageTitle } from "@/utils/title"
import {
  getServiceCatalog,
  getServiceDetail,
  getServicePageIndex,
} from "@/services/contentService"

type Props = { params: Promise<{ category: string; slug: string }> }

/**
 * /services/{category}/{service}: a published service page under the
 * category that lists it. Published services are prerendered at build time;
 * services published later render on first request and are cached. Under
 * another category the page moves to its own; unknown slugs return 404.
 */
export const dynamicParams = true

export async function generateStaticParams() {
  const [services, catalog] = await Promise.all([
    getServicePageIndex(),
    getServiceCatalog(),
  ])
  const published = new Set(services.map(({ slug }) => slug))
  return catalog.flatMap(({ id, services }) =>
    services
      .filter((service) => published.has(service.id))
      .map((service) => ({ category: id, slug: service.id })),
  )
}

/** The service and its category, when the page is published and listed. */
async function findService(slug: string) {
  const [service, catalog] = await Promise.all([
    getServiceDetail(slug),
    getServiceCatalog(),
  ])
  const category = catalog.find(({ services }) =>
    services.some(({ id }) => id === service?.slug),
  )
  return service && category && { service, category }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findService((await params).slug)
  if (!found) return {}
  const { service, category } = found
  const canonical = site.url
    ? new URL(paths.service(category.id, service.slug), site.url).href
    : undefined
  const name = pageTitle(service.title)
  const title = `${name} | ${site.name}`
  return {
    title: name,
    description: service.description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      title,
      description: service.description,
      url: canonical,
      siteName: site.name,
    },
    twitter: { card: "summary", title, description: service.description },
  }
}

export default async function ServicePage({ params }: Props) {
  const { category: categoryId, slug } = await params
  const found = await findService(slug)
  if (!found) notFound()
  const { service, category } = found
  // The URL names the category that lists the service; any other moves there.
  if (category.id !== categoryId)
    permanentRedirect(paths.service(category.id, service.slug))
  return (
    <ServiceDetailPage
      service={service}
      path={paths.service(category.id, service.slug)}
      categoryImage={category.imageUrl}
      category={{
        name: category.title,
        path: paths.serviceCategory(category.id),
      }}
      demo={
        service.chatScenarios && (
          <ChatbotPreview scenarios={service.chatScenarios} />
        )
      }
    />
  )
}
