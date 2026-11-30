import { anchors, pages } from "@/config/routes"

type Href =
  (typeof anchors)[keyof typeof anchors] | (typeof pages)[keyof typeof pages]
type Tone = "p" | "s" | "t"

export type NavLink = { label: string; href: Href }

export type MegaColumn = {
  title: string
  href?: Href
  /** SVG path data drawn on a 24×24 stroke icon. */
  icon: string
  tone: Tone
  links: readonly NavLink[]
  viewAll?: Href
}

export type MegaFeature = {
  href: Href
  image: string
  alt: string
  eyebrow: string
  title: string
  text: string
  cta: string
}

export type MegaMenu = {
  name: "Services" | "Solutions"
  layout: "m6" | "m3"
  columns: readonly MegaColumn[]
  feature: MegaFeature
  footer: { text: string; link: NavLink }
}

const icons = {
  bot: "M12 8V4H8M4 12a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM9 13v1M15 13v1M2 14h2M20 14h2",
  globe:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  cart: "M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2M10 21h.01M17 21h.01",
  plug: "M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5",
  chart: "M3 3v18h18M7 15l4-4 3 3 6-6M15 8h5v5",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z",
  building:
    "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4",
  target:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  spark:
    "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
} as const

const services: MegaMenu = {
  name: "Services",
  layout: "m6",
  columns: [
    {
      title: "AI Agents & Automation",
      href: anchors.services,
      icon: icons.bot,
      tone: "p",
      viewAll: anchors.services,
      links: [
        { label: "AI Chatbots", href: anchors.services },
        { label: "Custom AI Agents", href: anchors.services },
        { label: "AI Voice Agents", href: anchors.services },
        { label: "Workflow Automation", href: anchors.services },
        { label: "Customer Support Automation", href: anchors.services },
      ],
    },
    {
      title: "AI Web & Product",
      href: anchors.services,
      icon: icons.globe,
      tone: "s",
      viewAll: anchors.services,
      links: [
        { label: "AI-Powered Websites", href: anchors.services },
        { label: "WordPress & WooCommerce", href: anchors.services },
        { label: "Shopify Development", href: anchors.services },
        { label: "Custom Web Apps", href: anchors.services },
        { label: "SaaS & MVP", href: anchors.services },
      ],
    },
    {
      title: "AI Commerce",
      href: anchors.services,
      icon: icons.cart,
      tone: "t",
      viewAll: anchors.services,
      links: [
        { label: "Shopping Assistant", href: anchors.services },
        { label: "Agentic Commerce", href: anchors.services },
        { label: "Smart Product Search", href: anchors.services },
        { label: "Upsell & Cross-sell", href: anchors.services },
        { label: "Store Ops Automation", href: anchors.services },
      ],
    },
    {
      title: "AI Integration & Data",
      href: anchors.services,
      icon: icons.plug,
      tone: "p",
      viewAll: anchors.services,
      links: [
        { label: "LLM API Integration", href: anchors.services },
        { label: "MCP Servers & Tools", href: anchors.services },
        { label: "CRM & ERP Automation", href: anchors.services },
        { label: "Document Processing (OCR)", href: anchors.services },
        { label: "Analytics & BI", href: anchors.services },
      ],
    },
    {
      title: "AI Growth & Search",
      href: anchors.services,
      icon: icons.chart,
      tone: "s",
      viewAll: anchors.services,
      links: [
        { label: "SEO, AEO & GEO", href: anchors.services },
        { label: "CRO & Content", href: anchors.services },
        { label: "Lead Scoring", href: anchors.services },
        { label: "Sentiment Analysis", href: anchors.services },
        { label: "Retention Systems", href: anchors.services },
      ],
    },
    {
      title: "AI Strategy & Ops",
      href: anchors.services,
      icon: icons.compass,
      tone: "t",
      viewAll: anchors.services,
      links: [
        { label: "AI Strategy & Discovery", href: anchors.services },
        { label: "Security & Guardrails", href: anchors.services },
        { label: "LLMOps & Monitoring", href: anchors.services },
        { label: "Cloud for AI", href: anchors.services },
        { label: "Managed AI Support", href: anchors.services },
      ],
    },
  ],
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
}

const solutions: MegaMenu = {
  name: "Solutions",
  layout: "m3",
  columns: [
    {
      title: "By industry",
      icon: icons.building,
      tone: "p",
      links: [
        { label: "E-commerce & Retail", href: anchors.industries },
        { label: "Real Estate & Hospitality", href: anchors.industries },
        { label: "Education & EdTech", href: anchors.industries },
        { label: "Professional Services", href: anchors.industries },
        { label: "Home & Field Services", href: anchors.industries },
        { label: "Finance & Fintech", href: anchors.industries },
        { label: "SaaS & Startups", href: anchors.industries },
      ],
    },
    {
      title: "By business goal",
      icon: icons.target,
      tone: "s",
      links: [
        { label: "Generate & qualify more leads", href: anchors.goals },
        { label: "Automate customer support", href: anchors.goals },
        { label: "Cut manual work & admin", href: anchors.goals },
        { label: "Grow online sales", href: anchors.goals },
        { label: "Launch an AI product or MVP", href: anchors.goals },
        { label: "Modernize legacy systems", href: anchors.goals },
      ],
    },
    {
      title: "Popular",
      icon: icons.spark,
      tone: "t",
      links: [
        { label: "AI lead qualification", href: anchors.ai },
        { label: "24/7 support agent", href: anchors.services },
        { label: "Invoice & document AI", href: anchors.services },
        { label: "AI for WooCommerce", href: anchors.services },
        { label: "AI search visibility", href: anchors.services },
      ],
    },
  ],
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
    text: "See how we've solved this for teams like yours.",
    link: { label: "Browse our work", href: anchors.work },
  },
}

export const megaMenus = [services, solutions] as const

export const primaryLinks: readonly NavLink[] = [
  { label: "Work", href: anchors.work },
  { label: "Case Study", href: pages.caseStudies },
  { label: "Insights", href: anchors.insights },
  { label: "Company", href: anchors.company },
]
