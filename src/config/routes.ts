export const anchors = {
  top: "/#top",
  services: "/#services",
  sprint: "/#sprint",
  industries: "/#industries",
  goals: "/#goals",
  ai: "/#ai",
  spotlight: "/#spotlight",
  work: "/#work",
  insights: "/#insights",
  company: "/#company",
  contact: "/#contact",
  reviews: "/#reviews",
} as const

/** Dynamic route paths. Link only to slugs that are published. */
export const paths = {
  services: "/services",
  work: "/work",
  company: "/company",
  service: (slug: string) => `/services/${slug}`,
  /** A capability or service card on the /services catalog. */
  catalog: (id: string) => `/services#${id}`,
  caseStudy: (slug: string) => `/case-studies/${slug}`,
  location: (slug: string) => `/locations/${slug}`,
}

/** Published pages that the site links to directly. */
export const pages = {
  services: paths.services,
  work: paths.work,
  company: paths.company,
  aiChatbots: paths.service("ai-chatbots"),
  veloraCaseStudy: paths.caseStudy("velora"),
} as const
