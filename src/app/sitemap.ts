import type { MetadataRoute } from "next"
import { pages } from "@/config/routes"
import { site } from "@/config/site"

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.indexable || !site.url) return []
  return ["/", pages.aiChatbots].map((path) => ({
    url: new URL(path, site.url).href,
  }))
}
