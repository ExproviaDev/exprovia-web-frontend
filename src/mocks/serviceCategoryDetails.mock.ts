import type { ServiceCategoryDetails } from "@/schemas/serviceCategory.schema"

/**
 * Overview text for category pages, by category slug, until the API sends
 * `details` (GET /service-categories/{slug}). When the API sends it, the
 * API wins; a category with neither shows no Overview.
 */
const agents: ServiceCategoryDetails = {
  title: "AI agents and automation",
  accent: "for real work",
  intro: [
    "We build AI agents that take on the repetitive work between your customers, your team and your tools, and hand over to a person when judgement matters.",
    "Each agent answers from your own approved content, follows the rules you set and works inside the systems you already use, so nothing changes for your customers except faster answers.",
    "We start with one process, measure it, and widen the agent's work only when it has earned it.",
  ],
  fit: [
    "Your team answers the same questions every day",
    "Leads wait hours for a first reply",
    "Work moves between tools by copy and paste",
    "You want automation you can check and control",
  ],
  benefits: [
    {
      title: "Faster responses",
      text: "Customers get an accurate answer in seconds, day or night, on your website, WhatsApp or the phone.",
    },
    {
      title: "More qualified leads",
      text: "Agents ask the right questions, score each lead and book the call, so sales only talks to real buyers.",
    },
    {
      title: "Less manual work",
      text: "Multi-step workflows update your CRM, send follow-ups and file requests without anyone copying data.",
    },
    {
      title: "People where it matters",
      text: "Hard or sensitive cases go to your team with the full conversation, so nobody starts from zero.",
    },
  ],
  approach: [
    {
      title: "Map the process",
      text: "We sit with your team, map one process end to end and agree what the agent may and may not do.",
    },
    {
      title: "Build a working prototype",
      text: "In about ten days you can try an agent that works on your own content and tools.",
    },
    {
      title: "Test with real cases",
      text: "We run it against real conversations, tune the answers and set the handover rules.",
    },
    {
      title: "Launch and improve",
      text: "We launch, watch the numbers each week and widen what the agent handles as it proves itself.",
    },
  ],
}

export const serviceCategoryDetails: Readonly<
  Record<string, ServiceCategoryDetails>
> = {
  // live slug
  "ai-agents-automation": agents,
  // mock catalog id
  "ai-agents": agents,
}
