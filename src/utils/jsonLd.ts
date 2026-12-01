import { site } from "@/config/site"

type JsonLdObject = Record<string, unknown>

const absolute = (path: string) =>
  site.url ? new URL(path, site.url).href : undefined

export const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": absolute("#organization"),
  name: site.name,
  url: site.url?.href,
}

export const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url?.href,
  publisher: organization["@id"] ? { "@id": organization["@id"] } : undefined,
}

export function serviceJsonLd(service: {
  name: string
  serviceType?: string
  description: string
  path: string
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.serviceType,
    description: service.description,
    url: absolute(service.path),
    provider: { "@id": organization["@id"] },
  }
}

export function breadcrumbJsonLd(
  items: readonly { name: string; path: string }[],
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absolute(path),
    })),
  }
}

export function faqJsonLd(
  faqs: readonly { question: string; answer: string }[],
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  }
}
