import type { ServiceIconName } from "@/components/ui/ServiceIcon"
import type { Tone } from "@/types/api.types"

/** Ways to work with us, shown on the homepage and /company. */
export const engagementModels: readonly {
  title: string
  text: string
  tone: Tone
}[] = [
  {
    title: "Project team",
    text: "We own delivery end to end, with a fixed scope, timeline and price agreed up front. Ideal when you know what you need and want one partner to take care of design, build and launch.",
    tone: "p",
  },
  {
    title: "Dedicated team",
    text: "Our engineers join your team and roadmap full-time. You get senior developers who already know AI, without the time and cost of hiring, and you can scale the team up or down each month.",
    tone: "s",
  },
  {
    title: "Managed support",
    text: "Monthly care for your AI systems after launch: monitoring, model updates, bug fixes, cost tuning and small improvements, all with clear response times.",
    tone: "t",
  },
  {
    title: "AI Discovery Sprint",
    text: "A fixed 10-day engagement that maps your best AI opportunities, builds a working prototype and gives you a costed roadmap — the low-risk way to start.",
    tone: "p",
  },
  {
    title: "Staff augmentation",
    text: "Need one specialist rather than a team? Add an AI engineer, full-stack developer or WordPress expert to your project for a few weeks or a few months.",
    tone: "s",
  },
  {
    title: "White-label partnership",
    text: "Agencies can resell our AI and development work under their own brand. We stay in the background, follow your process and deliver to your standards.",
    tone: "t",
  },
]

/** Principles on /company. */
export const companyPrinciples: readonly {
  title: string
  text: string
  icon: ServiceIconName
  tone: Tone
}[] = [
  {
    title: "System design first",
    text: "Every project starts with architecture planned for scale, cost and security, so your system keeps working as usage grows.",
    icon: "code",
    tone: "p",
  },
  {
    title: "Human in the loop",
    text: "AI handles the routine work and people approve what matters. Guardrails and audit trails come as standard.",
    icon: "users",
    tone: "s",
  },
  {
    title: "Works with your stack",
    text: "WordPress, Shopify or custom code — we add AI to the tools you already use instead of forcing a rebuild.",
    icon: "connect",
    tone: "t",
  },
  {
    title: "Numbers you can check",
    text: "We agree a baseline before we build and measure results on real work, so you know exactly what changed.",
    icon: "chart",
    tone: "p",
  },
  {
    title: "Yours to keep",
    text: "You own the code, the data and the accounts. Every project ends with a handover your team can run with.",
    icon: "lock",
    tone: "s",
  },
  {
    title: "We stay after launch",
    text: "Monitoring, model updates and token-cost tuning keep your system accurate and affordable as AI changes.",
    icon: "refresh",
    tone: "t",
  },
]

/** Countries our clients are based in. */
export const clientCountries = [
  "United Kingdom",
  "United States",
  "Germany",
  "Australia",
  "Canada",
] as const
