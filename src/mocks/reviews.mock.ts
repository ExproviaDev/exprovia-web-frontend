import type { ServiceIconName } from "@/components/ui/ServiceIcon"
import type { Review } from "@/types/api.types"

/** Headline figures, matching the rest of the site. */
export const reviewSummary = {
  average: "4.9",
  count: "593+",
  countries: [
    "United Kingdom",
    "United States",
    "Germany",
    "Australia",
    "Canada",
  ],
} as const

/** Client reviews, shown on the homepage carousel and /reviews. */
export const reviews: readonly Review[] = [
  {
    id: "analyst-bk",
    name: "analyst_bk",
    project: "WordPress website",
    quote:
      "Great experience working with Nizam. He did an excellent job on my WordPress site, communicated clearly, and handled everything professionally.",
    rating: 5,
    tone: "p",
  },
  {
    id: "corneliusrowell",
    name: "corneliusrowell",
    project: "Web application",
    quote:
      "Project was delivered on time! He’s the best and would definitely be working and referring him out in the future!",
    rating: 5,
    tone: "s",
  },
  {
    id: "midlandflooring",
    name: "midlandflooring",
    project: "Business website",
    quote:
      "Excellent service, complicated task and was very satisfied with the results. Would highly recommend.",
    rating: 5,
    tone: "t",
  },
  {
    id: "sarah-l",
    name: "Sarah L.",
    project: "AI support chatbot",
    quote:
      "The AI chatbot now handles most of our customer questions overnight. Setup was smooth and the team explained every step clearly.",
    rating: 5,
    tone: "p",
    featured: true,
  },
  {
    id: "daniel-k",
    name: "Daniel K.",
    project: "WooCommerce + AI search",
    quote:
      "They rebuilt our store and added smart product search. Customers find what they want faster and our returns questions dropped a lot.",
    rating: 5,
    tone: "s",
  },
  {
    id: "priya-m",
    name: "Priya M.",
    project: "AI Discovery Sprint",
    quote:
      "Clear communication, honest advice and a working prototype in under two weeks. Exactly the partner we were looking for.",
    rating: 5,
    tone: "t",
  },
]

/**
 * What clients mention most. Each excerpt is quoted word for word from the
 * linked review, so nothing is paraphrased into a client's mouth.
 */
export const reviewThemes: readonly {
  title: string
  text: string
  icon: ServiceIconName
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
