import type { z } from "zod"
import type { ServiceIconName } from "@/components/ui/ServiceIcon"
import type { integrationItemSchema } from "@/schemas/servicePage.schema"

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
  icon?: string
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
  rating: NavLink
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
  visual?:
    "agents" | "web" | "commerce" | "integration" | "growth" | "operations"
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
    featured_service_ids: string[]
    featured_services?: FeaturedService[]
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
// Served from src/mocks until the content API provides these endpoints.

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

type CaseStudyPoint = readonly [title: string, detail: string]

/**
 * Full case-study page record. `CaseStudyItem` above is the API summary
 * used in listings and location pages.
 */
export type CaseStudy = {
  /** URL segment under /case-studies. */
  slug: string
  client: string
  headline: string
  summary: string
  /** Illustrative studies are labelled as demonstrations and not indexed. */
  demo: boolean
  cover: { src: string; alt: string }
  video?: { src: string; poster: string; caption: string }
  facts: readonly CaseStudyPoint[]
  metrics: readonly { value: string; label: string; detail: string }[]
  sections: readonly {
    id: string
    label: string
    title: string
    summary: string
    points: readonly CaseStudyPoint[]
  }[]
}

/** Filter groups on the /work page. A project can belong to several. */
export type ProjectCapability =
  "ai" | "web" | "mobile" | "automation" | "commerce"

/**
 * The visual at the top of a project card: one of the built-in device
 * mockups, a photo, or the homepage featured-work clip.
 */
export type ProjectVisual =
  | { kind: "mockup"; mockup: "workwise" | "fixflow" | "examly" }
  | { kind: "image"; src: string; alt: string }
  | { kind: "video" }

/** A delivered project, shown on the homepage and the /work page. */
export type Project = {
  id: string
  client: string
  /** Pill text, for example "HR platform · SaaS". */
  sector: string
  tone: Tone
  capabilities: readonly [ProjectCapability, ...ProjectCapability[]]
  headline: string
  summary: string
  visual: ProjectVisual
  /** Glass caption laid over the visual. */
  overlay: { title: string; text: string }
  results: readonly { value: string; label: string }[]
  stack: readonly string[]
  /** Shown in the homepage "Selected work" grid. */
  featured: boolean
  /** A published page or homepage section with the full story. */
  story?: { label: string; href: string }
}

/** One service in the /services catalog and the Services mega menu. */
export type CatalogService = {
  /** Anchor on /services, for example "custom-ai-agents". */
  id: string
  name: string
  summary: string
  /** Three concrete things the engagement includes. */
  includes: readonly [string, string, string]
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
  icon: ServiceIconName
  visual: NonNullable<FeaturedService["visual"]>
  services: readonly CatalogService[]
}

/** A business goal in the service finder, pointing at catalog services. */
export type ServiceGoal = {
  id: string
  label: string
  icon: ServiceIconName
  /** Short list of what the goal covers, shown on the goal card. */
  hint: string
  description: string
  /** Catalog service ids, most relevant first. */
  serviceIds: readonly string[]
}

// ───────── Insights ─────────

export type InsightCategory =
  | "guides"
  | "ecommerce"
  | "ai-search"
  | "automation"
  | "security"
  | "case-study"

/** One block of an article body. Headings become table-of-contents entries. */
export type InsightBlock =
  | { type: "heading"; id: string; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered?: boolean; items: readonly string[] }
  | { type: "callout"; title: string; text: string }
  | { type: "quote"; text: string; cite?: string }

export interface Insight {
  slug: string
  title: string
  excerpt: string
  category: InsightCategory
  tone: Tone
  cover: { src: string; alt: string }
  /** ISO dates. */
  publishedAt: string
  updatedAt?: string
  readMinutes: number
  author: { name: string; role: string }
  /** Only published articles are listed, linked and served. */
  published: boolean
  featured?: boolean
  takeaways: readonly string[]
  body: readonly InsightBlock[]
  /** Related article slugs, most relevant first. */
  related?: readonly string[]
}

// ───────── Reviews ─────────

export interface Review {
  id: string
  /** Reviewer name or marketplace username, as published with permission. */
  name: string
  /** Project type shown under the name. */
  project: string
  /** The review text, without surrounding quotation marks. */
  quote: string
  /** 1–5. */
  rating: number
  tone: Tone
  featured?: boolean
}
