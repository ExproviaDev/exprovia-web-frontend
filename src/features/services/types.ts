import type { ServiceIconName } from "./ServiceIcon"

export type ServiceLink = { label: string; href: string }

/**
 * A tool shown in the integrations section. `logo` is a file in
 * `public/icons` (Simple Icons, CC0); `icon` is a generic glyph for
 * non-brand items. With neither, the item shows a lettered badge, which is
 * used for brands whose logos are not available under an open licence.
 */
export type IntegrationItem = {
  name: string
  logo?: string
  icon?: ServiceIconName
}

export type ServiceDetail = {
  /** Short name used in breadcrumbs and structured data. */
  name: string
  /** Route of the published page, from `pages` in `src/config/routes.ts`. */
  path: string
  /** Page metadata. */
  title: string
  description: string
  hero: {
    eyebrow: string
    heading: string
    intro: string
    primary: ServiceLink
    secondary: ServiceLink
    highlights: readonly string[]
  }
  facts: readonly { value: string; label: string }[]
  problems: {
    eyebrow: string
    heading: string
    intro: string
    items: readonly { before: string; after: string }[]
  }
  useCases: {
    eyebrow: string
    heading: string
    intro: string
    items: readonly {
      icon: ServiceIconName
      title: string
      description: string
      examples: readonly string[]
    }[]
  }
  features: {
    eyebrow: string
    heading: string
    intro: string
    items: readonly {
      icon: ServiceIconName
      title: string
      description: string
    }[]
  }
  architecture: {
    eyebrow: string
    heading: string
    intro: string
    stages: readonly {
      label: string
      title: string
      items: readonly string[]
    }[]
    note: string
  }
  integrations: {
    eyebrow: string
    heading: string
    intro: string
    groups: readonly {
      title: string
      icon: ServiceIconName
      description: string
      items: readonly IntegrationItem[]
    }[]
    note: string
    custom: { heading: string; description: string; link: ServiceLink }
  }
  process: {
    eyebrow: string
    heading: string
    intro: string
    steps: readonly {
      title: string
      icon: ServiceIconName
      timing: string
      /** First and last week of the phase; omit for ongoing work. */
      weeks?: readonly [number, number]
      description: string
      deliverables: readonly string[]
    }[]
  }
  engagements: {
    eyebrow: string
    heading: string
    intro: string
    plans: readonly {
      name: string
      badge?: string
      price: string
      timing: string
      description: string
      includes: readonly string[]
      cta: ServiceLink
      featured?: boolean
    }[]
    note: string
  }
  trust: {
    eyebrow: string
    heading: string
    intro: string
    items: readonly {
      icon: ServiceIconName
      title: string
      description: string
    }[]
  }
  proof?: {
    eyebrow: string
    heading: string
    description: string
    points: readonly string[]
    link: ServiceLink
  }
  faqs: readonly { question: string; answer: string }[]
  /** Consultation link shown in the on-page navigation. */
  cta: ServiceLink
}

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
