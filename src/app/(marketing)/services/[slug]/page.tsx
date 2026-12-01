import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ServiceDetailPage } from "@/components/sections/ServiceDetailPage"
import { ChatbotPreview } from "@/components/widgets/ChatbotPreview"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import { getServiceDetail, getServiceDetails } from "@/services/contentService"

type Props = { params: Promise<{ slug: string }> }

/** Only published services are built; any other slug is a 404. */
export const dynamicParams = false

export async function generateStaticParams() {
  const services = await getServiceDetails()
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
  const service = await getServiceDetail((await params).slug)
  if (!service) notFound()
  return (
    <ServiceDetailPage
      service={service}
      demo={
        service.chatScenarios && (
          <ChatbotPreview scenarios={service.chatScenarios} />
        )
      }
    />
  )
}
