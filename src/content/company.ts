import type { IconName } from "@/components/ui/iconNames"
import type { Tone } from "@/types/api.types"

/** Pictures for the homepage's ways to work with us. */
export type EngagementIcon =
  "target" | "team" | "sparkle" | "shield" | "addPerson" | "layers"

/** Ways to work with us, shown on the homepage and /company. */
export const engagementModels: readonly {
  title: string
  text: string
  tone: Tone
  /** Who the model suits, shown as a chip on the homepage. */
  best: string
  icon: EngagementIcon
  /** The card's id on the homepage, for links such as anchors.sprint. */
  anchor?: string
}[] = [
  {
    title: "Fixed scope project",
    text: "We own delivery end to end, with scope, timeline and budget agreed up front. Ideal when requirements are clear and you want one accountable partner for design, development and launch.",
    tone: "p",
    best: "Clear requirements",
    icon: "target",
  },
  {
    title: "Dedicated development team",
    text: "A dedicated team of AI, web and mobile engineers works on your roadmap full time. Senior talent without the cost and delay of hiring, scalable month by month.",
    tone: "s",
    best: "Long-term roadmap",
    icon: "team",
  },
  {
    title: "AI Discovery Sprint",
    text: "A fixed 10-day engagement that identifies your highest-value AI opportunities, delivers a working prototype and provides a priced roadmap. The lowest-risk way to begin.",
    tone: "t",
    best: "Low-risk start",
    icon: "sparkle",
    anchor: "sprint",
  },
  {
    title: "Managed support and maintenance",
    text: "Monthly care for your AI systems, websites and apps after launch, covering monitoring, updates, security patches, bug fixes and performance tuning, with agreed response times.",
    tone: "p",
    best: "Live products",
    icon: "shield",
  },
  {
    title: "Staff augmentation",
    text: "Add an AI engineer, full stack developer, mobile developer or WordPress specialist to your existing team for weeks or months.",
    tone: "s",
    best: "Fill skill gaps",
    icon: "addPerson",
  },
  {
    title: "White label partnership",
    text: "Agencies can offer our AI, web and mobile development under their own brand. We work in the background, follow your process and deliver to your standards.",
    tone: "t",
    best: "Agencies",
    icon: "layers",
  },
]

/** Principles on /company and /careers. */
export const companyPrinciples: readonly {
  title: string
  text: string
  icon: IconName
  tone: Tone
}[] = [
  {
    title: "Architecture first",
    text: "Every project begins with an architecture planned for scale, cost and security, so your system keeps performing as usage grows.",
    icon: "code",
    tone: "p",
  },
  {
    title: "A person stays in charge",
    text: "AI handles the routine work while your people approve what matters. Guardrails and full audit trails are standard.",
    icon: "users",
    tone: "s",
  },
  {
    title: "Works with your stack",
    text: "WordPress, Shopify, custom web or mobile. We add AI to the tools you already use rather than forcing a rebuild.",
    icon: "connect",
    tone: "t",
  },
  {
    title: "Results you can verify",
    text: "We agree a baseline before we build and measure results on real work, so you know exactly what changed.",
    icon: "chart",
    tone: "p",
  },
  {
    title: "You own everything",
    text: "You own the code, the data and every account. Each project ends with documentation and a handover your team can run with.",
    icon: "lock",
    tone: "s",
  },
  {
    title: "Support after launch",
    text: "Monitoring, model updates, app releases and cost tuning keep your systems accurate and affordable as technology changes.",
    icon: "refresh",
    tone: "t",
  },
]

/**
 * How client code and data are handled, on /company. The same promises as
 * the homepage FAQ ("Is our business data secure?") and the principles
 * above: change them together.
 */
export const dataProtections: readonly {
  title: string
  text: string
  icon: IconName
  tone: Tone
}[] = [
  {
    title: "You own the code",
    text: "All source code, designs and documentation transfer to you at handover, in your own repository.",
    icon: "LuCodeXml",
    tone: "p",
  },
  {
    title: "Your data stays yours",
    text: "Data stays in your cloud or private model setup, and client data is never used to train AI models.",
    icon: "LuShieldCheck",
    tone: "s",
  },
  {
    title: "Access by role",
    text: "Each team member gets only the access the work needs, and access ends when the project ends.",
    icon: "LuKeyRound",
    tone: "t",
  },
  {
    title: "NDA and GDPR",
    text: "We sign an NDA before any data is shared and follow GDPR requirements for UK and EU clients.",
    icon: "LuFileLock",
    tone: "p",
  },
  {
    title: "Every AI action logged",
    text: "AI systems keep an audit trail, so you can see what happened and why.",
    icon: "LuScrollText",
    tone: "s",
  },
]

/**
 * How many countries our clients are based in. Every "N countries" on the
 * site reads this number, so the pages always agree.
 */
export const clientCountryCount = 15

/** Some of those countries, named on the Company and Reviews pages. */
export const clientCountries = [
  "United Kingdom",
  "United States",
  "Germany",
  "Australia",
  "Canada",
] as const

/** The mission and the approach behind it, on /company. */
export const companyPurpose: readonly {
  label: string
  title: string
  text: string
  icon: IconName
  tone: Tone
}[] = [
  {
    label: "Our mission",
    title: "Take routine work off growing businesses.",
    text: "We build AI and software that growing businesses can rely on every day: connected to the tools they already use, safe with their data and theirs to own.",
    icon: "LuFlag",
    tone: "p",
  },
  {
    label: "Our approach",
    title: "Start with the problem, not the technology.",
    text: "We start with the business problem, design the system around the people who will use it, and measure every result against how the work was done before.",
    icon: "LuCompass",
    tone: "t",
  },
]

/** The disciplines that work on client projects, on /company. */
export const companyTeams: readonly {
  title: string
  text: string
  icon: IconName
  tone: Tone
}[] = [
  {
    title: "AI engineering",
    text: "AI agents, chatbots and automation connected to your tools and data, with guardrails and audit trails built in.",
    icon: "LuBrainCircuit",
    tone: "p",
  },
  {
    title: "Web development",
    text: "Websites, web apps and online stores on WordPress, Shopify or a custom stack, built to load fast and stay easy to run.",
    icon: "LuCodeXml",
    tone: "s",
  },
  {
    title: "Mobile development",
    text: "iOS and Android apps, from the first release to regular updates in the app stores.",
    icon: "LuSmartphone",
    tone: "t",
  },
  {
    title: "Product and UX design",
    text: "Research, flows and interfaces designed around the people who will use the system every day.",
    icon: "LuPenTool",
    tone: "p",
  },
  {
    title: "Delivery management",
    text: "One dedicated point of contact who plans the work, reports progress and keeps decisions moving.",
    icon: "LuClipboardCheck",
    tone: "s",
  },
  {
    title: "Quality and support",
    text: "Testing before launch, then monitoring, updates and fixes after it, with agreed response times.",
    icon: "LuLifeBuoy",
    tone: "t",
  },
]
