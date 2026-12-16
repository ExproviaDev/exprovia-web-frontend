import type { LocationFaq } from "@/types/api.types"

/**
 * Homepage FAQ, in the same question/answer shape as the API FAQs, and sent
 * to search engines as FAQPage data. The data answer matches the promises
 * on /company (dataProtections): change them together.
 */
export const faqs: readonly LocationFaq[] = [
  {
    question: "What services does Exprovia offer?",
    answer:
      "Exprovia offers AI agent development, business process automation, web development, mobile app development, ecommerce development, custom software and SaaS development, AI integration, and SEO and AI search optimization. Clients can engage us for a single service or a complete platform.",
  },
  {
    question: "How much does an AI project cost?",
    answer:
      "Most AI projects begin with a 10 day Discovery Sprint, priced from 1,500 USD. After the sprint you receive a fixed quote for the full build, based on its scope.",
  },
  {
    question: "How long does development take?",
    answer:
      "A working prototype is ready within 10 days of a Discovery Sprint. After that, you see a working demo at the end of every sprint until launch.",
  },
  {
    question: "Do you build apps for both iOS and Android?",
    answer:
      "Yes. We build for both platforms, usually from one shared codebase to reduce cost and time, and we manage submission to the Apple App Store and Google Play.",
  },
  {
    question: "Is our business data secure?",
    answer:
      "Yes. Data stays within your own cloud environment or private model setup, access is controlled by role, and every AI action is logged. We sign an NDA before any data is shared and follow GDPR requirements for UK and EU clients.",
  },
  {
    question: "Which AI models do you work with?",
    answer:
      "We select the model for each task, typically OpenAI GPT, Anthropic Claude or Google Gemini for reasoning and content, and open models such as Llama where privacy or cost is the priority.",
  },
  {
    question: "What is the difference between an AI chatbot and an AI agent?",
    answer:
      "An AI chatbot answers questions, while an AI agent can also take actions such as updating your CRM, booking meetings or sending follow ups, with a person approving anything important.",
  },
  {
    question: "Can you add AI to our existing website, app or store?",
    answer:
      "Yes. We integrate AI chat, smart search and automation into existing WordPress, WooCommerce, Shopify, custom web and mobile platforms without a full rebuild.",
  },
  {
    question: "Will AI replace our staff?",
    answer:
      "No. AI removes the repetitive part of their work, so your team spends more time on customers, sales and decisions that need human judgment.",
  },
  {
    question: "Do you provide support after launch?",
    answer:
      "Yes. Our managed support plans cover monitoring, updates, security patches, bug fixes and performance tuning for AI systems, websites and apps, with agreed response times.",
  },
  {
    question: "Do you work with international clients?",
    answer:
      "Yes. Most of our clients are based in the UK, USA, Germany, Australia and Canada. We align working hours with your time zone and assign a dedicated project manager to every engagement.",
  },
]
