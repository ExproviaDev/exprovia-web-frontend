type Point = readonly [title: string, detail: string]

export type CaseStudy = {
  client: string
  headline: string
  summary: string
  cover: { src: string; alt: string }
  video?: { src: string; poster: string; caption: string }
  facts: readonly Point[]
  metrics: readonly { value: string; label: string; detail: string }[]
  sections: readonly {
    id: string
    label: string
    title: string
    summary: string
    points: readonly Point[]
  }[]
}

export const velora = {
  client: "Velora Commerce",
  headline: "AI-powered support for a growing online store",
  summary:
    "A fictional WooCommerce retailer explores how an AI assistant could answer routine questions, look up verified orders and hand complex cases to a human support team.",
  cover: {
    src: "/images/case-studies/velora-commerce-cover.jpg",
    alt: "Lifestyle products, shipping boxes and a tablet with an illustrative support conversation",
  },
  video: {
    src: "/videos/home/ai_automation_web_720p60.mp4",
    poster: "/posters/home/ai_automation_web_720p60.webp",
    caption:
      "Illustrative workflow video showing an inquiry moving through intake, review and follow-up.",
  },
  facts: [
    ["Industry", "Direct-to-consumer e-commerce"],
    ["Platform", "WooCommerce + custom AI application"],
    ["Illustrative delivery", "10 weeks"],
  ],
  metrics: [
    {
      value: "30%",
      label: "AI resolution rate",
      detail: "840 of 2,800 total inquiries",
    },
    {
      value: "84 hrs",
      label: "Gross handling time avoided",
      detail: "Per modeled month",
    },
    {
      value: "95%",
      label: "Sample QA pass rate",
      detail: "190 of 200 reviewed answers",
    },
    {
      value: "25 sec",
      label: "Median first useful reply",
      detail: "For eligible requests",
    },
  ],
  sections: [
    {
      id: "overview",
      label: "Overview",
      title: "Project introduction & overview",
      summary:
        "Velora Commerce is a fictional lifestyle retailer with about 450 products and 2,800 monthly support conversations. The project explores connecting automated support to the systems that already power the store.",
      points: [
        [
          "Who it serves",
          "Shoppers need quick answers. Representatives need context at handoff. Managers review quality, and store administrators maintain policies and catalog information.",
        ],
        [
          "Project scope",
          "Storefront chat, verified order status, policy retrieval, helpdesk escalation and monitoring. Refunds and sensitive account changes stay under human control.",
        ],
      ],
    },
    {
      id: "challenge",
      label: "Challenge",
      title: "The challenge",
      summary:
        "Agents answered the same shipping, order and return questions repeatedly while switching between WooCommerce, policy documents and Freshdesk.",
      points: [
        [
          "Manual lookup",
          "Agents classified questions, located the right information and composed replies by hand. Peak queues delayed even routine answers.",
        ],
        [
          "Fragmented visibility",
          "Managers had limited insight into repetitive intents and escalations. Context could get lost when a case changed hands.",
        ],
        [
          "Risk of guesswork",
          "Unsupported answers about delivery, fees or refunds could introduce financial and customer trust issues.",
        ],
      ],
    },
    {
      id: "goals",
      label: "Success criteria",
      title: "Project goals & success criteria",
      summary:
        "The proposed pilot defines measurable targets for support coverage, speed and answer quality.",
      points: [
        [
          "≥25% of all conversations resolved",
          "Count only inquiries completed by approved AI workflows without a human representative.",
        ],
        [
          "≤30 seconds to a useful reply",
          "Measure the median first useful answer for eligible intents. Exclude automatic greetings.",
        ],
        [
          "≥90% quality pass rate",
          "Human reviewers score answers for accuracy, grounding, correct tool use and escalation.",
        ],
        [
          "Integration and oversight",
          "Verify order ownership, capture complete Freshdesk tickets and reserve sensitive actions for authorized people.",
        ],
      ],
    },
    {
      id: "strategy",
      label: "Strategy",
      title: "Our strategy & approach",
      summary:
        "Map support intents, set the automation boundary, then prioritize frequent low-risk cases for the MVP.",
      points: [
        [
          "Public information",
          "Ground policy and product questions in approved documentation through retrieval-augmented generation (RAG).",
        ],
        [
          "Account-specific information",
          "Verify the shopper and authorize the order before fetching narrowly scoped WooCommerce fields.",
        ],
        [
          "Exceptions",
          "Pass disputes, refund exceptions and unsupported answers to a person. Evaluate each path against representative questions.",
        ],
      ],
    },
    {
      id: "solution",
      label: "Solution",
      title: "The solution",
      summary:
        "The proposed assistant classifies storefront inquiries and routes them to approved knowledge, a verified order lookup or a human. An orchestration service enforces the rules behind the chat interface.",
      points: [
        [
          "Storefront assistant",
          "Shoppers ask in natural language and can verify policy replies against their sources.",
        ],
        [
          "Freshdesk handoff",
          "A structured ticket includes the issue category and concise context so the shopper can continue without repeating their conversation.",
        ],
        [
          "Operations console",
          "Managers can review resolution patterns, tool failures and the freshness of knowledge sources.",
        ],
      ],
    },
    {
      id: "features",
      label: "Features",
      title: "Key features & capabilities",
      summary: "Try three core support journeys using example data.",
      points: [
        [
          "Grounded answers and order tracking",
          "Retrieve relevant passages from approved policies and return only the order fields the verified shopper is allowed to access.",
        ],
        [
          "Automation and reporting",
          "Use n8n for approved synchronization and routing. Track latency, resolution, escalation and dependency failures.",
        ],
        [
          "Administration and guardrails",
          "Manage approved documents, versions and permissions. Minimize logged personal data and require human approval for sensitive actions.",
        ],
      ],
    },
    {
      id: "experience",
      label: "Experience",
      title: "User experience & design",
      summary:
        "Place support inside the shopping journey with quick actions for common requests and a natural-language input for everything else.",
      points: [
        [
          "Customer journey",
          "Open chat → choose a shortcut or ask a question → verify identity when required → get a useful answer or handoff reference.",
        ],
        [
          "Responsive and accessible",
          "Use readable type, large controls, clear message hierarchy and keyboard access. Include loading, error and empty states.",
        ],
        [
          "Design for trust",
          "Identify the assistant as AI-powered, show source context, and make human support easy to find.",
        ],
      ],
    },
    {
      id: "architecture",
      label: "Architecture",
      title: "Technology & system architecture",
      summary:
        "The proposed architecture separates approved knowledge retrieval from live business data and checks permissions before exposing operational information.",
      points: [
        [
          "Frontend and orchestration",
          "Next.js, React and TypeScript for chat and administration. Node.js and TypeScript for orchestration, service boundaries and application rules.",
        ],
        [
          "Knowledge and language",
          "PostgreSQL for records, pgvector for semantic search and the OpenAI API for understanding requests and generating grounded answers.",
        ],
        [
          "Integrations and infrastructure",
          "WooCommerce REST API for authorized product and order data, Freshdesk for tickets, n8n for synchronization, and Vercel and AWS as hosting options.",
        ],
        [
          "Reliability and privacy",
          "Keep credentials server-side, restrict access by role, minimize sensitive logs, and use timeouts and monitored fallbacks.",
        ],
      ],
    },
    {
      id: "implementation",
      label: "Delivery",
      title: "Development & implementation",
      summary:
        "The illustrative ten-week plan moves from discovery through an evaluated, limited rollout.",
      points: [
        [
          "Weeks 1–2 · Discovery and UX",
          "Map workflows, identify supported intents and design chat, verification and handoff states.",
        ],
        [
          "Weeks 3–5 · Core prototype",
          "Develop chat, orchestration, knowledge ingestion and initial grounded responses.",
        ],
        [
          "Weeks 6–7 · Integration",
          "Connect verified WooCommerce lookup, Freshdesk, synchronization and administration.",
        ],
        [
          "Weeks 8–10 · QA and rollout",
          "Test authorization, failure states, mobile UX and response quality. Set up monitoring, rollback, training and handover.",
        ],
      ],
    },
    {
      id: "engineering",
      label: "Engineering",
      title: "Engineering challenges & solutions",
      summary:
        "The design trades some automation coverage for better privacy, answer quality and accountability.",
      points: [
        [
          "Grounding and freshness",
          "Use versioned approved sources and freshness checks. Escalate when source evidence is missing or contradictory.",
        ],
        [
          "Authorization and fragmented data",
          "Enforce order ownership in backend services and normalize the responses from each integration behind a dedicated interface.",
        ],
        [
          "Latency and outages",
          "Handle predictable actions with application logic. Monitor slow dependencies and use clear fallbacks rather than guessing when an API fails.",
        ],
        [
          "Reliable handoff",
          "Define escalation conditions early and transfer the smallest useful summary to the representative.",
        ],
      ],
    },
    {
      id: "results",
      label: "Results",
      title: "Results, business impact & ROI",
      summary:
        "The hypothetical comparison uses two 30-day periods with 2,800 conversations each. The modeled pilot identifies 1,120 AI-eligible requests, resolves 840 and escalates the remaining 280.",
      points: [
        [
          "Handling time",
          "840 resolutions × 6 minutes = 84 gross hours avoided. Net savings would subtract supervision, review and maintenance.",
        ],
        [
          "Speed and QA",
          "Median first useful response for eligible intents changes from 2 hours 20 minutes to 25 seconds. The 95% QA figure covers a sample of 200 answers.",
        ],
        [
          "Illustrative operating value",
          "84 hours at $15 per hour represent $1,260 in capacity. After $360 in modeled recurring costs, the simplified value is $900 per month. This is not verified cash savings or full ROI.",
        ],
      ],
    },
    {
      id: "outcome",
      label: "Outcome",
      title: "Client feedback & final outcome",
      summary:
        "The demo shows how approved knowledge, secure order lookup and human escalation could work together in one support experience.",
      points: [
        [
          "Proposed handover",
          "Responsive chat, orchestration, knowledge retrieval, integrations, monitoring, permissions, evaluation records, deployment notes and training.",
        ],
        [
          "Client feedback",
          "No testimonial is available for this fictional project. A real case study can include a client-approved quotation.",
        ],
        [
          "Next phases",
          "Evaluate multilingual support, verified recommendations, return eligibility, conversation insights and consent-based shipping updates as separate releases.",
        ],
      ],
    },
  ],
} as const satisfies CaseStudy
