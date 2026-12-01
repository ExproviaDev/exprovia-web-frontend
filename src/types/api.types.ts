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
