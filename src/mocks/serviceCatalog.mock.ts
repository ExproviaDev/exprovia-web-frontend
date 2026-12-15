import type { ServiceGoal, ServicePillar } from "@/types/api.types"

/**
 * The service catalog behind /services and the Services mega menu. Each
 * service links to its own page when `slug` is set, and otherwise to its card
 * on /services.
 */
export const serviceCatalog: readonly ServicePillar[] = [
  {
    id: "ai-agents",
    title: "AI Agents & Automation",
    tagline: "Automate the work that slows your team down.",
    description:
      "Chatbots, voice agents and multi-step workflows that answer customers, qualify leads and follow up automatically, working from your own knowledge and handing over to a person when it matters.",
    tone: "p",
    icon: "chat",
    visual: "agents",
    tags: ["Chatbots", "Voice agents", "Workflows", "Support"],
    services: [
      {
        id: "ai-chatbots",
        slug: "ai-chatbots",
        name: "AI Chatbots",
        summary:
          "Website and WhatsApp chatbots that answer from your approved content and hand off to your team with context.",
        includes: [
          "Knowledge-grounded answers",
          "Human handoff",
          "Lead capture",
        ],
      },
      {
        id: "custom-ai-agents",
        name: "Custom AI Agents",
        summary:
          "Agents that plan and complete multi-step tasks across your tools, with approval steps where decisions matter.",
        includes: [
          "Tool and API actions",
          "Approval checkpoints",
          "Activity logs",
        ],
      },
      {
        id: "ai-voice-agents",
        name: "AI Voice Agents",
        summary:
          "Phone agents that answer calls, book appointments and route callers, day or night.",
        includes: [
          "Inbound call handling",
          "Booking and routing",
          "Call summaries",
        ],
      },
      {
        id: "workflow-automation",
        name: "Workflow Automation",
        summary:
          "Automate repetitive back-office work between your apps, from intake to follow-up, with AI where judgement helps.",
        includes: [
          "Process mapping",
          "n8n or custom workflows",
          "Error alerts",
        ],
      },
      {
        id: "customer-support-automation",
        name: "Customer Support Automation",
        summary:
          "Triage, draft and resolve routine tickets inside your helpdesk so your team focuses on complex cases.",
        includes: [
          "Ticket triage",
          "Suggested replies",
          "Helpdesk integration",
        ],
      },
    ],
  },
  {
    id: "ai-web-product",
    title: "AI Web & Product",
    tagline: "Build digital products that work smarter.",
    description:
      "Fast, modern websites, web apps and SaaS products with AI features built in from day one, on WordPress, Shopify or custom Next.js.",
    tone: "s",
    icon: "code",
    visual: "web",
    services: [
      {
        id: "ai-powered-websites",
        name: "AI-Powered Websites",
        summary:
          "Fast, conversion-focused websites with smart search, personalised content and a built-in assistant.",
        includes: ["UX and design", "Next.js build", "Built-in AI assistant"],
      },
      {
        id: "wordpress-woocommerce",
        name: "WordPress & WooCommerce",
        summary:
          "Custom WordPress sites and WooCommerce stores that your team can manage, with AI features where they help.",
        includes: ["Custom themes", "Plugin development", "Performance tuning"],
      },
      {
        id: "shopify-development",
        name: "Shopify Development",
        summary:
          "Shopify storefronts, custom apps and theme work built for speed and higher conversion.",
        includes: ["Theme development", "Custom apps", "Store migration"],
      },
      {
        id: "custom-web-apps",
        name: "Custom Web Apps",
        summary:
          "Portals, dashboards and internal tools designed around how your team actually works.",
        includes: ["Product design", "Full-stack build", "Secure user access"],
      },
      {
        id: "saas-mvp",
        name: "SaaS & MVP",
        summary:
          "Turn an idea into a launch-ready MVP, then scale it into a dependable SaaS product.",
        includes: ["MVP scoping", "Subscriptions and billing", "Cloud launch"],
      },
    ],
  },
  {
    id: "ai-commerce",
    title: "AI Commerce",
    tagline: "Turn more visits into customers.",
    description:
      "Intelligent shopping experiences on Shopify and WooCommerce, from product discovery to order questions and store operations.",
    tone: "t",
    icon: "cart",
    visual: "commerce",
    services: [
      {
        id: "shopping-assistant",
        name: "Shopping Assistant",
        summary:
          "A store assistant that answers product questions, compares options and helps shoppers choose.",
        includes: ["Product Q&A", "Size and fit help", "Order tracking"],
      },
      {
        id: "agentic-commerce",
        name: "Agentic Commerce",
        summary:
          "Prepare your catalogue and checkout for AI shopping agents and conversational buying.",
        includes: [
          "Structured product data",
          "Agent-ready checkout",
          "Feed management",
        ],
      },
      {
        id: "smart-product-search",
        name: "Smart Product Search",
        summary:
          "Search that understands what shoppers mean, not just what they type, with typo-tolerant results.",
        includes: [
          "Semantic search",
          "Synonyms and filters",
          "Search analytics",
        ],
      },
      {
        id: "upsell-cross-sell",
        name: "Upsell & Cross-sell",
        summary:
          "Personalised recommendations on product, cart and post-purchase pages to raise basket value.",
        includes: ["Recommendation engine", "Bundles", "A/B testing"],
      },
      {
        id: "store-ops-automation",
        name: "Store Ops Automation",
        summary:
          "Automate product listings, inventory alerts, returns and order updates behind the scenes.",
        includes: [
          "Catalogue enrichment",
          "Inventory alerts",
          "Returns workflows",
        ],
      },
    ],
  },
  {
    id: "ai-integration-data",
    title: "AI Integration & Data",
    tagline: "Make your systems work as one.",
    description:
      "Connect language models to your CRM, ERP, documents and databases securely, so scattered information becomes answers your team can act on.",
    tone: "p",
    icon: "connect",
    visual: "integration",
    services: [
      {
        id: "llm-api-integration",
        name: "LLM API Integration",
        summary:
          "Add OpenAI, Claude or open-source models to your product with the right prompts, limits and cost controls.",
        includes: [
          "Model selection",
          "Prompt and output design",
          "Usage and cost limits",
        ],
      },
      {
        id: "mcp-servers-tools",
        name: "MCP Servers & Tools",
        summary:
          "Model Context Protocol servers that give AI assistants safe, scoped access to your systems.",
        includes: ["Custom MCP servers", "Scoped permissions", "Audit logging"],
      },
      {
        id: "crm-erp-automation",
        name: "CRM & ERP Automation",
        summary:
          "Keep HubSpot, Salesforce, Zoho or your ERP updated automatically, with AI enriching the records.",
        includes: ["Two-way sync", "Record enrichment", "Automated follow-ups"],
      },
      {
        id: "document-processing",
        name: "Document Processing (OCR)",
        summary:
          "Extract data from invoices, forms and contracts, then route it for review or straight into your systems.",
        includes: [
          "OCR and extraction",
          "Validation rules",
          "Human review queue",
        ],
      },
      {
        id: "analytics-bi",
        name: "Analytics & BI",
        summary:
          "Dashboards and natural-language reporting so your team can ask questions of your data.",
        includes: ["Data pipelines", "Dashboards", "Ask-your-data assistant"],
      },
    ],
  },
  {
    id: "ai-growth-search",
    title: "AI Growth & Search",
    tagline: "Be found. Be chosen. Grow.",
    description:
      "Get found in Google and in AI answers, then convert more of your visitors with conversion design, content and AI lead scoring.",
    tone: "s",
    icon: "chart",
    visual: "growth",
    services: [
      {
        id: "seo-aeo-geo",
        name: "SEO, AEO & GEO",
        summary:
          "Rank in search and get cited in AI answers from ChatGPT, Gemini and Google AI Overviews.",
        includes: ["Technical SEO", "Answer-engine content", "Structured data"],
      },
      {
        id: "cro-content",
        name: "CRO & Content",
        summary:
          "Turn more visitors into leads with clearer pages, better offers and continuous testing.",
        includes: ["Conversion audit", "Landing pages", "A/B tests"],
      },
      {
        id: "lead-scoring",
        name: "Lead Scoring",
        summary:
          "Score and prioritise leads automatically so sales spends time where it counts.",
        includes: ["Scoring model", "CRM integration", "Sales alerts"],
      },
      {
        id: "sentiment-analysis",
        name: "Sentiment Analysis",
        summary:
          "Understand what customers say in reviews, tickets and surveys, and spot issues early.",
        includes: [
          "Review and ticket analysis",
          "Theme detection",
          "Trend reports",
        ],
      },
      {
        id: "retention-systems",
        name: "Retention Systems",
        summary:
          "Win back and keep customers with timely, personalised follow-ups across email and chat.",
        includes: ["Churn signals", "Automated journeys", "Win-back campaigns"],
      },
    ],
  },
  {
    id: "ai-strategy-ops",
    title: "AI Strategy & Ops",
    tagline: "Make AI a lasting advantage.",
    description:
      "Start with a clear plan and keep improving after launch, with the security, monitoring and cost controls that keep AI accurate, safe and affordable.",
    tone: "t",
    icon: "shield",
    visual: "operations",
    services: [
      {
        id: "ai-strategy-discovery",
        name: "AI Strategy & Discovery",
        summary:
          "Find the highest-value AI opportunities and leave with a prototype and a costed roadmap.",
        includes: [
          "Opportunity mapping",
          "Working prototype",
          "Costed roadmap",
        ],
      },
      {
        id: "security-guardrails",
        name: "Security & Guardrails",
        summary:
          "Protect your AI systems and data with access controls, safety filters and approval rules.",
        includes: [
          "Threat review",
          "Prompt-injection defences",
          "PII redaction",
        ],
      },
      {
        id: "llmops-monitoring",
        name: "LLMOps & Monitoring",
        summary:
          "Measure answer quality, latency and cost in production, and catch problems early.",
        includes: ["Quality evaluations", "Live dashboards", "Alerting"],
      },
      {
        id: "cloud-for-ai",
        name: "Cloud for AI",
        summary:
          "Secure, scalable cloud infrastructure for AI workloads on AWS, Google Cloud or Azure.",
        includes: [
          "Architecture design",
          "Deployment pipelines",
          "Cost optimisation",
        ],
      },
      {
        id: "managed-ai-support",
        name: "Managed AI Support",
        summary:
          "Ongoing care for your AI systems: updates, tuning and support from the team that built them.",
        includes: ["Monitoring", "Monthly improvements", "Priority support"],
      },
    ],
  },
]

/** Business goals in the service finder, each pointing at catalog services. */
export const serviceGoals: readonly ServiceGoal[] = [
  {
    id: "support",
    label: "Answer customers faster",
    icon: "chat",
    hint: "Chatbots, ticket automation and voice agents",
    description:
      "Resolve routine questions instantly and give your team the complex cases, with full context.",
    serviceIds: [
      "ai-chatbots",
      "customer-support-automation",
      "ai-voice-agents",
    ],
  },
  {
    id: "leads",
    label: "Win more leads",
    icon: "target",
    hint: "SEO, conversion and lead scoring",
    description:
      "Get found, convert more visitors and make sure sales follows up on the right people.",
    serviceIds: ["seo-aeo-geo", "cro-content", "lead-scoring"],
  },
  {
    id: "sell",
    label: "Sell more online",
    icon: "cart",
    hint: "Shopping assistant, search and upsell",
    description:
      "Help shoppers find the right product, raise basket value and keep your store running smoothly.",
    serviceIds: [
      "shopping-assistant",
      "smart-product-search",
      "upsell-cross-sell",
    ],
  },
  {
    id: "time",
    label: "Save team time",
    icon: "refresh",
    hint: "Workflows, documents and CRM sync",
    description:
      "Take repetitive admin off your team's plate, from data entry to follow-ups.",
    serviceIds: [
      "workflow-automation",
      "document-processing",
      "crm-erp-automation",
    ],
  },
  {
    id: "build",
    label: "Launch a product",
    icon: "launch",
    hint: "MVPs, web apps and AI websites",
    description:
      "Go from idea to a launch-ready website, web app or SaaS product with AI built in.",
    serviceIds: ["saas-mvp", "custom-web-apps", "ai-powered-websites"],
  },
  {
    id: "plan",
    label: "Plan AI safely",
    icon: "shield",
    hint: "Strategy, guardrails and monitoring",
    description:
      "Know where AI pays off, then launch with the controls and monitoring to keep it reliable.",
    serviceIds: [
      "ai-strategy-discovery",
      "security-guardrails",
      "llmops-monitoring",
    ],
  },
]
