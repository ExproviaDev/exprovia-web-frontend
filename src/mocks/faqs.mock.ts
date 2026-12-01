import type { LocationFaq } from "@/types/api.types"

/** Homepage FAQ, in the same question/answer shape as the API FAQs. */
export const faqs: readonly LocationFaq[] = [
  {
    question: "How much does an AI project cost?",
    answer:
      "It depends on scope. Most clients start with a Discovery Sprint from $1,500, then get a fixed quote for the build.",
  },
  {
    question: "How long until we have something working?",
    answer:
      "Most clients see a working prototype within 2–3 weeks, and a first production version within 6–10 weeks.",
  },
  {
    question: "Is our business data safe?",
    answer:
      "Yes. We use access controls, encrypted storage and AI providers that don’t train on your data, and we can deploy inside your own cloud.",
  },
  {
    question: "Which AI models do you use?",
    answer:
      "We choose per project — for example OpenAI, Claude or Gemini — based on quality, cost and privacy.",
  },
  {
    question: "Can you add AI to our existing website or store?",
    answer:
      "Yes. We work with WordPress, WooCommerce, Shopify and custom code.",
  },
  {
    question: "Do you support the system after launch?",
    answer: "Yes, through a monthly managed support plan.",
  },
]
