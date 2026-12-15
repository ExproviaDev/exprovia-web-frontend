import "server-only"

import { cache } from "react"
import { z } from "zod"
import { anchors, pages, paths } from "@/config/routes"
import { bootstrapMock } from "@/mocks/bootstrap.mock"
import { caseStudies } from "@/mocks/caseStudies.mock"
import { locations } from "@/mocks/locations.mock"
import { projects } from "@/mocks/projects.mock"
import { reviewSummary, reviews } from "@/mocks/reviews.mock"
import { serviceCatalog, serviceGoals } from "@/mocks/serviceCatalog.mock"
import { serviceCategoryDetails } from "@/mocks/serviceCategoryDetails.mock"
import { serviceDetails } from "@/mocks/serviceDetails.mock"
import { solutionGroups, solutions } from "@/mocks/solutions.mock"
import type {
  BootstrapResponse,
  CursorPage,
  CaseStudy,
  CaseStudySummary,
  FeaturedService,
  LocationPageResponse,
  MegaMenu,
  Project,
  Review,
  ReviewSummary,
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
import { projectSchema } from "@/schemas/projectPage.schema"
import { unwrapApiData } from "@/schemas/apiEnvelope"
import { reviewSchema } from "@/schemas/review.schema"
import {
  optionalCategoryDetails,
  serviceCategorySchema,
  type ServiceCategory,
  type ServiceCategoryDetails,
} from "@/schemas/serviceCategory.schema"
import { toReviewSummary } from "@/utils/reviewSummary"
import { toServiceGoals, toServicePillars } from "@/utils/servicePillar"
import { topicLabel } from "@/config/insights"
import {
  insightCategorySchema,
  insightSchema,
  type Insight,
  type InsightCategoryItem,
} from "@/schemas/insight.schema"
import { ApiError, apiClient, isApiConfigured } from "./apiClient"
import { isLive } from "./contentSource"

const implementedLinks = new Set<string>([
  "/",
  ...Object.values(anchors),
  ...Object.values(pages),
  // Category pages, and (older links) the cards on /services.
  ...serviceCatalog.flatMap(({ id, services }) => [
    paths.serviceCategory(id),
    paths.catalog(id),
    ...services.map((service) => paths.catalog(service.id)),
  ]),
])
/**
 * Service categories are backend content too (GET /service-categories), so
 * links to any well-formed /services/category/{slug}, with an optional
 * #service anchor, are accepted.
 */
const serviceCategoryLink =
  /^\/services\/category\/[a-z][a-z0-9-]*(?:#[a-z0-9-]+)?$/
/**
 * Solution pages and groups are backend content, so links to any well-formed
 * /solutions/{slug} or /solutions#{anchor} are accepted.
 */
const solutionLink = /^\/solutions(?:\/|#)[a-z][a-z0-9-]*$/
const href = z
  .string()
  .refine(
    (path) =>
      implementedLinks.has(path) ||
      solutionLink.test(path) ||
      serviceCategoryLink.test(path),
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
      await apiClient<unknown>("/service-pages", {
        tags: ["service-pages"],
        revalidate: 300,
      }),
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
          revalidate: 300,
        }),
        endpoint,
      )
      const page = parseServicePage(data, endpoint)
      if (page.chatScenarios) return page
      // The API sends no chat demo yet: a page the site already knows keeps
      // the demo from its mock (the AI chatbots page).
      const mock = serviceDetails.find((record) => record.slug === slug)
      return mock
        ? {
            ...page,
            chatScenarios: parseServicePage(mock, `mock "${slug}"`)
              .chatScenarios,
          }
        : page
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined
      throw error
    }
  },
)

// Case studies and location pages use contract-validated mocks in mock mode
// and API responses when live content is enabled.

// ───────── Case studies ─────────
// Live (LIVE_CONTENT includes "case-studies"): GET /case-studies (published
// index) and GET /case-studies/{slug} (full page, 404 when unpublished). A
// case study published later renders on its first visit (dynamicParams), so
// it needs no rebuild. Mock: src/mocks/caseStudies/*.json.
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
    const data = isLive("case-studies")
      ? unwrapApiData(
          await apiClient<unknown>("/case-studies", {
            tags: ["case-studies"],
          }),
          "/case-studies",
        )
      : caseStudies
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
    if (!isLive("case-studies")) {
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
    const endpoint = `/case-studies/${slug}` as const
    try {
      const response = await apiClient<unknown>(endpoint, {
        tags: ["case-studies", `case-study:${slug}`],
      })
      return parseCaseStudy(unwrapApiData(response, endpoint), endpoint)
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

// ───────── Work (projects) ─────────
// The site has no /work pages: only the homepage "Selected work" cards.
// Live (LIVE_CONTENT includes "work"): GET /work?featured=true.
// Mock: the featured cards in src/mocks/projects.mock.ts. A malformed card
// is skipped with a warning. Responses refresh every 5 minutes, like the
// backend cache, or at once with the "work" tag.

const workRevalidate = 300

/** Parses a list of cards, skipping (and logging) malformed ones. */
function parseProjects(data: unknown, source: string): Project[] {
  if (!Array.isArray(data))
    throw new Error(`Invalid Work list from ${source}: expected an array`)
  return data.flatMap((item: unknown, index) => {
    const parsed = projectSchema.safeParse(item)
    if (parsed.success) return [parsed.data]
    console.warn(
      `[work] Skipped card ${index} from ${source}.`,
      z.prettifyError(parsed.error),
    )
    return []
  })
}

/** Fetches a card list; on failure logs and shows no cards. */
async function fetchProjects(endpoint: `/${string}`): Promise<Project[]> {
  try {
    const response = await apiClient<unknown>(endpoint, {
      tags: ["work"],
      revalidate: workRevalidate,
    })
    return parseProjects(unwrapApiData(response, endpoint), endpoint)
  } catch (error) {
    console.error(`[work] Could not load ${endpoint}; none shown.`, error)
    return []
  }
}

/** The homepage "Selected work" cards. */
export const getFeaturedProjects = cache(
  async (): Promise<readonly Project[]> =>
    isLive("work")
      ? fetchProjects("/work?featured=true")
      : parseProjects(projects, "src/mocks/projects.mock.ts").filter(
          ({ featured }) => featured,
        ),
)

/**
 * Every service category with its services: GET /service-categories.
 * Feeds the /services page when "service-categories" is live. Malformed
 * categories are skipped with a warning; a failed request throws.
 */
export const getAllServiceCategories = cache(
  async (): Promise<readonly ServiceCategory[]> => {
    const endpoint = "/service-categories"
    const response = await apiClient<unknown>(endpoint, {
      tags: ["service-categories"],
      revalidate: 300,
    })
    const data = unwrapApiData(response, endpoint)
    if (!Array.isArray(data)) throw new Error(`${endpoint} is not a list`)
    return data.flatMap((record, index) => {
      const parsed = serviceCategorySchema.safeParse(record)
      if (parsed.success) return [parsed.data]
      console.warn(
        `[service-categories] Skipped category ${index}:
${z.prettifyError(parsed.error)}`,
      )
      return []
    })
  },
)

/**
 * The /services catalog.
 *
 * - Live ("service-categories"): one capability per API category, one card
 *   per service (see src/utils/servicePillar.ts).
 * - Otherwise: the mock catalog.
 *
 * A service links to its own page only when that page is published, so a
 * card never opens a 404.
 */
export const getServiceCatalog = cache(
  async (): Promise<readonly ServicePillar[]> => {
    if (isLive("service-categories")) {
      const [categories, servicePages] = await Promise.all([
        getAllServiceCategories(),
        getServicePageIndex(),
      ])
      return toServicePillars(categories, {
        servicePages: new Set(servicePages.map(({ slug }) => slug)),
      })
    }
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

/**
 * The Overview of one category page: the `details` of
 * GET /service-categories/{slug} when live. Until the API sends them (or when
 * they are invalid, or the call fails), the text in
 * src/mocks/serviceCategoryDetails.mock.ts for that slug, if any; otherwise
 * undefined and the page shows no Overview.
 */
export const getServiceCategoryDetails = cache(
  async (slug: string): Promise<ServiceCategoryDetails | undefined> => {
    const fallback = serviceCategoryDetails[slug]
    if (!isLive("service-categories")) return fallback
    const endpoint = `/service-categories/${encodeURIComponent(slug)}` as const
    try {
      const data = unwrapApiData(
        await apiClient<unknown>(endpoint, {
          tags: ["service-categories"],
          revalidate: 300,
        }),
        endpoint,
      )
      const record =
        data && typeof data === "object"
          ? (data as { details?: unknown })
          : undefined
      return optionalCategoryDetails.parse(record?.details) ?? fallback
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) {
        console.warn(`[service-categories] ${endpoint} failed:`, error)
      }
      return fallback
    }
  },
)

/**
 * Service finder goals: live, one per API category (pointing at its
 * services); otherwise the mock goals.
 */
export const getServiceGoals = cache(
  async (): Promise<readonly ServiceGoal[]> =>
    isLive("service-categories")
      ? toServiceGoals(await getAllServiceCategories())
      : serviceGoals,
)

// ───────── Insights ─────────
// Always from the API (there is no mock), as the backend serves them:
// - GET /insights: published articles, newest first (cards only).
// - GET /insights/{slug}: one full article, 404 when not published.
// - GET /insight-categories: topic labels and card tags, in admin order.
// The backend caches these for 5 minutes, so the site checks every 5 minutes
// too. An article published later renders on its first visit, with no
// rebuild. Revalidate sooner with the "insights" tag, or "insight:<slug>".
// If a list fails it is shown empty and the reason is logged. Without a site
// key (CI, a machine without .env.local) the lists are simply empty.

const INSIGHTS_REVALIDATE = 300

const cursorMetaSchema = z.object({
  nextCursor: z.string().min(1).nullable().catch(null),
})

/** A cursor is opaque: only checked for size and characters, then sent back. */
export const isCursor = (value: string) => /^[\w.~:=+/-]{1,512}$/.test(value)

/**
 * GET one page of a cursor-paginated list. The API answers
 * { success, data: [...], meta: { nextCursor, hasMore } }; without `meta`
 * (an older backend) this is the only page.
 */
async function fetchCursorPage(
  path: `/${string}`,
  query: Record<string, string | number | undefined>,
  options: { tags: string[]; revalidate: number },
): Promise<{ data: unknown; nextCursor: string | null; endpoint: string }> {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(query))
    if (value !== undefined) search.set(key, String(value))
  const endpoint = `${path}${search.size > 0 ? `?${search}` : ""}` as const
  const response = await apiClient<unknown>(endpoint, options)
  const data = unwrapApiData(response, endpoint)
  const meta = cursorMetaSchema.safeParse(
    response && typeof response === "object"
      ? (response as { meta?: unknown }).meta
      : undefined,
  )
  return { data, nextCursor: meta.success ? meta.data.nextCursor : null, endpoint }
}

/** The API refused the cursor (a 400 naming it): start again from page 1. */
const isCursorError = (error: unknown) =>
  error instanceof ApiError && error.status === 400

/** Topics from GET /insight-categories, in admin order; [] if it fails. */
export const getInsightCategories = cache(
  async (): Promise<readonly InsightCategoryItem[]> => {
    // Without the API (no site key) there are no topics: nothing to log.
    if (!isApiConfigured()) return []
    const endpoint = "/insight-categories"
    try {
      const response = await apiClient<unknown>(endpoint, {
        // The backend sends "insight-categories" when a topic changes.
        tags: ["insights", "insight-categories"],
        revalidate: INSIGHTS_REVALIDATE,
      })
      const data = unwrapApiData(response, endpoint)
      if (!Array.isArray(data)) throw new Error(`${endpoint} is not a list`)
      return data
        .flatMap((record) => {
          const parsed = insightCategorySchema.safeParse(record)
          return parsed.success ? [parsed.data] : []
        })
        .toSorted((a, b) => a.order - b.order)
    } catch (error) {
      console.error(`[insights] Could not load ${endpoint}.`, error)
      return []
    }
  },
)

/** Adds each article's card tag from its topic. */
async function withTags(
  articles: readonly z.output<typeof insightSchema>[],
): Promise<Insight[]> {
  const categories = await getInsightCategories()
  const tags = new Map(
    categories.map(({ id, tag, label }) => [id, tag ?? label]),
  )
  return articles.map((article) => ({
    ...article,
    tag: tags.get(article.category) ?? topicLabel(article.category),
  }))
}

/** Article cards from a list answer; a malformed card is skipped. */
function parseInsightCards(
  data: unknown,
  endpoint: string,
): z.output<typeof insightSchema>[] {
  if (!Array.isArray(data)) throw new Error(`${endpoint} is not a list`)
  return data.flatMap((record, index) => {
    const parsed = insightSchema.safeParse(record)
    if (parsed.success) return [parsed.data]
    console.warn(
      `[insights] Skipped article ${index} from ${endpoint}:\n${z.prettifyError(parsed.error)}`,
    )
    return []
  })
}

/** Published articles, newest first, for the sitemap and 404. */
export const getInsights = cache(async (): Promise<readonly Insight[]> => {
  // Without the API (no site key) there are no articles: nothing to log.
  if (!isApiConfigured()) return []
  // No limit: the API sends every article.
  const endpoint = "/insights"
  try {
    const response = await apiClient<unknown>(endpoint, {
      tags: ["insights"],
      revalidate: INSIGHTS_REVALIDATE,
    })
    const articles = parseInsightCards(
      unwrapApiData(response, endpoint),
      endpoint,
    ).toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    return withTags(articles)
  } catch (error) {
    console.error(`[insights] Could not load ${endpoint}; none shown.`, error)
    return []
  }
})

/** Cards per page on /insights. */
export const INSIGHTS_PAGE_SIZE = 12

/**
 * One page of articles for /insights: GET /insights?limit=…, in the API's
 * order (newest first; the cursor follows that order, so it is not sorted
 * again). With a category, only its articles; with featured, only the
 * Editor's pick. A refused cursor gives page 1 again (`reset`). If the
 * call fails the reason is logged and the page is empty.
 */
export const getInsightsPage = cache(
  async ({
    cursor,
    category,
    featured,
    limit = INSIGHTS_PAGE_SIZE,
  }: {
    cursor?: string
    category?: string
    featured?: boolean
    limit?: number
  } = {}): Promise<CursorPage<Insight>> => {
    if (!isApiConfigured()) return { items: [], nextCursor: null }
    const query = {
      limit,
      category,
      featured: featured === undefined ? undefined : String(featured),
    }
    const options = { tags: ["insights"], revalidate: INSIGHTS_REVALIDATE }
    try {
      const { page, reset } = await fetchCursorPage(
        "/insights",
        { ...query, cursor },
        options,
      ).then(
        (page) => ({ page, reset: false }),
        async (error: unknown) => {
          if (!cursor || !isCursorError(error)) throw error
          return {
            page: await fetchCursorPage("/insights", query, options),
            reset: true,
          }
        },
      )
      const items = await withTags(parseInsightCards(page.data, page.endpoint))
      return { items, nextCursor: page.nextCursor, ...(reset && { reset }) }
    } catch (error) {
      console.error("[insights] Could not load a page of /insights.", error)
      return { items: [], nextCursor: null }
    }
  },
)

const HOME_INSIGHTS_LIMIT = 6

/**
 * The homepage articles: GET /home-insights, the ones chosen in the dashboard
 * (Mappings → Insights → "On the home page"), at most six, in that order.
 * Nothing fills the gaps: none chosen (or a failed call) hides the section.
 * The backend revalidates "home-insights" when the choice or an article
 * changes.
 */
export const getHomeInsights = cache(async (): Promise<readonly Insight[]> => {
  if (!isApiConfigured()) return []
  const endpoint = "/home-insights"
  try {
    const response = await apiClient<unknown>(endpoint, {
      tags: ["home-insights"],
      revalidate: INSIGHTS_REVALIDATE,
    })
    const articles = parseInsightCards(
      unwrapApiData(response, endpoint),
      endpoint,
    ).slice(0, HOME_INSIGHTS_LIMIT)
    return withTags(articles)
  } catch (error) {
    console.error(`[insights] Could not load ${endpoint}; none shown.`, error)
    return []
  }
})

/** One published article, or undefined when it does not exist. */
export const getInsight = cache(
  async (slug: string): Promise<Insight | undefined> => {
    // Without the API (no site key) no article exists: a 404, not an error.
    if (!/^[a-z][a-z0-9-]*$/.test(slug) || !isApiConfigured()) return undefined
    const endpoint = `/insights/${slug}` as const
    try {
      const response = await apiClient<unknown>(endpoint, {
        tags: ["insights", `insight:${slug}`],
        revalidate: INSIGHTS_REVALIDATE,
      })
      const parsed = insightSchema.safeParse(unwrapApiData(response, endpoint))
      if (!parsed.success)
        throw new Error(`Invalid article from ${endpoint}`, {
          cause: z.prettifyError(parsed.error),
        })
      const [article] = await withTags([parsed.data])
      return article
    } catch (error) {
      // An unpublished or unknown slug is a 404. Other failures throw, so a
      // page that was already built keeps its last good version instead of
      // turning into a 404 while the API is briefly down.
      if (error instanceof ApiError && error.status === 404) return undefined
      throw error
    }
  },
)

// ───────── Solutions ─────────
// Live (LIVE_CONTENT includes "solutions"):
// - GET /solutions: every published group with its solution cards. Feeds
//   /solutions, the Solutions menu links, the sitemap and static params.
// - GET /solutions?featured=true: the featured groups for the homepage.
// - GET /solutions/{slug}: one full page (404 when unpublished).
// Mock: src/mocks/solutions.mock.ts, read through the same schemas.
// The backend revalidates the lists with "solution-groups" and
// "solution-pages", and one page with "solution-page:<slug>".

/** Cache tags the backend sends when a solution group or page changes. */
export const SOLUTION_LIST_TAGS = ["solution-groups", "solution-pages"]

/** A solution group with its published solutions, in API order. */
export type SolutionGroupWithSolutions = SolutionGroup & {
  solutions: SolutionPageSummary[]
}

// Icons: an `icon` name (react-icons/lu) wins, then the legacy `iconUrl`.
// While the API sends neither, the groups, pages and capabilities the site
// already knows keep their mock icons. Anything else gets the default icon.
const knownGroupIcons = new Map(solutionGroups.map((g) => [g.id, g.icon]))
const knownPages = new Map(solutions.map((page) => [page.slug, page]))

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const isBlank = (value: unknown) =>
  value == null || (typeof value === "string" && value.trim() === "")

function withKnownIcon(
  record: Record<string, unknown>,
  icon: unknown,
): Record<string, unknown> {
  return isBlank(record.icon) && isBlank(record.iconUrl) && icon != null
    ? { ...record, icon }
    : record
}

function parseSolutionGroups(
  data: unknown,
  source: string,
): SolutionGroupWithSolutions[] {
  if (!Array.isArray(data))
    throw new Error(`Invalid solutions from ${source}: expected a list`)

  const groups = data.flatMap((record, index) => {
    if (!isRecord(record)) return []
    const group = solutionGroupSchema.safeParse(
      withKnownIcon(record, knownGroupIcons.get(String(record.id))),
    )
    if (!group.success) {
      console.warn(
        `[solutions] Skipped group ${index} from ${source}:\n${z.prettifyError(group.error)}`,
      )
      return []
    }
    const items = Array.isArray(record.solutions) ? record.solutions : []
    const pages = items.flatMap((item, position) => {
      if (!isRecord(item)) return []
      const page = solutionPageSummarySchema.safeParse({
        ...withKnownIcon(item, knownPages.get(String(item.slug))?.icon),
        group: group.data.id,
      })
      if (page.success) return [page.data]
      console.warn(
        `[solutions] Skipped solution ${position} of "${group.data.id}" from ${source}:\n${z.prettifyError(page.error)}`,
      )
      return []
    })
    return [{ ...group.data, solutions: pages }]
  })
  return groups.toSorted((a, b) => a.order - b.order)
}

/** The mock groups with their pages, shaped like GET /solutions. */
function mockSolutionGroups(): SolutionGroupWithSolutions[] {
  return parseSolutionGroups(
    solutionGroups.map((group) => ({
      ...group,
      solutions: solutions.filter((page) => page.group === group.id),
    })),
    "mock",
  )
}

async function fetchSolutionGroups(
  endpoint: "/solutions" | "/solutions?featured=true",
): Promise<SolutionGroupWithSolutions[]> {
  const response = await apiClient<unknown>(endpoint, {
    tags: SOLUTION_LIST_TAGS,
  })
  return parseSolutionGroups(unwrapApiData(response, endpoint), endpoint)
}

/** Every published solution group with its solutions. */
export const getSolutionCatalog = cache(
  async (): Promise<readonly SolutionGroupWithSolutions[]> =>
    isLive("solutions")
      ? fetchSolutionGroups("/solutions")
      : mockSolutionGroups(),
)

/** Published solution pages, for /solutions, the sitemap and static params. */
export const getSolutionPageIndex = cache(
  async (): Promise<readonly SolutionPageSummary[]> =>
    (await getSolutionCatalog()).flatMap((group) => group.solutions),
)

/** Published solution groups, in menu and /solutions order. */
export const getSolutionGroups = cache(
  async (): Promise<readonly SolutionGroup[]> =>
    (await getSolutionCatalog()).map((group) =>
      solutionGroupSchema.parse(group),
    ),
)

/**
 * Featured solution groups for the homepage sections. If the API fails the
 * sections are hidden and the reason is logged, rather than showing mock
 * content that may not match the backend.
 */
export const getFeaturedSolutionGroups = cache(
  async (): Promise<readonly SolutionGroupWithSolutions[]> => {
    if (!isLive("solutions"))
      return mockSolutionGroups().filter((group) => group.featured)
    try {
      return await fetchSolutionGroups("/solutions?featured=true")
    } catch (error) {
      console.error(
        "[solutions] Could not load the featured solutions; the homepage sections are hidden.",
        error,
      )
      return []
    }
  },
)

function parseSolutionPage(data: unknown, source: string): SolutionPage {
  const known = isRecord(data) ? knownPages.get(String(data.slug)) : undefined
  let input = data
  if (isRecord(data) && known) {
    // Keep the icons of a page the site already knows (see above).
    const knownItems =
      isRecord(known.capabilities) && Array.isArray(known.capabilities.items)
        ? known.capabilities.items.filter(isRecord)
        : []
    const knownCapabilities = new Map(
      knownItems.map((item) => [String(item.title), item.icon]),
    )
    const capabilities = isRecord(data.capabilities)
      ? {
          ...data.capabilities,
          items: Array.isArray(data.capabilities.items)
            ? data.capabilities.items.map((item) =>
                isRecord(item)
                  ? withKnownIcon(
                      item,
                      knownCapabilities.get(String(item.title)),
                    )
                  : item,
              )
            : data.capabilities.items,
        }
      : data.capabilities
    input = { ...withKnownIcon(data, known.icon), capabilities }
  }
  const parsed = solutionPageSchema.safeParse(input)
  if (!parsed.success)
    throw new Error(`Invalid solution page from ${source}`, {
      cause: z.prettifyError(parsed.error),
    })
  return parsed.data
}

/** One published solution page, or undefined when it does not exist. */
export const getSolutionPage = cache(
  async (slug: string): Promise<SolutionPage | undefined> => {
    if (!/^[a-z][a-z0-9-]*$/.test(slug)) return undefined
    if (!isLive("solutions")) {
      const record = knownPages.get(slug)
      return record && parseSolutionPage(record, `mock "${slug}"`)
    }
    const endpoint = `/solutions/${slug}` as const
    try {
      const response = await apiClient<unknown>(endpoint, {
        tags: ["solution-pages", `solution-page:${slug}`],
      })
      return parseSolutionPage(unwrapApiData(response, endpoint), endpoint)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined
      throw error
    }
  },
)

// ───────── Reviews ─────────
// Live: GET /reviews (cursor pages, for /reviews), GET /reviews/featured (the
// "What clients say" section) and GET /reviews/summary, in display order.
// Mock: src/mocks/reviews.mock.ts. Revalidate with the "reviews" tag.

/** The most reviews the "What clients say" section shows. */
const featuredReviewLimit = 6

const reviewTones = ["p", "s", "t"] as const

/**
 * Reviews from the API. A review without a tone gets one in turn; `offset`
 * (the reviews on earlier pages) keeps that turn going across pages.
 */
function parseReviews(data: unknown, source: string, offset = 0): Review[] {
  if (!Array.isArray(data))
    throw new Error(`Invalid reviews from ${source}: expected a list`)
  return data.flatMap((item: unknown, index) => {
    const parsed = reviewSchema.safeParse(item)
    if (!parsed.success) {
      console.warn(
        `[reviews] Skipped review ${index} from ${source}.`,
        z.prettifyError(parsed.error),
      )
      return []
    }
    const { project, tone, ...review } = parsed.data
    return [
      {
        ...review,
        project: project ?? "",
        tone: tone ?? reviewTones[(offset + index) % reviewTones.length],
      },
    ]
  })
}

/**
 * Reviews per page on /reviews. Whole rows at three, two or one columns, and
 * enough for the wall's first five rows from one call.
 */
export const REVIEWS_PAGE_SIZE = 30

/** The mock list's cursor: where the next page starts. */
const mockReviewCursor = (start: number) => `mock-${start}`

/**
 * One page of published reviews for /reviews: GET /reviews?limit=…&cursor=…,
 * in the dashboard's order. `offset` is how many reviews came before, for
 * their tones. A refused cursor gives page 1 again (`reset`). If the call
 * fails the reason is logged and the page is empty.
 */
export const getReviewsPage = cache(
  async ({
    cursor,
    offset = 0,
  }: { cursor?: string; offset?: number } = {}): Promise<
    CursorPage<Review>
  > => {
    const limit = REVIEWS_PAGE_SIZE
    if (!isLive("reviews")) {
      const match = cursor?.match(/^mock-(\d+)$/)
      const reset = cursor !== undefined && !match
      const start = match ? Math.min(Number(match[1]), reviews.length) : 0
      const end = start + limit
      return {
        items: reviews.slice(start, end),
        nextCursor: end < reviews.length ? mockReviewCursor(end) : null,
        ...(reset && { reset }),
      }
    }
    const options = { tags: ["reviews"], revalidate: 3600 }
    try {
      const { page, reset } = await fetchCursorPage(
        "/reviews",
        { limit, cursor },
        options,
      ).then(
        (page) => ({ page, reset: false }),
        async (error: unknown) => {
          if (!cursor || !isCursorError(error)) throw error
          return {
            page: await fetchCursorPage("/reviews", { limit }, options),
            reset: true,
          }
        },
      )
      return {
        items: parseReviews(page.data, page.endpoint, reset ? 0 : offset),
        nextCursor: page.nextCursor,
        ...(reset && { reset }),
      }
    } catch (error) {
      console.error("[reviews] Could not load a page of /reviews.", error)
      return { items: [], nextCursor: null }
    }
  },
)

/**
 * The reviews for the "What clients say" section (home, company and work
 * pages): the site's featured live reviews, in order, at most six. Picked in
 * the dashboard (Mappings → Reviews → "On the home page"). If the API fails,
 * none are shown, which hides the section, and the reason is logged.
 */
export const getFeaturedReviews = cache(
  async (): Promise<readonly Review[]> => {
    if (!isLive("reviews")) return reviews.slice(0, featuredReviewLimit)
    const endpoint = "/reviews/featured"
    try {
      const response = await apiClient<unknown>(endpoint, {
        tags: ["reviews"],
      })
      // The API sends at most six; the limit only guards the layout.
      return parseReviews(unwrapApiData(response, endpoint), endpoint).slice(
        0,
        featuredReviewLimit,
      )
    } catch (error) {
      console.error(
        "[reviews] Could not load the featured reviews; none shown.",
        error,
      )
      return []
    }
  },
)

/**
 * The average rating and number of reviews, for the homepage lede and
 * /reviews. Live: GET /reviews/summary (tag "reviews"), worked out by the API
 * from the site's live reviews. Mock: the figures in reviews.mock.ts. Null
 * hides the figures: no reviews yet, or the API failed (logged).
 */
export const getReviewSummary = cache(
  async (): Promise<ReviewSummary | null> => {
    if (!isLive("reviews"))
      return { average: reviewSummary.average, count: reviewSummary.count }
    const endpoint = "/reviews/summary"
    try {
      const response = await apiClient<unknown>(endpoint, {
        tags: ["reviews"],
      })
      return toReviewSummary(unwrapApiData(response, endpoint))
    } catch (error) {
      console.error(
        "[reviews] Could not load the summary; it is hidden.",
        error,
      )
      return null
    }
  },
)
