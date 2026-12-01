import type { MetadataRoute } from "next"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import {
  getCaseStudies,
  getLocations,
  getServiceDetails,
} from "@/services/contentService"

/** Published, indexable routes only. Demonstration case studies are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!site.indexable || !site.url) return []
  const [services, studies, locations] = await Promise.all([
    getServiceDetails(),
    getCaseStudies(),
    getLocations(),
  ])
  return [
    "/",
    paths.services,
    ...services.map(({ slug }) => paths.service(slug)),
    ...studies
      .filter(({ demo }) => !demo)
      .map(({ slug }) => paths.caseStudy(slug)),
    ...locations.map(({ slug }) => paths.location(slug)),
  ].map((path) => ({ url: new URL(path, site.url).href }))
}
