import type { Insight, InsightCategory } from "@/types/api.types"

/** Filter labels on /insights, in display order. */
export const insightCategories: readonly {
  id: InsightCategory
  /** Filter label. */
  label: string
  /** Card tag. */
  tag: string
}[] = [
  { id: "guides", label: "Guides", tag: "Guide" },
  { id: "automation", label: "Automation", tag: "Automation" },
  { id: "ecommerce", label: "E-commerce", tag: "E-commerce" },
  { id: "ai-search", label: "AI search", tag: "AI search" },
  { id: "security", label: "Security", tag: "Security" },
  { id: "case-study", label: "Case studies", tag: "Case study" },
]

const team = {
  strategy: { name: "Exprovia Strategy Team", role: "AI consultants" },
  engineering: {
    name: "Exprovia Engineering",
    role: "AI & software engineers",
  },
  growth: { name: "Exprovia Growth Team", role: "Search & e-commerce" },
} as const

export const insights: readonly Insight[] = [
  {
    slug: "ai-chatbot-vs-ai-agent",
    title: "AI chatbot vs AI agent: which does your business need?",
    excerpt:
      "A plain-English guide to what each can do, what they cost and how to choose.",
    category: "guides",
    tone: "p",
    cover: {
      src: "/images/home/photo-1629904853893-c2c8981a1dc5.jpg",
      alt: "A team discussing an AI project around a laptop",
    },
    publishedAt: "2026-11-24",
    readMinutes: 6,
    author: team.strategy,
    published: true,
    featured: true,
    takeaways: [
      "A chatbot answers questions; an agent takes actions in your systems.",
      "Start with a chatbot when most requests are repeat questions.",
      "Choose an agent when the work needs several steps across tools.",
      "Both need clean source content and a clear hand-off to a person.",
    ],
    body: [
      {
        type: "paragraph",
        text: "“Chatbot” and “AI agent” are often used as if they mean the same thing. They don’t, and picking the wrong one is the most common reason AI projects cost more than they should. This guide explains the difference in plain terms and gives you a simple way to choose.",
      },
      { type: "heading", id: "the-short-answer", text: "The short answer" },
      {
        type: "paragraph",
        text: "An AI chatbot talks. It reads your website, help articles or product data and answers questions in natural language, around the clock. An AI agent works. It can also talk, but its real job is to complete tasks: look up an order, update a CRM record, book a meeting, draft and send an invoice.",
      },
      {
        type: "callout",
        title: "A quick test",
        text: "If the ideal outcome of a conversation is an answer, you need a chatbot. If the ideal outcome is that something changes in one of your systems, you need an agent.",
      },
      {
        type: "heading",
        id: "what-a-chatbot-does-well",
        text: "What a chatbot does well",
      },
      {
        type: "list",
        items: [
          "Answers repeat questions about pricing, opening hours, delivery and returns.",
          "Guides visitors to the right product, page or service.",
          "Captures leads and books calls when a visitor is ready.",
          "Hands complex conversations to your team with the full context.",
        ],
      },
      {
        type: "paragraph",
        text: "For most small and mid-sized businesses, a well-built chatbot removes a large share of routine support messages within the first month. It is quicker to launch, cheaper to run and easier to keep accurate.",
      },
      {
        type: "heading",
        id: "when-you-need-an-agent",
        text: "When you need an agent",
      },
      {
        type: "paragraph",
        text: "An agent earns its extra cost when the work involves several steps across different tools. Think of processing a refund, qualifying and routing a lead into your CRM, or reconciling supplier invoices against purchase orders. The agent follows rules you agree up front, and a person approves anything that matters.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "The task follows a repeatable process, even if it has exceptions.",
          "It touches two or more systems, such as email, CRM and accounting.",
          "Someone on your team spends hours a week doing it by hand.",
          "Mistakes are recoverable, or a person can approve before the final step.",
        ],
      },
      { type: "heading", id: "cost-and-timeline", text: "Cost and timeline" },
      {
        type: "paragraph",
        text: "A focused chatbot trained on your content is typically live in two to four weeks. An agent connected to your systems usually takes four to ten weeks, because most of the effort goes into integrations, permissions and testing on real work. Running costs for both depend mainly on conversation volume and the model you choose, and we tune them after launch.",
      },
      { type: "heading", id: "how-to-choose", text: "How to choose" },
      {
        type: "paragraph",
        text: "Start where the volume is. List the requests your team handles every week, mark which ones only need an answer and which need an action, and count them. Many businesses start with a chatbot, then add agent skills one workflow at a time once the first results are in.",
      },
      {
        type: "quote",
        text: "The best first AI project is the one you can measure in a month, not the most impressive demo.",
        cite: "Exprovia Strategy Team",
      },
    ],
    related: [
      "admin-tasks-to-automate",
      "keeping-your-data-safe-with-ai",
      "ai-shopping-assistant-woocommerce",
    ],
  },
  {
    slug: "ai-shopping-assistant-woocommerce",
    title: "How to add an AI shopping assistant to WooCommerce",
    excerpt:
      "Step by step, from product data to a live assistant that boosts order value.",
    category: "ecommerce",
    tone: "s",
    cover: {
      src: "/images/home/photo-1531545514256-b1400bc00f31.jpg",
      alt: "Colleagues planning an online store launch",
    },
    publishedAt: "2026-11-17",
    readMinutes: 8,
    author: team.growth,
    published: true,
    takeaways: [
      "Your product data is the assistant’s knowledge: clean it first.",
      "Connect live stock, prices and order status through the WooCommerce API.",
      "Recommend from real catalogue data so the assistant never invents products.",
      "Measure conversion and order value against a baseline, not a feeling.",
    ],
    body: [
      {
        type: "paragraph",
        text: "An AI shopping assistant works like a knowledgeable shop assistant on every page of your store. It helps visitors find the right product, answers questions about sizing, stock and delivery, and suggests sensible add-ons. Here is how we add one to a WooCommerce store without rebuilding it.",
      },
      {
        type: "heading",
        id: "prepare-product-data",
        text: "1. Prepare your product data",
      },
      {
        type: "paragraph",
        text: "The assistant can only be as good as your catalogue. Before any AI work, make sure every product has a clear title, a useful description, accurate attributes such as size, colour and material, and correct categories. Missing attributes are the most common reason assistants give vague answers.",
      },
      {
        type: "heading",
        id: "connect-the-store",
        text: "2. Connect the store securely",
      },
      {
        type: "paragraph",
        text: "We connect to WooCommerce through its REST API with read-only keys for products, and a separate, limited key for order lookups. Prices, stock and order status are fetched live, so the assistant never quotes yesterday’s price or promises an item that has sold out.",
      },
      {
        type: "heading",
        id: "design-the-conversations",
        text: "3. Design the key conversations",
      },
      {
        type: "list",
        items: [
          "Product discovery: “I need a waterproof jacket for hiking under £150.”",
          "Comparison: “What’s the difference between these two models?”",
          "Order help: “Where is my order?” with a secure email or order-number check.",
          "Policies: delivery times, returns and warranty, from your own pages.",
        ],
      },
      {
        type: "callout",
        title: "Keep recommendations grounded",
        text: "The assistant should only recommend products that exist in your catalogue and are in stock. We enforce this in code, not just in the prompt.",
      },
      {
        type: "heading",
        id: "launch-and-measure",
        text: "4. Launch, then measure",
      },
      {
        type: "paragraph",
        text: "Launch to a share of visitors first and compare them with those who don’t see the assistant. Track conversion rate, average order value, support messages and the questions the assistant could not answer. Those unanswered questions are your to-do list for better product content.",
      },
      {
        type: "heading",
        id: "what-it-costs",
        text: "What it costs to run",
      },
      {
        type: "paragraph",
        text: "Running costs scale with the number of conversations. For most stores they are a small fraction of the extra revenue from higher order values, and we tune prompts and caching after launch to keep them low.",
      },
    ],
    related: [
      "getting-cited-in-ai-answers",
      "ai-chatbot-vs-ai-agent",
      "keeping-your-data-safe-with-ai",
    ],
  },
  {
    slug: "getting-cited-in-ai-answers",
    title: "Getting your business cited in Google’s AI answers",
    excerpt:
      "What actually helps your site appear in AI Overviews, ChatGPT and Perplexity.",
    category: "ai-search",
    tone: "t",
    cover: {
      src: "/images/home/photo-1549692520-acc6669e2f0c.jpg",
      alt: "A laptop showing search results on a desk",
    },
    publishedAt: "2026-11-10",
    readMinutes: 5,
    author: team.growth,
    published: true,
    takeaways: [
      "AI answers cite pages that answer one question clearly and early.",
      "Structured data and a fast, crawlable site are the foundation.",
      "Mentions on trusted third-party sites matter as much as your own pages.",
      "Track citations directly; classic rankings tell only part of the story.",
    ],
    body: [
      {
        type: "paragraph",
        text: "More people now get answers from AI Overviews, ChatGPT and Perplexity before they ever click a link. When those tools cite your site, you gain trust and qualified visits. When they cite a competitor, you lose both. Here is what helps.",
      },
      {
        type: "heading",
        id: "answer-questions-directly",
        text: "Answer real questions directly",
      },
      {
        type: "paragraph",
        text: "AI systems look for passages that answer a specific question clearly. Put the answer in the first two sentences under a heading that matches the question, then add the detail. Pages that bury the answer under long introductions are rarely quoted.",
      },
      {
        type: "heading",
        id: "make-your-site-easy-to-read",
        text: "Make your site easy to read for machines",
      },
      {
        type: "list",
        items: [
          "Fast pages that render their main content without waiting for scripts.",
          "Structured data for your organisation, services, products, FAQs and articles.",
          "Clear headings, short paragraphs and descriptive link text.",
          "An up-to-date sitemap, and no accidental blocks in robots.txt.",
        ],
      },
      {
        type: "heading",
        id: "build-trust-signals",
        text: "Build trust signals beyond your site",
      },
      {
        type: "paragraph",
        text: "AI answers favour businesses that other trusted sources mention. Reviews, industry directories, partner pages and press coverage all count. Keep your name, address, services and contact details identical everywhere they appear.",
      },
      {
        type: "callout",
        title: "Write for people first",
        text: "Content written only to be quoted by AI tends to read badly and convert worse. Clear, specific, expert writing serves both readers and machines.",
      },
      {
        type: "heading",
        id: "measure-what-matters",
        text: "Measure what matters",
      },
      {
        type: "paragraph",
        text: "Check the questions your customers ask in each AI tool every month and record who is cited. Pair that with referral traffic from AI tools in your analytics. It is a new channel, so a simple, consistent tracking routine beats a complex dashboard.",
      },
    ],
    related: [
      "ai-shopping-assistant-woocommerce",
      "ai-chatbot-vs-ai-agent",
      "admin-tasks-to-automate",
    ],
  },
  {
    slug: "admin-tasks-to-automate",
    title: "5 admin tasks every small business can automate this month",
    excerpt: "Quick wins with invoices, scheduling, follow-ups and reporting.",
    category: "automation",
    tone: "p",
    cover: {
      src: "/images/home/photo-1551434678-e076c223a692.jpg",
      alt: "A small team working together at a shared desk",
    },
    publishedAt: "2026-11-03",
    readMinutes: 7,
    author: team.engineering,
    published: true,
    takeaways: [
      "Pick tasks that are frequent, rule-based and annoying.",
      "Most quick wins use tools you already pay for.",
      "Keep a person approving anything that sends money or messages.",
      "Measure hours saved for a month before automating the next task.",
    ],
    body: [
      {
        type: "paragraph",
        text: "You don’t need a big transformation programme to save time with automation. These five tasks are common in almost every small business, and each can usually be automated in days, not months, using the tools you already have.",
      },
      {
        type: "heading",
        id: "invoice-processing",
        text: "1. Invoice processing",
      },
      {
        type: "paragraph",
        text: "AI can read supplier invoices from your inbox, extract the supplier, amounts, dates and line items, and create a draft bill in your accounting software. Your team reviews and approves instead of typing everything in.",
      },
      {
        type: "heading",
        id: "appointment-scheduling",
        text: "2. Appointment scheduling",
      },
      {
        type: "paragraph",
        text: "Replace the back-and-forth of finding a time with a booking flow connected to your calendar, plus automatic confirmations and reminders. Fewer no-shows is often the biggest win.",
      },
      {
        type: "heading",
        id: "lead-follow-ups",
        text: "3. Lead follow-ups",
      },
      {
        type: "paragraph",
        text: "When a form is submitted, an automation can add the lead to your CRM, score it, send a personal first reply within minutes and remind your team if nobody has followed up after a day.",
      },
      {
        type: "heading",
        id: "weekly-reporting",
        text: "4. Weekly reporting",
      },
      {
        type: "paragraph",
        text: "Pull numbers from your shop, ads, CRM and accounts into one short summary every Monday morning, with a plain-language note on what changed. No more copying figures into spreadsheets.",
      },
      {
        type: "heading",
        id: "customer-updates",
        text: "5. Customer status updates",
      },
      {
        type: "paragraph",
        text: "Order shipped, job booked, document received: status messages triggered by events in your systems stop customers chasing you, and stop your team answering “any update?” emails.",
      },
      {
        type: "callout",
        title: "Where to start",
        text: "Write down every task that someone does more than three times a week following the same steps. Start with the one that costs the most hours and has the least risk if something goes wrong.",
      },
    ],
    related: [
      "ai-chatbot-vs-ai-agent",
      "workwise-hr-platform",
      "keeping-your-data-safe-with-ai",
    ],
  },
  {
    slug: "keeping-your-data-safe-with-ai",
    title: "Keeping your data safe when you use AI",
    excerpt:
      "Access controls, private models and the questions to ask any AI vendor.",
    category: "security",
    tone: "s",
    cover: {
      src: "/images/home/photo-1521737852567-6949f3f9f2b5.jpg",
      alt: "Team members reviewing work together in an office",
    },
    publishedAt: "2026-10-27",
    readMinutes: 6,
    author: team.engineering,
    published: true,
    takeaways: [
      "Give AI systems the least access they need, and log what they do.",
      "Use business AI plans that do not train on your data.",
      "Keep personal data out of prompts unless it is truly needed.",
      "Ask every vendor where data is stored and how long it is kept.",
    ],
    body: [
      {
        type: "paragraph",
        text: "AI can make your team faster, but it also creates new ways for data to leak if it is set up carelessly. The good news: the safeguards are well understood. Here are the ones we apply on every project.",
      },
      {
        type: "heading",
        id: "least-access",
        text: "Give AI the least access it needs",
      },
      {
        type: "paragraph",
        text: "An assistant that answers policy questions does not need access to payroll. Each AI feature should have its own credentials, limited to the data and actions it needs, and every action should be logged so you can review it later.",
      },
      {
        type: "heading",
        id: "choose-the-right-model",
        text: "Choose the right model setup",
      },
      {
        type: "list",
        items: [
          "Business or API plans from major providers that do not train on your data.",
          "Data processing agreements and regional hosting where regulations require it.",
          "Private or self-hosted models for the most sensitive workloads.",
        ],
      },
      {
        type: "heading",
        id: "protect-personal-data",
        text: "Protect personal data",
      },
      {
        type: "paragraph",
        text: "Remove or mask personal details before they reach a model whenever the task allows it. Set retention limits on conversation logs, and make sure customers can still exercise their rights to access and deletion.",
      },
      {
        type: "callout",
        title: "Keep a person in the loop",
        text: "For anything that sends money, changes records or contacts customers, let the AI prepare the work and a person approve it. It is the simplest and strongest safeguard.",
      },
      {
        type: "heading",
        id: "questions-for-vendors",
        text: "Questions to ask any AI vendor",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Where is our data stored and processed?",
          "Is our data used to train your models?",
          "How long are prompts and outputs kept, and can we delete them?",
          "Who on your side can access our data, and is that access logged?",
          "What happens to our data if we stop using your service?",
        ],
      },
    ],
    related: [
      "ai-chatbot-vs-ai-agent",
      "admin-tasks-to-automate",
      "workwise-hr-platform",
    ],
  },
  {
    slug: "workwise-hr-platform",
    title: "From spreadsheets to an AI-ready HR platform",
    excerpt: "Inside the Workwise build: architecture, timeline and results.",
    category: "case-study",
    tone: "t",
    cover: {
      src: "/images/home/photo-1629904869392-ae2a682d4d01.jpg",
      alt: "Developers reviewing a dashboard together",
    },
    publishedAt: "2026-10-20",
    readMinutes: 9,
    author: team.engineering,
    published: true,
    takeaways: [
      "Five spreadsheets became one platform for HR, managers and staff.",
      "Payroll prep dropped from three days to four hours.",
      "Manual data entry fell by 80%, with every approval tracked.",
      "An AI assistant answers policy questions in plain language.",
    ],
    body: [
      {
        type: "paragraph",
        text: "Workwise is an HR and workforce platform we designed and built in 10 weeks. Here is how the project moved from scattered spreadsheets to a single system that is ready for AI.",
      },
      { type: "heading", id: "the-challenge", text: "The challenge" },
      {
        type: "paragraph",
        text: "Attendance, leave and payroll lived in five separate spreadsheets. Every leave request and overtime claim went through email, and payroll took three full days of checking each month. Nobody had a single, trusted view of the numbers.",
      },
      { type: "heading", id: "the-architecture", text: "The architecture" },
      {
        type: "paragraph",
        text: "We built a Next.js web app for HR, managers and staff on top of a NestJS API and a PostgreSQL database. Approval flows, attendance records and payroll inputs share one data model, which made the AI features straightforward to add later.",
      },
      {
        type: "list",
        items: [
          "Role-based access for HR, managers and employees.",
          "Automated approval flows for leave, overtime and expenses.",
          "Live attendance tracking with exceptions flagged for review.",
          "An AI assistant grounded in company policy documents.",
        ],
      },
      { type: "heading", id: "the-timeline", text: "The timeline" },
      {
        type: "list",
        ordered: true,
        items: [
          "Weeks 1–2: discovery, baseline measurements and data model.",
          "Weeks 3–6: core platform, approvals and attendance.",
          "Weeks 7–8: payroll exports and data migration from spreadsheets.",
          "Weeks 9–10: AI policy assistant, pilot with real users and rollout.",
        ],
      },
      { type: "heading", id: "the-results", text: "The results" },
      {
        type: "paragraph",
        text: "Payroll preparation dropped from three days to four hours. Manual data entry fell by 80%, and every approval is now tracked with a clear audit trail. Staff get instant answers to policy questions instead of waiting for HR to reply.",
      },
      {
        type: "callout",
        title: "Why “AI-ready” matters",
        text: "The AI assistant took days, not weeks, because the data was already clean and in one place. Getting the foundations right is what makes AI affordable.",
      },
    ],
    related: [
      "admin-tasks-to-automate",
      "keeping-your-data-safe-with-ai",
      "ai-chatbot-vs-ai-agent",
    ],
  },
]

export const insightTag = (category: InsightCategory) =>
  insightCategories.find(({ id }) => id === category)?.tag ?? category
