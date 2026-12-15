import type { IconName } from "@/components/ui/iconNames"

/**
 * What clients mention most. Each excerpt is quoted word for word from the
 * linked review, so nothing is paraphrased into a client's mouth.
 */
export const reviewThemes: readonly {
  title: string
  text: string
  icon: IconName
  reviewId: string
  excerpt: string
}[] = [
  {
    title: "Clear communication",
    text: "Regular updates in plain language, so you always know where the project stands.",
    icon: "chat",
    reviewId: "analyst-bk",
    excerpt: "communicated clearly, and handled everything professionally",
  },
  {
    title: "Delivered on time",
    text: "Agreed scope, realistic timelines and weekly demos keep delivery on track.",
    icon: "calendar",
    reviewId: "corneliusrowell",
    excerpt: "Project was delivered on time!",
  },
  {
    title: "Complex work, done right",
    text: "Tricky integrations and custom builds handled with care, tested on real work.",
    icon: "code",
    reviewId: "midlandflooring",
    excerpt: "complicated task and was very satisfied with the results",
  },
  {
    title: "Honest, practical advice",
    text: "We tell you what will pay off, and what won’t, before you spend a penny.",
    icon: "target",
    reviewId: "priya-m",
    excerpt: "honest advice and a working prototype in under two weeks",
  },
]

export type ClientCountryId = "gb" | "us" | "de" | "au" | "ca"

/**
 * Clients by country, for the map on /reviews. Set `sample: false` once the
 * figures are confirmed; until then the map labels them as sample figures.
 */
export const clientCountries: {
  sample: boolean
  countries: readonly {
    id: ClientCountryId
    name: string
    code: string
    clients: number
    tone: "p" | "s" | "t"
    /** Most common project types there. */
    highlights: readonly string[]
  }[]
} = {
  sample: true,
  countries: [
    {
      id: "gb",
      name: "United Kingdom",
      code: "UK",
      clients: 210,
      tone: "p",
      highlights: ["WordPress & WooCommerce", "AI chatbots", "Automation"],
    },
    {
      id: "us",
      name: "United States",
      code: "US",
      clients: 185,
      tone: "s",
      highlights: ["Web apps & SaaS", "AI agents", "Shopify"],
    },
    {
      id: "de",
      name: "Germany",
      code: "DE",
      clients: 72,
      tone: "t",
      highlights: ["Custom web apps", "Data & integrations"],
    },
    {
      id: "au",
      name: "Australia",
      code: "AU",
      clients: 64,
      tone: "s",
      highlights: ["Field service apps", "Business websites"],
    },
    {
      id: "ca",
      name: "Canada",
      code: "CA",
      clients: 48,
      tone: "t",
      highlights: ["E-commerce", "AI support agents"],
    },
  ],
}
