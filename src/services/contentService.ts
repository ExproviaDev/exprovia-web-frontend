import "server-only"

import { cache } from "react"
import { z } from "zod"
import { anchors, pages, paths } from "@/config/routes"
import { bootstrapMock } from "@/mocks/bootstrap.mock"
import { caseStudies } from "@/mocks/caseStudies.mock"
import { insights } from "@/mocks/insights.mock"
import { locations } from "@/mocks/locations.mock"
import { projects } from "@/mocks/projects.mock"
import { reviews } from "@/mocks/reviews.mock"
import { serviceCatalog, serviceGoals } from "@/mocks/serviceCatalog.mock"
import { serviceDetails } from "@/mocks/serviceDetails.mock"
import { solutionGroups, solutions } from "@/mocks/solutions.mock"
import type {
  BootstrapResponse,
  CaseStudy,
  CaseStudySummary,
  FeaturedService,
  Insight,
  LocationPageResponse,
  MegaMenu,
  Project,
  Review,
  ServiceDetail,
  ServicePageSummary,
  ServiceGoal,
  ServicePillar,
} from "@/types/api.types"
import {
  caseStudyPageSchema,
  caseStudySummarySchema,
} from "@/schemas/caseStudyPage.schema"
import {
  servicePageSchema,
  servicePageSummarySchema,
} from "@/schemas/servicePage.schema"
import {
  solutionGroupSchema,
  solutionPageSchema,
  solutionPageSummarySchema,
  type SolutionGroup,
  type SolutionPage,
  type SolutionPageSummary,
} from "@/schemas/solutionPage.schema"
import {
  projectPageSchema,
  projectSchema,
  type ProjectPage,
} from "@/schemas/projectPage.schema"
import { unwrapApiData } from "@/schemas/apiEnvelope"
import { ApiError, apiClient } from "./apiClient"
import { isLive } from "./contentSource"

const implementedLinks = new Set<string>([
  "/",
  ...Object.values(anchors),
  ...Object.values(pages),
  // Capability and service cards on /services.
  ...serviceCatalog.flatMap(({ id, services }) => [
    paths.catalog(id),
    ...services.map((service) => paths.catalog(service.id)),
  ]),
])
/**
 * Solution pages and groups are backend content, so links to any well-formed
 * /solutions/{slug} or /solutions#{anchor} are accepted.
 */
const solutionLink = /^\/solutions(?:\/|#)[a-z][a-z0-9-]*$/
const href = z
  .string()
  .refine(
    (path) => implementedLinks.has(path) || solutionLink.test(path),
    "Expected a published route or homepage anchor",
  )
const image = z
  .string()
  .refine(
    (src) => /^\/(?!\/)|^https:\/\//.test(src),
    "Expected a local image or HTTPS URL",
  )
const link = z.object({ label: z.string(), href })
const navigationItem = link.extend({
  id: z.string(),
  description: z.string().optional(),
  icon: z.string().optional(),
  badge: z.string().optional(),
})
const tone = z.enum(["p", "s", "t"])
const group = z.enum(["services", "solutions"])
const menuCategory = z.object({
  id: z.string(),
  category_title: z.string(),
  items: z.array(navigationItem),
  menu: group.optional(),
  tone: tone.optional(),
  icon: z.string().optional(),
  href: href.optional(),
  view_all: link.optional(),
})
const menuFeature = z.object({
  href,
  image,
  alt: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  text: z.string(),
  cta: z.string(),
})
const footer = z.object({
  columns: z.array(z.object({ title: z.string(), links: z.array(link) })),
  consultation: link,
  chat: link,
  contacts: z.array(
    link.extend({ detail: z.string(), kind: z.enum(["calendar", "chat"]) }),
  ),
  rating: link,
})
const featuredService = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  features: z.array(z.string()),
  href,
  tone,
  visual: z
    .enum(["agents", "web", "commerce", "integration", "growth", "operations"])
    .optional(),
})

const bootstrapSchema = z.object({
  navigation: z.object({
    mega_menu: z.array(menuCategory),
    quick_links: z.array(navigationItem),
    menu_labels: z.partialRecord(group, z.string()).optional(),
    menu_features: z.partialRecord(group, menuFeature).optional(),
    menu_footers: z
      .partialRecord(group, z.object({ text: z.string(), link }))
      .optional(),
    header_actions: z.object({ consultation: link, chat: link }).optional(),
    footer: footer.optional(),
  }),
  homepage: z.object({
    hero_title: z.string(),
    hero_subtitle: z.string(),
    hero_stats: z.array(
      z.object({
        id: z.string(),
        label: z.string(),
        value: z.string(),
        description: z.string(),
      }),
    ),
    trusted_logos: z.array(
      z
        .object({
          id: z.string(),
          company_name: z.string(),
          logo_url: z.union([z.literal(""), image]),
          width: z.number().int().nonnegative(),
          height: z.number().int().nonnegative(),
        })
        .refine(
          (logo) => !logo.logo_url || (logo.width > 0 && logo.height > 0),
        ),
    ),
    featured_service_ids: z.array(z.string()),
    featured_services: z.array(featuredService).optional(),
    hero_actions: z
      .object({ consultation: link, secondary: link, reviews: link })
      .optional(),
    trust_label: z.string().optional(),
  }),
})

const serviceSummary = z.object({
  id: z.string(),
  title: z.string(),
  short_description: z.string(),
  features: z.array(z.string()),
})

export const getBootstrapData = cache(async (): Promise<BootstrapResponse> => {
  if (process.env.NEXT_PUBLIC_USE_MOCK !== "false") return bootstrapMock
  const data = await apiClient<unknown>("/bootstrap", { tags: ["bootstrap"] })
  const parsed = bootstrapSchema.safeParse(data)
  if (!parsed.success)
    throw new Error("Invalid bootstrap response", { cause: parsed.error })
  return parsed.data
})

export function getMegaMenus(
  navigation: BootstrapResponse["navigation"],
): MegaMenu[] {
  const menus: MegaMenu[] = [
    { id: "services", label: "Services", layout: "m6", columns: [] },
    { id: "solutions", label: "Solutions", layout: "m3", columns: [] },
  ]
  for (const menu of menus) {
    menu.label = navigation.menu_labels?.[menu.id] ?? menu.label
    menu.columns = navigation.mega_menu
      .filter((category) => (category.menu ?? "services") === menu.id)
      .map((category) => ({
        ...category,
        href:
          menu.id === "services" && category.href === anchors.services
            ? pages.services
            : category.href,
        view_all:
          menu.id === "services" && category.view_all?.href === anchors.services
            ? { ...category.view_all, href: pages.services }
            : category.view_all,
        items: category.items.map((item) =>
          menu.id !== "services" || item.href !== anchors.services
            ? item
            : item.label.trim().toLowerCase() === "ai chatbots"
              ? { ...item, href: pages.aiChatbots }
              : { ...item, href: pages.services },
        ),
      }))
    menu.feature = navigation.menu_features?.[menu.id]
    menu.footer = navigation.menu_footers?.[menu.id]
  }
  return menus.filter((menu) => menu.columns.length > 0)
}

export async function getFeaturedServices(
  homepage: BootstrapResponse["homepage"],
): Promise<FeaturedService[]> {
  if (homepage.featured_service_ids.length === 0) return []
  const inline = homepage.featured_services ?? []
  const cards = new Map(inline.map((card) => [card.id, card]))
  if (homepage.featured_service_ids.some((id) => !cards.has(id))) {
    const data = await apiClient<unknown>("/services", { tags: ["services"] })
    const parsed = z.array(serviceSummary).safeParse(data)
    if (!parsed.success)
      throw new Error("Invalid services response", { cause: parsed.error })
    for (const service of parsed.data) {
      if (cards.has(service.id)) continue
      cards.set(service.id, {
        id: service.id,
        title: service.title,
        description: service.short_description,
        features: service.features,
        href: pages.services,
        tone: "p",
      })
    }
  }
  return homepage.featured_service_ids.map((id) => {
    const card = cards.get(id)
    if (!card) throw new Error(`Featured service missing from content: ${id}`)
    return card
  })
}

export function getFooterColumns(navigation: BootstrapResponse["navigation"]) {
  return (
    navigation.footer?.columns ?? [
      { title: "Explore", links: navigation.quick_links },
    ]
  )
}

// ───────── Service detail pages ─────────
// Live: GET /service-pages (published index) and GET /service-pages/{slug}
// (full page, 404 when unpublished). Mock: src/mocks/serviceDetails.mock.ts.
// Both go through servicePageSchema, so mock and live data are normalised the
// same way and empty sections are removed before rendering.
// Revalidate with the "service-pages" tag, or "service-page:<slug>" for one.

const useMock = () => process.env.NEXT_PUBLIC_USE_MOCK !== "false"

function parseServicePage(data: unknown, source: string): ServiceDetail {
  const parsed = servicePageSchema.safeParse(data)
  if (!parsed.success)
    throw new Error(`Invalid service page from ${source}`, {
      cause: z.prettifyError(parsed.error),
    })
  return parsed.data
}

/**
 * Published service pages, for static params, the sitemap and deciding which
 * service links may open a page.
 * Live (LIVE_CONTENT includes "service-pages"): GET /service-pages.
 * Otherwise: the mock pages in src/mocks/serviceDetails.mock.ts.
 */
export const getServicePageIndex = cache(
  async (): Promise<readonly ServicePageSummary[]> => {
    if (!isLive("service-pages"))
      return serviceDetails.map(({ slug, name }) => ({ slug, name }))
    const data = unwrapApiData(
      await apiClient<unknown>("/service-pages", { tags: ["service-pages"] }),
      "/service-pages",
    )
    const parsed = z.array(servicePageSummarySchema).safeParse(data)
    if (!parsed.success)
      throw new Error("Invalid service page index", {
        cause: z.prettifyError(parsed.error),
      })
    return parsed.data
  },
)

/**
 * One published service page, or undefined when it does not exist (404).
 * Live: GET /service-pages/{slug}. Otherwise: the mock pages.
 */
export const getServiceDetail = cache(
  async (slug: string): Promise<ServiceDetail | undefined> => {
    if (!isLive("service-pages")) {
      const record = serviceDetails.find((service) => service.slug === slug)
      return record && parseServicePage(record, `mock "${slug}"`)
    }
    if (!/^[a-z][a-z0-9-]*$/.test(slug)) return undefined
    try {
      const endpoint = `/service-pages/${slug}` as const
      const data = unwrapApiData(
        await apiClient<unknown>(endpoint, {
          tags: ["service-pages", `service-page:${slug}`],
        }),
        endpoint,
      )
      return parseServicePage(data, endpoint)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined
      throw error
    }
  },
)

// Case studies and location pages use contract-validated mocks in mock mode
// and API responses when live content is enabled.

// ───────── Case studies ─────────
// Live: GET /case-studies (published index) and GET /case-studies/{slug}
// (full page, 404 when unpublished). Mock: src/mocks/caseStudies/*.json.
// Both go through caseStudyPageSchema. Revalidate with the "case-studies"
// tag, or "case-study:<slug>" for one page.

function parseCaseStudy(data: unknown, source: string): CaseStudy {
  const parsed = caseStudyPageSchema.safeParse(data)
  if (!parsed.success)
    throw new Error(`Invalid case study from ${source}`, {
      cause: z.prettifyError(parsed.error),
    })
  return parsed.data
}

/** Published case studies, for listings, the sitemap and static params. */
export const getCaseStudies = cache(
  async (): Promise<readonly CaseStudySummary[]> => {
    const data = useMock()
      ? caseStudies
      : await apiClient<unknown>("/case-studies", { tags: ["case-studies"] })
    const parsed = z.array(caseStudySummarySchema).safeParse(data)
    if (!parsed.success)
      throw new Error("Invalid case study index", {
        cause: z.prettifyError(parsed.error),
      })
    return parsed.data
  },
)

/** One published case study, or undefined when it does not exist. */
export const getCaseStudy = cache(
  async (slug: string): Promise<CaseStudy | undefined> => {
    if (!/^[a-z][a-z0-9-]*$/.test(slug)) return undefined
    if (useMock()) {
      const record: unknown = caseStudies.find(
        (study) =>
          typeof study === "object" &&
          study !== null &&
          "slug" in study &&
          study.slug === slug,
      )
      return record === undefined
        ? undefined
        : parseCaseStudy(record, `mock "${slug}"`)
    }
    try {
      const data = await apiClient<unknown>(`/case-studies/${slug}`, {
        tags: ["case-studies", `case-study:${slug}`],
      })
      return parseCaseStudy(data, `/case-studies/${slug}`)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined
      throw error
    }
  },
)

export const getLocations = cache(
  async (): Promise<readonly LocationPageResponse[]> => locations,
)

export const getLocation = cache(
  async (slug: string): Promise<LocationPageResponse | undefined> =>
    locations.find((location) => location.slug === slug),
)

// ───────── Projects ─────────
// Live: GET /projects (published cards) and GET /projects/{slug} (full page,
// 404 when unpublished). Mock: src/mocks/projects.mock.ts. Both go through
// the project schemas. Revalidate with the "projects" tag, or
// "project:<slug>" for one page.

/** Published project cards, for /work, the homepage and the sitemap. */
export const getProjects = cache(async (): Promise<readonly Project[]> => {
  const data = useMock()
    ? projects
    : await apiClient<unknown>("/projects", { tags: ["projects"] })
  const parsed = z.array(projectSchema).safeParse(data)
  if (!parsed.success)
    throw new Error("Invalid project list", {
      cause: z.prettifyError(parsed.error),
    })
  return parsed.data
})

/** One published project page, or undefined when it does not exist. */
export const getProject = cache(
  async (slug: string): Promise<ProjectPage | undefined> => {
    if (!/^[a-z][a-z0-9-]*$/.test(slug)) return undefined
    let data: unknown
    if (useMock()) {
      data = projects.find((project) => project.id === slug)
      if (data === undefined) return undefined
    } else {
      try {
        data = await apiClient<unknown>(`/projects/${slug}`, {
          tags: ["projects", `project:${slug}`],
        })
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return undefined
        throw error
      }
    }
    const parsed = projectPageSchema.safeParse(data)
    if (!parsed.success)
      throw new Error(`Invalid project page "${slug}"`, {
        cause: z.prettifyError(parsed.error),
      })
    return parsed.data.hasPage ? parsed.data : undefined
  },
)

/**
 * The /services catalog. A service links to its own page only when that page
 * is published, so with live service pages a card never opens a 404: a
 * service whose page isn't in GET /service-pages links to its catalog card.
 */
export const getServiceCatalog = cache(
  async (): Promise<readonly ServicePillar[]> => {
    if (!isLive("service-pages")) return serviceCatalog
    const published = new Set(
      (await getServicePageIndex()).map(({ slug }) => slug),
    )
    return serviceCatalog.map((pillar) => ({
      ...pillar,
      services: pillar.services.map((service) =>
        service.slug && !published.has(service.slug)
          ? { ...service, slug: undefined }
          : service,
      ),
    }))
  },
)

export const getServiceGoals = cache(
  async (): Promise<readonly ServiceGoal[]> => serviceGoals,
)

// Insights are served from the typed mock until the content API defines an
// endpoint. Only published articles are listed or served, newest first.

const publishedInsights = () =>
  insights
    .filter(({ published }) => published)
    .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))

export const getInsights = cache(async (): Promise<readonly Insight[]> =>
  publishedInsights(),
)

export const getInsight = cache(
  async (slug: string): Promise<Insight | undefined> =>
    publishedInsights().find((insight) => insight.slug === slug),
)

// ───────── Solution pages ─────────
// Live: GET /solution-pages (published index) and GET /solution-pages/{slug}
// (full page, 404 when unpublished). Mock: src/mocks/solutions.mock.ts.
// Both go through solutionPageSchema, so empty sections are removed and
// defaults applied the same way. Revalidate with the "solution-pages" tag,
// or "solution-page:<slug>" for one page.

function parseSolutionPage(data: unknown, source: string): SolutionPage {
  const parsed = solutionPageSchema.safeParse(data)
  if (!parsed.success)
    throw new Error(`Invalid solution page from ${source}`, {
      cause: z.prettifyError(parsed.error),
    })
  return parsed.data
}

/** Published solution pages, for /solutions, the sitemap and static params. */
export const getSolutionPageIndex = cache(
  async (): Promise<readonly SolutionPageSummary[]> => {
    const data = useMock()
      ? solutions
      : await apiClient<unknown>("/solution-pages", {
          tags: ["solution-pages"],
        })
    const parsed = z.array(solutionPageSummarySchema).safeParse(data)
    if (!parsed.success)
      throw new Error("Invalid solution page index", {
        cause: z.prettifyError(parsed.error),
      })
    return parsed.data
  },
)

/** One published solution page, or undefined when it does not exist. */
export const getSolutionPage = cache(
  async (slug: string): Promise<SolutionPage | undefined> => {
    if (useMock()) {
      const record = solutions.find((solution) => solution.slug === slug)
      return record && parseSolutionPage(record, `mock "${slug}"`)
    }
    if (!/^[a-z][a-z0-9-]*$/.test(slug)) return undefined
    try {
      const data = await apiClient<unknown>(`/solution-pages/${slug}`, {
        tags: ["solution-pages", `solution-page:${slug}`],
      })
      return parseSolutionPage(data, `/solution-pages/${slug}`)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined
      throw error
    }
  },
)

// Live: GET /solution-groups returns every published group (solution type).
// Revalidate with the "solution-groups" tag. Groups are sorted by `order`.

/** Published solution groups, in menu and /solutions order. */
export const getSolutionGroups = cache(
  async (): Promise<readonly SolutionGroup[]> => {
    const data = useMock()
      ? solutionGroups
      : await apiClient<unknown>("/solution-groups", {
          tags: ["solution-groups"],
        })
    const parsed = z.array(solutionGroupSchema).safeParse(data)
    if (!parsed.success)
      throw new Error("Invalid solution groups", {
        cause: z.prettifyError(parsed.error),
      })
    return parsed.data.toSorted((a, b) => a.order - b.order)
  },
)

// Reviews are served from the typed mock until a reviews API is connected.
export const getReviews = cache(async (): Promise<readonly Review[]> => reviews)
