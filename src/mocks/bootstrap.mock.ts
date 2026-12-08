import { anchors, pages, paths } from "@/config/routes"
import { serviceCatalog } from "./serviceCatalog.mock"
import { featuredServices } from "./services.mock"
import { solutions as solutionPages } from "./solutions.mock"
import type {
  BootstrapResponse,
  FooterNavigation,
  NavigationItem,
} from "@/types/api.types"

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
    text: "Not sure which service fits? Our AI agent can point you in the right direction.",
    link: { label: "Talk to our AI", href: anchors.ai },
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

const columns: FooterNavigation["columns"] = [
  {
    title: "Services",
    links: serviceCatalog.map(({ id, title }) => ({
      label: title,
      href: paths.catalog(id),
    })),
  },
  {
    title: "Industries",
    links: solutionPages
      .filter((solution) => solution.group === "industry")
      .slice(0, 6)
      .map(({ name, slug }) => ({ label: name, href: paths.solution(slug) })),
  },
  {
    title: "Company",
    links: [
      { label: "About Exprovia", href: pages.company },
      { label: "Our work", href: pages.work },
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
  { id: "work", label: "Work", href: pages.work },
  { id: "case-studies", label: "Case Studies", href: pages.caseStudies },
  { id: "insights", label: "Insights", href: pages.insights },
  { id: "company", label: "Company", href: pages.company },
]

export const bootstrapMock: BootstrapResponse = {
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
      contacts: [
        {
          label: "Book a free 30-minute call",
          detail: "Reply within one business day",
          href: anchors.contact,
          kind: "calendar",
        },
        {
          label: "See our AI agent at work",
          detail: "From inquiry to booked meeting",
          href: anchors.ai,
          kind: "chat",
        },
      ],
      rating: {
        label: "4.9 average from 593+ client reviews",
        href: pages.reviews,
      },
    },
  },
  homepage: {
    hero_title:
      "AI agents, automation & web systems that do the work for your business.",
    hero_subtitle:
      "We design, build and run AI-powered websites, agents and integrations — from strategy to a live system your team trusts.",
    hero_stats: [
      {
        id: "reviews",
        label: "4.9 ★ rating",
        value: "593+",
        description:
          "client reviews with a 4.9 ★ average, from projects across the UK, USA, Germany and Australia.",
      },
    ],
    hero_actions: {
      consultation: {
        label: "Book a free consultation",
        href: anchors.contact,
      },
      secondary: { label: "See our AI in action", href: anchors.ai },
      reviews: { label: "from 593+ client reviews", href: pages.reviews },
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
    featured_service_ids: featuredServices.map(({ id }) => id),
    featured_services: featuredServices,
  },
}
