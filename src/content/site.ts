import { anchors, pages } from "@/config/routes"
import type {
  BootstrapResponse,
  FooterNavigation,
  NavigationItem,
  ReviewSummary,
} from "@/types/api.types"

/**
 * The site's own copy for the header, footer and homepage: text the API does
 * not serve. Everything that is content in the API (the Services and
 * Solutions menus, the footer's Services and Industries links, review
 * figures, cards and pages) is read from it; see src/services.
 */

const services = {
  feature: {
    href: anchors.sprint,
    image: "/images/home/photo-1522071901873-411886a10004.jpg",
    alt: "Two colleagues planning on a laptop",
    eyebrow: "Start small",
    title: "AI Discovery Sprint",
    text: "Use-case map, prototype and costed roadmap in 10 days.",
    cta: "Learn more",
  },
  footer: {
    // The menu lists only the first categories; this opens them all.
    text: "Looking for something else? See every service category we offer.",
    link: { label: "View all services", href: pages.services },
  },
} as const

const solutions = {
  feature: {
    href: anchors.spotlight,
    image: "/images/home/photo-1629904853893-c2c8981a1dc5.jpg",
    alt: "Developers reviewing a dashboard",
    eyebrow: "Featured case study",
    title: "Workwise HR platform",
    text: "How spreadsheets became an AI-ready system in 10 weeks.",
    cta: "Read the story",
  },
  footer: {
    text: "Not sure which fits? Compare every solution in one place.",
    link: { label: "Explore all solutions", href: pages.solutions },
  },
} as const

/** Footer columns after the Services and Industries ones from the API. */
const columns: FooterNavigation["columns"] = [
  {
    title: "Company",
    links: [
      { label: "About Exprovia", href: pages.company },
      { label: "Case studies", href: pages.caseStudies },
      { label: "Client reviews", href: pages.reviews },
      { label: "Discovery Sprint", href: anchors.sprint },
      { label: "Insights", href: pages.insights },
      { label: "Contact", href: anchors.contact },
    ],
  },
]

const companies = [
  "Northwind",
  "Bluepeak",
  "Lumora",
  "Kestrel Labs",
  "Verdant Health",
  "Orbitly",
  "Harbor & Co",
  "Novaline",
]

const quickLinks: NavigationItem[] = [
  { id: "case-studies", label: "Case Studies", href: pages.caseStudies },
  { id: "insights", label: "Insights", href: pages.insights },
  { id: "company", label: "Company", href: pages.company },
]

export const siteContent: BootstrapResponse = {
  navigation: {
    // The Services and Solutions menu columns come from the API; see
    // withServiceMenu and withSolutionMenu.
    mega_menu: [],
    quick_links: quickLinks,
    menu_labels: { services: "Services", solutions: "Solutions" },
    menu_features: { services: services.feature, solutions: solutions.feature },
    menu_footers: { services: services.footer, solutions: solutions.footer },
    header_actions: {
      consultation: { label: "Book a call", href: anchors.contact },
      chat: { label: "Talk to our AI", href: anchors.ai },
    },
    footer: {
      columns,
      consultation: { label: "Book a consultation", href: anchors.contact },
      chat: { label: "Talk to our AI", href: anchors.ai },
      contacts: [],
    },
  },
  homepage: {
    hero_title:
      "AI agents, automation & web systems that do the work for your business.",
    hero_subtitle:
      "We design, build and run AI-powered websites, agents and integrations — from strategy to a live system your team trusts.",
    // Filled from GET /reviews/summary; see withReviewFigures.
    hero_stats: [],
    hero_actions: {
      consultation: {
        label: "Book a free consultation",
        href: anchors.contact,
      },
      secondary: { label: "See our AI in action", href: anchors.ai },
      reviews: { label: "Read client reviews", href: pages.reviews },
    },
    trusted_logos: companies.map((company_name, index) => ({
      id: "company-" + index,
      company_name,
      logo_url: "",
      width: 0,
      height: 0,
    })),
    trust_label:
      "Trusted by businesses in the UK, USA, Germany, Australia & Canada",
  },
}

/** "593 client reviews", "1 client review". */
export const reviewCountLabel = ({ count }: ReviewSummary) =>
  `${count} client review${count === "1" ? "" : "s"}`

/**
 * The homepage hero with the review figures from GET /reviews/summary. Null
 * (no reviews yet, or the API failed) leaves the figures out.
 */
export function withReviewFigures(
  homepage: BootstrapResponse["homepage"],
  summary: ReviewSummary | null,
): BootstrapResponse["homepage"] {
  if (!summary) return homepage
  return {
    ...homepage,
    hero_stats: [
      {
        id: "reviews",
        label: `${summary.average} ★ rating`,
        value: summary.count,
        description: `${reviewCountLabel(summary)} with a ${summary.average} ★ average, from projects across the UK, USA, Germany and Australia.`,
      },
    ],
    hero_actions: homepage.hero_actions && {
      ...homepage.hero_actions,
      reviews: {
        ...homepage.hero_actions.reviews,
        label: `from ${reviewCountLabel(summary)}`,
      },
    },
  }
}

/** The footer's rating link, or undefined without review figures. */
export const footerRating = (summary: ReviewSummary | null) =>
  summary
    ? {
        label: `${summary.average} average from ${reviewCountLabel(summary)}`,
        href: pages.reviews,
      }
    : undefined
