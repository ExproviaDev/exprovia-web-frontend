import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ServiceDetailPage } from "@/components/sections/ServiceDetailPage"
import { ChatbotPreview } from "@/components/widgets/ChatbotPreview"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import {
  getServiceCatalog,
  getServiceDetail,
  getServicePageIndex,
} from "@/services/contentService"

type Props = { params: Promise<{ slug: string }> }

/**
 * Published services are prerendered at build time. Services published later
 * render on first request and are cached; unknown slugs return 404.
 */
export const dynamicParams = true

export async function generateStaticParams() {
  const services = await getServicePageIndex()
  return services.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await getServiceDetail((await params).slug)
  if (!service) return {}
  const canonical = site.url
    ? new URL(paths.service(service.slug), site.url).href
    : undefined
  const title = `${service.title} | ${site.name}`
  return {
    title: service.title,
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
  const { slug } = await params
  const [service, catalog] = await Promise.all([
    getServiceDetail(slug),
    // Only for the breadcrumb and hero illustration, so a failure just
    // leaves them out.
    getServiceCatalog().catch(() => []),
  ])
  if (!service) notFound()
  const category = catalog.find(({ services }) =>
    services.some(
      ({ id, slug }) => id === service.slug || slug === service.slug,
    ),
  )
  return (
    <ServiceDetailPage
      service={service}
      visual={category?.visual}
      category={
        category && {
          name: category.title,
          path: paths.serviceCategory(category.id),
        }
      }
      demo={
        service.chatScenarios && (
          <ChatbotPreview scenarios={service.chatScenarios} />
        )
      }
    />
  )
}
