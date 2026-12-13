import type { MetadataRoute } from "next"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import {
  getCaseStudies,
  getInsights,
  getLocations,
  getProjects,
  getServiceCatalog,
  getServicePageIndex,
  getSolutionPageIndex,
} from "@/services/contentService"

/** Published, indexable routes only. Demonstration case studies are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!site.indexable || !site.url) return []
  const [
    services,
    studies,
    locations,
    insights,
    solutions,
    projects,
    categories,
  ] = await Promise.all([
    getServicePageIndex(),
    getCaseStudies(),
    getLocations(),
    getInsights(),
    getSolutionPageIndex(),
    getProjects(),
    getServiceCatalog(),
  ])
  const servicePages = services.map(({ slug, updatedAt }) => ({
    url: new URL(paths.service(slug), site.url).href,
    lastModified: updatedAt,
  }))
  const insightPages = insights.map(({ slug, publishedAt, updatedAt }) => ({
    url: new URL(paths.insight(slug), site.url).href,
    lastModified: updatedAt ?? publishedAt,
  }))
  return [
    ...[
      "/",
      paths.services,
      paths.work,
      paths.company,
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
    ...projects
      .filter(({ hasPage }) => hasPage)
      .map(({ id, updatedAt }) => ({
        url: new URL(paths.project(id), site.url).href,
        lastModified: updatedAt,
      })),
  ]
}
