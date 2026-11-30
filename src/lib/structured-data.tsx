import { site } from "@/config/site"

export const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": site.url ? new URL("#organization", site.url).href : undefined,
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

export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[]
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}
