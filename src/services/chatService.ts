import { anchors, pages } from "@/config/routes"

export type Reply = {
  text: string
  link?: { label: string; href: string }
}

const topics = [
  {
    question: "What can Exprovia build?",
    pattern:
      /\b(?:exprovia|services?|build|software|website|platform|saas|web app|wordpress|woocommerce|shopify|develop)\b|ওয়েবসাইট|সফটওয়্যার|সার্ভিস/i,
    reply: {
      text: "We build custom software, AI agents, web apps and e-commerce systems. We can also connect your existing platforms so your team spends less time moving information by hand.",
      link: { label: "Explore our services", href: pages.services },
    },
  },
  {
    question: "Can you automate customer support?",
    pattern:
      /\b(?:ai|chatbots?|agents?|automat\w*|support|workflow|integrat\w*|crm|rag)\b|অটোমেশন|সাপোর্ট|চ্যাটবট/i,
    reply: {
      text: "Yes. An assistant can answer routine questions from approved documents, check verified order details and pass complex requests to your team. The Velora Commerce demo shows how those three journeys can work.",
      link: {
        label: "Try the Velora demo",
        href: pages.veloraCaseStudy + "#features",
      },
    },
  },
  {
    question: "How much does a project cost?",
    pattern:
      /\b(?:costs?|pricing|price|budget|quote|estimate|rate|fees?|much)\b|খরচ|বাজেট|দাম/i,
    reply: {
      text: "Pricing depends on the features, integrations and ongoing support you need. A consultation gives us enough context to recommend a scope and explain what would affect the estimate.",
      link: { label: "Discuss your budget", href: anchors.contact },
    },
  },
  {
    question: "How do I book a consultation?",
    pattern:
      /\b(?:book\w*|consult\w*|contact|meeting|call|human|email|team)\b|যোগাযোগ|বুক|কথা/i,
    reply: {
      text: "Start with the consultation section and share the outcome you want, the tools you use and your target timeline. If you have a technical brief, you can bring that along too.",
      link: { label: "Go to consultation", href: anchors.contact },
    },
  },
] as const

export const suggestedQuestions = topics.map(({ question }) => question)

const duration: Reply = {
  text: "The timeline depends on scope and integrations. The Discovery Sprint can help you define the smallest useful first release and plan what to build next.",
  link: { label: "See the Discovery Sprint", href: anchors.sprint },
}

const fallback: Reply = {
  text: "I can help with Exprovia’s services, automation, project costs and consultations. For a question specific to your project, the consultation section is the best place to start.",
  link: { label: "Discuss your project", href: anchors.contact },
}

export function getReply(question: string): Reply {
  const exact = topics.find(
    (topic) => topic.question.toLowerCase() === question.toLowerCase(),
  )
  if (exact) return exact.reply
  if (
    /\b(?:timeline|duration|how long|how soon|weeks?|discovery sprint)\b|সময়|সময়|কতদিন/i.test(
      question,
    )
  )
    return duration
  // Price and contact intent take priority over broad terms such as “AI”.
  const ordered = [topics[2], topics[3], topics[1], topics[0]]
  return (
    ordered.find(({ pattern }) => pattern.test(question))?.reply ?? fallback
  )
}

export const openChatEvent = "exprovia:open-assistant"
