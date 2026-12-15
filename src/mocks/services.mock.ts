import { pages, paths } from "@/config/routes"
import type { FeaturedService } from "@/types/api.types"

export const featuredServices: FeaturedService[] = [
  {
    id: "agents",
    title: "AI Agents & Automation",
    description:
      "Chatbots, voice agents and multi-step workflows that answer customers, qualify leads, book meetings and follow up automatically. Every agent works from your own knowledge and tools, and hands over to a person whenever a decision really matters.",
    features: ["AI Chatbots", "Voice Agents", "Workflows"],
    href: pages.aiChatbots,
    tone: "p",
    visual: "agents",
  },
  {
    id: "web",
    title: "AI Web & Product",
    description:
      "Fast, modern websites, web apps and SaaS MVPs designed with AI features from day one — smart search, personalised content and built-in assistants. We build on WordPress, Shopify or custom Next.js, depending on what fits your business.",
    features: ["AI Websites", "WordPress", "SaaS & MVP"],
    href: paths.serviceCategory("ai-web-product"),
    tone: "s",
    visual: "web",
  },
  {
    id: "commerce",
    title: "AI Commerce",
    description:
      "WooCommerce and Shopify stores that help shoppers find the right product, recommend what to buy next and answer questions about orders and returns. The result is higher basket value and far fewer support tickets.",
    features: ["Shopping Assistant", "Smart Search", "Upsell"],
    href: paths.serviceCategory("ai-commerce"),
    tone: "t",
    visual: "commerce",
  },
  {
    id: "integration",
    title: "AI Integration & Data",
    description:
      "Connect large language models to your CRM, ERP, documents and databases securely. We build MCP servers, API integrations and document AI that turn scattered information into answers your team can act on.",
    features: ["LLM APIs", "MCP", "CRM & ERP"],
    href: paths.serviceCategory("ai-integration-data"),
    tone: "p",
    visual: "integration",
  },
  {
    id: "growth",
    title: "AI Growth & Search",
    description:
      "Get found in Google and in AI answers, then convert more of the visitors you get. We combine technical SEO, answer-engine optimisation, conversion design and AI lead scoring into one growth system.",
    features: ["SEO & AEO", "CRO", "Lead Scoring"],
    href: paths.serviceCategory("ai-growth-search"),
    tone: "s",
    visual: "growth",
  },
  {
    id: "operations",
    title: "AI Strategy & Operations",
    description:
      "Start with a clear plan and keep improving after launch. Discovery workshops, security guardrails, monitoring and token-cost tuning make sure your AI systems stay accurate, safe and affordable over time.",
    features: ["Strategy", "Guardrails", "LLMOps"],
    href: paths.serviceCategory("ai-strategy-ops"),
    tone: "t",
    visual: "operations",
  },
]
