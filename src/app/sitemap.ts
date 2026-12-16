import type { MetadataRoute } from "next"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import { careersAreDemo } from "@/content/careers"
import { getJobs } from "@/services/careerService"
import {
  getCaseStudies,
  getInsights,
  getLocations,
  getServiceCatalog,
  getServicePageIndex,
  getSolutionPageIndex,
} from "@/services/contentService"

/**
 * Published, indexable routes only. Demonstration case studies, and /careers
 * while its jobs are sample data, are left out.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!site.indexable || !site.url) return []
  const [services, studies, locations, insights, solutions, categories, jobs] =
    await Promise.all([
      getServicePageIndex(),
      getCaseStudies(),
      getLocations(),
      getInsights(),
      getSolutionPageIndex(),
      getServiceCatalog(),
      careersAreDemo ? [] : getJobs(),
    ])
  // Each published service page, under the category that lists it.
  const updated = new Map(
    services.map(({ slug, updatedAt }) => [slug, updatedAt]),
  )
  const servicePages = categories.flatMap(({ id, services: listed }) =>
    listed
      .filter((service) => updated.has(service.id))
      .map((service) => ({
        url: new URL(paths.service(id, service.id), site.url).href,
        lastModified: updated.get(service.id),
      })),
  )
  const insightPages = insights.map(({ slug, publishedAt, updatedAt }) => ({
    url: new URL(paths.insight(slug), site.url).href,
    lastModified: updatedAt ?? publishedAt,
  }))
  return [
    ...[
      "/",
      paths.services,
      paths.company,
      ...(careersAreDemo ? [] : [paths.careers]),
      ...jobs.map(({ slug }) => paths.job(slug)),
      paths.insights,
      paths.caseStudies,
      paths.solutions,
      paths.reviews,
      ...studies
        .filter(({ demo }) => !demo)
        .map(({ slug }) => paths.caseStudy(slug)),
      ...locations.map(({ slug }) => paths.location(slug)),
      ...categories.map(({ id }) => paths.serviceCategory(id)),
    ].map((path) => ({ url: new URL(path, site.url).href })),
    ...servicePages,
    ...insightPages,
    ...solutions.map(({ slug, updatedAt }) => ({
      url: new URL(paths.solution(slug), site.url).href,
      lastModified: updatedAt,
    })),
  ]
}
