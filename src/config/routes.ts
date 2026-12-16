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
  company: "/company",
  careers: "/careers",
  /** A job's page, under /careers. */
  job: (slug: string) => `/careers/${slug}`,
  insights: "/insights",
  insight: (slug: string) => `/insights/${slug}`,
  caseStudies: "/case-studies",
  solutions: "/solutions",
  solution: (slug: string) => `/solutions/${slug}`,
  /** A solution group on /solutions, for example "industries". */
  solutionGroup: (anchor: string) => `/solutions#${anchor}`,
  /** A service page, under its category: /services/{category}/{service}. */
  service: (category: string, slug: string) => `/services/${category}/${slug}`,
  /** A service category's own page, listing its services. */
  serviceCategory: (slug: string) => `/services/${slug}`,
  /** A category card on /services (older links; prefer serviceCategory). */
  catalog: (id: string) => `/services#${id}`,
  caseStudy: (slug: string) => `/case-studies/${slug}`,
  location: (slug: string) => `/locations/${slug}`,
  reviews: "/reviews",
}

/** Published pages that the site links to directly. */
export const pages = {
  services: paths.services,
  company: paths.company,
  careers: paths.careers,
  insights: paths.insights,
  caseStudies: paths.caseStudies,
  solutions: paths.solutions,
  reviews: paths.reviews,
  /** Redirects to the page under its category (see services/[category]). */
  aiChatbots: `${paths.services}/ai-chatbots`,
  veloraCaseStudy: paths.caseStudy("velora"),
} as const
