import { site } from "@/config/site"

type JsonLdObject = Record<string, unknown>

const absolute = (path: string) =>
  site.url ? new URL(path, site.url).href : undefined

export const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": absolute("#organization"),
  name: site.name,
  legalName: site.legalName,
  url: site.url?.href,
  logo: absolute("/brand/exprovia-logo.svg"),
  description:
    "Exprovia is an AI software development company building AI agents, business automation, websites and mobile apps for growing businesses.",
  email: site.email,
  areaServed: ["GB", "US", "DE", "AU", "CA"],
  knowsAbout: [
    "AI agent development",
    "Business process automation",
    "Web development",
    "Mobile app development",
    "Ecommerce development",
    "Custom software development",
    "LLM integration",
    "Generative engine optimization",
  ],
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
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

export function articleJsonLd(article: {
  title: string
  description: string
  path: string
  image?: string
  publishedAt: string
  updatedAt?: string
  author: string
}): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    url: absolute(article.path),
    mainEntityOfPage: absolute(article.path),
    image: article.image ? absolute(article.image) : undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: { "@type": "Organization", name: article.author },
    publisher: { "@id": organization["@id"] },
  }
}
