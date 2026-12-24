import type { z } from "zod"
import type { IconName } from "@/components/ui/iconNames"
import type { integrationItemSchema } from "@/schemas/servicePage.schema"
import type { ServiceCategoryDetails } from "@/schemas/serviceCategory.schema"

export interface SeoMeta {
  meta_title: string
  meta_description: string
  canonical_url: string
  og_title: string
  og_description: string
  og_image: string
}

export interface NavigationItem {
  id: string
  label: string
  href: string
  description?: string
  icon?: string
  badge?: string
}

export type NavLink = Pick<NavigationItem, "label" | "href">
export type Tone = "p" | "s" | "t"

export interface MegaMenuCategory {
  id: string
  category_title: string
  items: NavigationItem[]
  menu?: "services" | "solutions"
  tone?: Tone
  /** A react-icons/lu name, drawn by ServiceIcon. */
  icon?: IconName
  href?: string
  view_all?: NavLink
}

export interface MegaFeature {
  href: string
  image: string
  alt: string
  eyebrow: string
  title: string
  text: string
  cta: string
}

export interface FooterNavigation {
  columns: { title: string; links: readonly NavLink[] }[]
  consultation: NavLink
  chat: NavLink
  contacts: (NavLink & { detail: string; kind: "calendar" | "chat" })[]
  /** From GET /reviews/summary; left out when there are no figures. */
  rating?: NavLink
}

export interface HeroStat {
  id: string
  label: string
  value: string
  description: string
}

export interface TrustedLogo {
  id: string
  company_name: string
  logo_url: string
  width: number
  height: number
}

export interface FeaturedService {
  id: string
  title: string
  description: string
  features: string[]
  href: string
  tone: Tone
  /** The category's picture from the dashboard, when it has one. */
  imageUrl?: string
  /** The category's brand colour from the dashboard, as a hex value. */
  color?: string
  /** The category's icon from the dashboard (a react-icons/lu name). */
  icon?: string
  /** All of the category's tags, in dashboard order. */
  tags: string[]
  /** The category's short line from the dashboard, when it has one. */
  tagline?: string
  /** How many live services the category has (more than `services` lists). */
  serviceCount: number
  /** The category's first services, from the API; a link when it has a page. */
  services: { title: string; href?: string }[]
}

export interface BootstrapResponse {
  navigation: {
    mega_menu: MegaMenuCategory[]
    quick_links: NavigationItem[]
    menu_labels?: Partial<Record<"services" | "solutions", string>>
    menu_features?: Partial<Record<"services" | "solutions", MegaFeature>>
    menu_footers?: Partial<
      Record<"services" | "solutions", { text: string; link: NavLink }>
    >
    header_actions?: { consultation: NavLink; chat: NavLink }
    footer?: FooterNavigation
  }
  homepage: {
    hero_title: string
    hero_subtitle: string
    hero_stats: HeroStat[]
    trusted_logos: TrustedLogo[]
    hero_actions?: {
      consultation: NavLink
      secondary: NavLink
      reviews: NavLink
    }
    trust_label?: string
  }
}

export type MegaMenu = {
  id: "services" | "solutions"
  label: string
  layout: "m6" | "m3"
  columns: MegaMenuCategory[]
  feature?: MegaFeature
  footer?: { text: string; link: NavLink }
}

export interface ServiceItem {
  id: string
  title: string
  slug: string
  short_description: string
  full_content: string
  icon_url: string
  features: string[]
  seo_meta: SeoMeta
}

export interface LocationFaq {
  question: string
  answer: string
}

export interface LocationPageResponse {
  id: string
  slug: string
  city_name: string
  country_name: string
  localized_headline: string
  unique_local_content: { overview: string; market_insights: string }
  service: ServiceItem
  local_case_studies: CaseStudyItem[]
  faqs: LocationFaq[]
  seo_meta: SeoMeta
}

export interface CaseStudyItem {
  id: string
  title: string
  slug: string
  client_name: string
  industry: string
  challenge: string
  solution: string
  results_metrics: { label: string; value: string }[]
  cover_image: string
}

export interface LeadSubmissionPayload {
  source_page_url: string
  full_name: string
  email: string
  phone: string
  company: string
  service_interested: string
  budget_range: string
  message: string
}

export interface LeadSubmissionResponse {
  success: boolean
  lead_id: string
  message: string
}

// ───────── Page content records ─────────
// The shapes the content API serves for these pages.

export type ServiceLink = { label: string; href: string }

/**
 * Service detail pages. The types are inferred from the content contract in
 * src/schemas/servicePage.schema.ts, which also validates API responses.
 */
export type {
  ExtraSection,
  ServiceDetail,
  ServicePageInput,
  ServicePageSummary,
} from "@/schemas/servicePage.schema"

/**
 * A tool shown in the integrations section. `logo` is a file in
 * `public/icons` (Simple Icons, CC0); `icon` is a generic glyph for
 * non-brand items. With neither, the item shows a lettered badge.
 */
export type IntegrationItem = z.output<typeof integrationItemSchema>

export type ChatMessage = {
  from: "user" | "bot"
  text: string
  /** Quick replies shown under a bot message. */
  chips?: readonly string[]
  /** Result of an action the bot took, such as a booking or ticket. */
  card?: { label: string; title: string; meta: string }
}

export type ChatScenario = {
  id: string
  label: string
  messages: readonly [ChatMessage, ...ChatMessage[]]
  outcome: string
}

/**
 * Full case-study page record and its listing summary. The types are inferred
 * from the content contract in src/schemas/caseStudyPage.schema.ts, which also
 * validates API responses. `CaseStudyItem` above is the location-page summary.
 */
export type {
  CaseStudy,
  CaseStudySummary,
} from "@/schemas/caseStudyPage.schema"

/** One service in the /services catalog and the Services mega menu. */
export type CatalogService = {
  /** Anchor on /services, for example "custom-ai-agents". */
  id: string
  name: string
  summary: string
  /** Three concrete things the engagement includes. */
  includes: readonly string[]
  /** Slug of a published detail page under /services, when one exists. */
  slug?: string
}

/** A group of related services, shown as one capability on /services. */
export type ServicePillar = {
  /** Anchor on /services, for example "ai-agents". */
  id: string
  title: string
  tagline: string
  description: string
  tone: Tone
  icon: IconName
  /** Its services; a page of categories carries only the first few. */
  services: readonly CatalogService[]
  /** How many services the category has in all. */
  serviceCount: number
  /** The category's picture from the dashboard, when it has one. */
  imageUrl?: string
  /** Topic chips for the category page Overview. */
  tags?: readonly string[]
  /** The category page Overview; without it the section is left out. */
  details?: ServiceCategoryDetails
}

/** A business goal in the service finder, pointing at catalog services. */
export type ServiceGoal = {
  id: string
  label: string
  icon: IconName
  /** Short list of what the goal covers, shown on the goal card. */
  hint: string
  description: string
  /** Catalog service ids, most relevant first. */
  serviceIds: readonly string[]
}

// ───────── Insights ─────────
// Defined by the API contract in src/schemas/insight.schema.ts.

export type {
  Insight,
  InsightBlock,
  InsightCategory,
} from "@/schemas/insight.schema"

// ───────── Reviews ─────────

export interface Review {
  id: string
  /** Reviewer name or marketplace username, as published with permission. */
  name: string
  /** Project type shown under the name; may be empty. */
  project: string
  /** The review text, without surrounding quotation marks. */
  quote: string
  /** 1–5. */
  rating: number
  /** The client's photo or logo; without it the card shows the initial. */
  avatarUrl?: string
  tone: Tone
  featured?: boolean
}

/** The review headline figures, ready to show: "4.9" and "12" (or "593+"). */
export interface ReviewSummary {
  average: string
  count: string
}

/**
 * One page of a cursor-paginated list (GET /insights, GET /reviews). Pass
 * nextCursor back for the next page; null means this was the last page.
 * `reset` says the cursor sent was no longer valid, so this is page 1 again.
 */
export type CursorPage<T> = {
  items: T[]
  nextCursor: string | null
  reset?: boolean
}
