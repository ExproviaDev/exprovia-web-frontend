import { anchors } from "@/config/routes"
import type {
  ProjectInput,
  ProjectPageInput,
  WorkCategory,
} from "@/schemas/projectPage.schema"

/** Work categories (the filters on /work), in display order. */
export const workCategories = [
  { slug: "ai-agents-assistants", name: "AI agents & assistants" },
  { slug: "web-platforms", name: "Web platforms" },
  { slug: "automation-documents", name: "Automation & documents" },
  { slug: "e-commerce", name: "E-commerce" },
  { slug: "mobile-apps", name: "Mobile apps" },
] as const satisfies readonly WorkCategory[]

type CategorySlug = (typeof workCategories)[number]["slug"]

const categories = (...slugs: CategorySlug[]) =>
  workCategories.filter(({ slug }) => slugs.includes(slug))

/** Card fields for each project, in display order. */
const cards: readonly ProjectInput[] = [
  {
    id: "workwise",
    client: "Workwise",
    sector: "HR platform · SaaS",
    tone: "p",
    categories: categories(
      "web-platforms",
      "automation-documents",
      "ai-agents-assistants",
    ),
    tags: [],
    headline: "Cut payroll prep from 3 days to 4 hours",
    summary:
      "A web platform for attendance, leave and payroll with automated approvals and an AI policy assistant.",
    visual: { kind: "mockup", mockup: "workwise" },
    overlay: {
      title: "Payroll approved",
      text: "248 employees · ready in 4 hours",
    },
    results: [
      { value: "80%", label: "less manual data entry" },
      { value: "4 hrs", label: "payroll prep, down from 3 days" },
      { value: "100%", label: "approvals tracked" },
    ],
    stack: ["Next.js", "NestJS", "PostgreSQL", "AI assistant"],
    featured: true,
    story: { label: "Read the Workwise story", href: anchors.spotlight },
  },
  {
    id: "fixflow",
    client: "FixFlow",
    sector: "Field service · Mobile app",
    tone: "s",
    categories: categories("mobile-apps", "ai-agents-assistants"),
    tags: [],
    headline: "Technicians now handle 30% more jobs a day",
    summary:
      "Scheduling, routing and on-site invoicing in one app, with AI that plans the day’s route.",
    visual: { kind: "mockup", mockup: "fixflow" },
    overlay: {
      title: "Route optimised",
      text: "6 jobs planned · 42 minutes of driving saved",
    },
    results: [
      { value: "+30%", label: "jobs completed per technician" },
      { value: "42 min", label: "driving saved per day" },
    ],
    stack: ["React Native", "Node.js", "PostgreSQL", "Route AI"],
    featured: true,
  },
  {
    id: "examly",
    client: "Examly",
    sector: "Education · Exam platform",
    tone: "t",
    categories: categories("web-platforms"),
    tags: [],
    headline: "12,000 students sat live exams without a hitch",
    summary:
      "A secure online exam platform with live timers, auto-marking and results analytics.",
    visual: { kind: "mockup", mockup: "examly" },
    overlay: {
      title: "Exam auto-marked",
      text: "1,240 results published instantly",
    },
    results: [
      { value: "12,000", label: "students in live exams" },
      { value: "Instant", label: "auto-marked results" },
    ],
    stack: ["Next.js", "NestJS", "PostgreSQL", "Docker"],
    featured: true,
  },
  {
    id: "lumora",
    client: "Lumora",
    sector: "E-commerce · AI assistant",
    tone: "p",
    categories: categories("ai-agents-assistants", "e-commerce"),
    tags: [],
    headline: "Average order value up 22% in three months",
    summary:
      "An AI shopping assistant for a WooCommerce fashion store that recommends products and answers order questions.",
    visual: {
      kind: "image",
      src: "/images/home/photo-1603201667230-bd139210db18.jpg",
      alt: "Team working on an online store",
    },
    overlay: {
      title: "Shopping assistant",
      text: "“Here are 3 jackets in your size under $120.”",
    },
    results: [
      { value: "+22%", label: "average order value" },
      { value: "3 months", label: "from launch to result" },
    ],
    stack: ["WooCommerce", "WordPress", "OpenAI", "n8n"],
    featured: true,
  },
  {
    id: "northwind",
    client: "Northwind",
    sector: "Finance · Document AI",
    tone: "s",
    categories: categories("automation-documents", "ai-agents-assistants"),
    tags: [],
    headline: "2,000 invoices a month processed automatically",
    summary:
      "Document AI that reads supplier invoices, checks them against orders and posts them to accounting.",
    visual: { kind: "video" },
    overlay: {
      title: "Invoice processed",
      text: "Vendor, amount and due date extracted · sent for approval",
    },
    results: [
      { value: "2,000", label: "invoices a month, hands-free" },
      { value: "3-way", label: "match against orders" },
    ],
    stack: ["Python", "Document AI", "n8n", "PostgreSQL"],
    featured: true,
  },
  {
    id: "bluepeak",
    client: "Bluepeak Realty",
    sector: "Real estate · Voice agent",
    tone: "t",
    categories: categories("ai-agents-assistants"),
    tags: [],
    headline: "Every after-hours call answered and booked",
    summary:
      "An AI voice agent that answers property inquiries, qualifies buyers and books viewings 24/7.",
    visual: {
      kind: "image",
      src: "/images/home/photo-1556761175-b413da4baf72.jpg",
      alt: "Three colleagues in a meeting room",
    },
    overlay: {
      title: "Voice agent · call answered",
      text: "Viewing booked for Saturday, 11:00",
    },
    results: [
      { value: "24/7", label: "inquiries answered" },
      { value: "0", label: "missed after-hours calls" },
    ],
    stack: ["Voice AI", "HubSpot", "Google Calendar", "Make"],
    featured: true,
  },
]

type PageFields = Omit<ProjectPageInput, keyof ProjectInput>

/** Delivery steps most projects follow; a page may replace them. */
const delivery = (build: string, launch: string) => ({
  steps: [
    {
      title: "Discovery",
      description:
        "Workshops with the people who do the work, a baseline of time and cost, and one agreed definition of success.",
      duration: "Week 1",
    },
    {
      title: "Design & prototype",
      description:
        "Flows and screens tested with real users, plus a working prototype on real data before the full build.",
      duration: "Weeks 2–3",
    },
    {
      title: "Build & integrate",
      description: build,
      duration: "Weeks 3–8",
    },
    {
      title: "Launch & improve",
      description: launch,
      duration: "Ongoing",
    },
  ],
})

/** Page sections for each project, by card id. */
const pages: Record<string, PageFields> = {
  workwise: {
    facts: [
      { label: "Client", value: "Workwise" },
      { label: "Industry", value: "HR software" },
      { label: "Timeline", value: "10 weeks" },
      { label: "Team", value: "5 specialists" },
      { label: "Platform", value: "Web app" },
    ],
    services: [
      "Product design",
      "Web platform",
      "Workflow automation",
      "AI assistant",
    ],
    overview: {
      challenge:
        "Attendance, leave and payroll lived in spreadsheets and email. Every month the HR team spent three days collecting timesheets, chasing approvals and fixing formula errors before payroll could run.",
      solution:
        "One web platform for attendance, leave and payroll. Approvals route automatically to the right manager, payroll is calculated from live data, and an AI assistant answers policy questions from the handbook.",
      outcome:
        "Payroll preparation dropped from three days to four hours, manual data entry fell by 80%, and every approval now has an audit trail.",
    },
    highlights: {
      items: [
        {
          icon: "calendar",
          title: "Attendance & leave",
          description:
            "Clock-ins, leave requests and balances in one place, with team calendars for managers.",
        },
        {
          icon: "refresh",
          title: "Automated approvals",
          description:
            "Requests route to the right approver with reminders, escalation and a full history.",
        },
        {
          icon: "chart",
          title: "Payroll in hours",
          description:
            "Payroll runs from live attendance data and exports straight to the accounting system.",
        },
        {
          icon: "chat",
          title: "AI policy assistant",
          description:
            "Employees ask about leave, benefits and rules and get answers sourced from the handbook.",
        },
      ],
    },
    process: delivery(
      "Attendance, approvals and payroll built in weekly increments, connected to the accounting system and tested with two pilot teams.",
      "Rolled out company-wide with training, then monthly improvements based on usage and HR feedback.",
    ),
    resultsNote:
      "Measured against the first month’s baseline, three months after launch.",
    techStack: [
      { group: "Frontend", items: ["Next.js", "TypeScript", "Tailwind CSS"] },
      { group: "Backend", items: ["NestJS", "PostgreSQL", "Redis"] },
      { group: "AI", items: ["OpenAI", "Retrieval over the HR handbook"] },
      { group: "Infrastructure", items: ["Docker", "AWS", "GitHub Actions"] },
    ],
    testimonial: {
      quote:
        "Payroll used to take over our first week of every month. Now it is done before lunch on day one, and nobody misses the spreadsheets.",
      name: "Sarah Mitchell",
      role: "Head of People, Workwise",
    },
    related: ["examly", "northwind"],
  },
  fixflow: {
    facts: [
      { label: "Client", value: "FixFlow" },
      { label: "Industry", value: "Field services" },
      { label: "Timeline", value: "12 weeks" },
      { label: "Team", value: "6 specialists" },
      { label: "Platform", value: "iOS & Android" },
    ],
    services: [
      "Mobile app",
      "Route optimisation",
      "Invoicing",
      "Admin dashboard",
    ],
    overview: {
      challenge:
        "Technicians planned their days on paper and phoned the office between jobs. Routes were inefficient, invoices were written up at night and the office never knew where anyone was.",
      solution:
        "A mobile app for scheduling, routing and on-site invoicing, with AI that plans the day’s route around job length, traffic and priority. Dispatchers get a live map of every team.",
      outcome:
        "Each technician now completes 30% more jobs a day and saves 42 minutes of driving, and invoices are sent before leaving the customer’s door.",
    },
    highlights: {
      items: [
        {
          icon: "connect",
          title: "AI route planning",
          description:
            "The day’s jobs are ordered automatically to cut driving time and hit appointment windows.",
        },
        {
          icon: "form",
          title: "On-site invoicing",
          description:
            "Quotes, signatures, photos and payment collected in the app at the end of each job.",
        },
        {
          icon: "users",
          title: "Live dispatch",
          description:
            "Dispatchers see every technician on a map and can reassign jobs in one tap.",
        },
        {
          icon: "shield",
          title: "Works offline",
          description:
            "Job details and forms keep working without signal and sync when the phone reconnects.",
        },
      ],
    },
    process: delivery(
      "Scheduling, routing and invoicing built in two-week releases, tested in the field with a pilot crew of eight technicians.",
      "Released to all crews on iOS and Android, with route tuning from real trip data each month.",
    ),
    techStack: [
      {
        group: "Mobile",
        items: ["React Native", "TypeScript", "Offline sync"],
      },
      { group: "Backend", items: ["Node.js", "PostgreSQL", "PostGIS"] },
      {
        group: "AI",
        items: ["Route optimisation model", "Google Maps Platform"],
      },
      { group: "Infrastructure", items: ["Docker", "Google Cloud"] },
    ],
    testimonial: {
      quote:
        "Our technicians fit in two extra jobs most days, and the office finally knows where everyone is without picking up the phone.",
      name: "Daniel Okafor",
      role: "Operations Director, FixFlow",
    },
    related: ["bluepeak", "workwise"],
  },
  examly: {
    facts: [
      { label: "Client", value: "Examly" },
      { label: "Industry", value: "Education" },
      { label: "Timeline", value: "9 weeks" },
      { label: "Team", value: "4 specialists" },
      { label: "Scale", value: "12,000 students" },
    ],
    services: ["Web platform", "Exam engine", "Results analytics"],
    overview: {
      challenge:
        "Exams ran on a patched-together form tool that slowed down under load. Results took a week to mark by hand, and students lost answers when connections dropped.",
      solution:
        "A secure exam platform with live timers, autosave, question banks and automatic marking, built to stay fast when thousands of students start at the same minute.",
      outcome:
        "12,000 students sat live exams without an outage, and results are published the moment an exam closes.",
    },
    highlights: {
      items: [
        {
          icon: "lock",
          title: "Secure exam mode",
          description:
            "Timed sessions, randomised questions and activity logs that discourage cheating.",
        },
        {
          icon: "refresh",
          title: "Autosave everywhere",
          description:
            "Every answer saves as it is typed, so a dropped connection never costs a student their work.",
        },
        {
          icon: "spark",
          title: "Instant marking",
          description:
            "Objective questions are marked automatically and results published when the exam closes.",
        },
        {
          icon: "chart",
          title: "Results analytics",
          description:
            "Teachers see question difficulty, cohort trends and students who need support.",
        },
      ],
    },
    process: delivery(
      "Exam engine, question banks and marking built and load-tested to 15,000 simultaneous students before the first live session.",
      "Launched for the spring exam season, with reporting improvements after each sitting.",
    ),
    techStack: [
      { group: "Frontend", items: ["Next.js", "TypeScript"] },
      { group: "Backend", items: ["NestJS", "PostgreSQL", "Redis queues"] },
      {
        group: "Infrastructure",
        items: ["Docker", "Load balancing", "k6 load tests"],
      },
    ],
    testimonial: {
      quote:
        "Exam day used to be the most stressful day of our year. This season it was the quietest, and results were out the same afternoon.",
      name: "Priya Raman",
      role: "Academic Director, Examly",
    },
    related: ["workwise", "lumora"],
  },
  lumora: {
    facts: [
      { label: "Client", value: "Lumora" },
      { label: "Industry", value: "Fashion e-commerce" },
      { label: "Timeline", value: "6 weeks" },
      { label: "Team", value: "3 specialists" },
      { label: "Platform", value: "WooCommerce" },
    ],
    services: ["AI shopping assistant", "Product search", "Order support"],
    overview: {
      challenge:
        "Shoppers left when they could not find the right size or style, and the support inbox filled with the same order-status questions every day.",
      solution:
        "An AI shopping assistant on every page that recommends products by size, budget and style, and answers order questions from live WooCommerce data.",
      outcome:
        "Average order value rose 22% within three months, and routine order questions no longer reach the support team.",
    },
    highlights: {
      items: [
        {
          icon: "cart",
          title: "Personal recommendations",
          description:
            "Suggests products by size, budget and style, with links straight to the cart.",
        },
        {
          icon: "search",
          title: "Smart search",
          description:
            "Understands plain-language requests like “warm jacket under $120”.",
        },
        {
          icon: "mail",
          title: "Order answers",
          description:
            "Checks verified order status and delivery dates without involving the team.",
        },
      ],
    },
    process: delivery(
      "Assistant connected to the WooCommerce catalogue and orders, with guardrails and handoff to a person for anything sensitive.",
      "Launched on all product pages, with weekly reviews of conversations to improve answers.",
    ),
    techStack: [
      { group: "Store", items: ["WooCommerce", "WordPress"] },
      { group: "AI", items: ["OpenAI", "Product embeddings"] },
      { group: "Automation", items: ["n8n", "Helpdesk integration"] },
    ],
    related: ["bluepeak", "northwind"],
  },
  northwind: {
    facts: [
      { label: "Client", value: "Northwind" },
      { label: "Industry", value: "Finance operations" },
      { label: "Timeline", value: "8 weeks" },
      { label: "Team", value: "4 specialists" },
      { label: "Volume", value: "2,000 invoices / month" },
    ],
    services: ["Document AI", "Workflow automation", "Accounting integration"],
    overview: {
      challenge:
        "The finance team keyed in about 2,000 supplier invoices a month by hand, then matched each one against purchase orders and delivery notes.",
      solution:
        "Document AI that reads invoices from the inbox, matches them three ways against orders and receipts, and posts them to accounting. Only exceptions reach a person.",
      outcome:
        "Invoices now flow through without retyping, and the team reviews exceptions instead of data.",
    },
    highlights: {
      items: [
        {
          icon: "mail",
          title: "Inbox to ledger",
          description:
            "Invoices are picked up from email and supplier portals as soon as they arrive.",
        },
        {
          icon: "eye",
          title: "Accurate extraction",
          description:
            "Vendor, amounts, tax and due dates read from any layout, with confidence scores.",
        },
        {
          icon: "shield",
          title: "Three-way matching",
          description:
            "Each invoice is checked against its order and receipt before anything is posted.",
        },
        {
          icon: "handoff",
          title: "Exception review",
          description:
            "Mismatches go to a reviewer with the reason highlighted and one-click approval.",
        },
      ],
    },
    process: delivery(
      "Extraction, matching rules and the accounting integration built and tested on six months of past invoices.",
      "Switched on supplier by supplier, with accuracy monitored and rules tuned every week.",
    ),
    techStack: [
      { group: "AI", items: ["Document AI", "Python"] },
      { group: "Automation", items: ["n8n", "Email ingestion"] },
      { group: "Data", items: ["PostgreSQL", "Accounting API"] },
    ],
    related: ["workwise", "lumora"],
  },
  bluepeak: {
    facts: [
      { label: "Client", value: "Bluepeak Realty" },
      { label: "Industry", value: "Real estate" },
      { label: "Timeline", value: "5 weeks" },
      { label: "Team", value: "3 specialists" },
      { label: "Channel", value: "Phone, 24/7" },
    ],
    services: ["AI voice agent", "CRM integration", "Calendar booking"],
    overview: {
      challenge:
        "Most buyer calls came in the evening and at weekends, when no agent was free. Missed calls went to competitors before anyone could ring back.",
      solution:
        "An AI voice agent that answers every property call, qualifies the buyer, books a viewing into the right agent’s calendar and logs everything in HubSpot.",
      outcome:
        "No after-hours call goes unanswered, and agents start each morning with qualified viewings already booked.",
    },
    highlights: {
      items: [
        {
          icon: "chat",
          title: "Natural phone calls",
          description:
            "Answers questions about listings, prices and availability in a natural voice.",
        },
        {
          icon: "target",
          title: "Buyer qualification",
          description:
            "Asks about budget, timing and financing before offering a viewing.",
        },
        {
          icon: "calendar",
          title: "Instant booking",
          description:
            "Books viewings straight into the right agent’s Google Calendar and confirms by text.",
        },
      ],
    },
    process: delivery(
      "Voice agent, qualification script and HubSpot and calendar integrations built and tested on recorded calls.",
      "Live on the main number out of hours first, then around the clock after two weeks.",
    ),
    techStack: [
      { group: "AI", items: ["Voice AI", "Speech recognition"] },
      {
        group: "Integrations",
        items: ["HubSpot", "Google Calendar", "Twilio"],
      },
      { group: "Automation", items: ["Make"] },
    ],
    testimonial: {
      quote:
        "We used to lose weekend buyers to whoever picked up first. Now we are the ones who always pick up.",
      name: "Marcus Hale",
      role: "Managing Partner, Bluepeak Realty",
    },
    related: ["fixflow", "lumora"],
  },
}

/**
 * Delivered projects, in display order: card fields plus page sections, as
 * GET /projects/{slug} returns them. The homepage "Selected work" grid shows
 * the `featured` ones; /work shows them all.
 */
export const projects: readonly ProjectPageInput[] = cards.map((card) => ({
  ...card,
  ...pages[card.id],
}))
