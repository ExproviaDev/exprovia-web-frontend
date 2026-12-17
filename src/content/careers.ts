import type { IconName } from "@/components/ui/iconNames"
import type { Tone } from "@/types/api.types"

/**
 * /careers content: the job board, the job pages and the sections around
 * them.
 *
 * DEMO CONTENT. The jobs and the benefits below are sample data that show
 * the design until the backend serves them (see src/services/careerService
 * for where they will be loaded). While `careersAreDemo` is true, /careers
 * and every job page stay out of search results and the sitemap, and no job
 * gets JobPosting structured data. Replace the jobs and benefits with real
 * ones, then set it to false.
 */
export const careersAreDemo = true

export const workplaces = ["Remote", "Hybrid", "On-site"] as const
export type Workplace = (typeof workplaces)[number]

export const employmentTypes = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
] as const
export type EmploymentType = (typeof employmentTypes)[number]

/** A team that hires; jobs name one, and the board filters by them. */
export type Department = {
  id: string
  label: string
  tone: Tone
}

export const departments: readonly Department[] = [
  { id: "ai-engineering", label: "AI Engineering", tone: "p" },
  { id: "engineering", label: "Engineering", tone: "t" },
  { id: "design", label: "Design", tone: "s" },
  { id: "delivery", label: "Delivery", tone: "p" },
]

/** An open position, listed on /careers with its own page under it. */
export type Job = {
  /** The job page's URL segment, e.g. "senior-ai-engineer". */
  slug: string
  title: string
  /** A Department id. */
  department: string
  /** Where the team sits, e.g. "Austin, TX" or "Anywhere (UTC−6 to UTC+6)". */
  location: string
  workplace: Workplace
  employment: EmploymentType
  /** e.g. "Senior". */
  level: string
  /** e.g. "5+ years". */
  experience: string
  /** Shown as written, e.g. "$90k – $120k / year"; leave out to hide it. */
  salary?: string
  /** ISO dates. */
  postedAt: string
  closesAt?: string
  /** Marked "Hiring fast" on the board. */
  urgent?: boolean
  /** One or two sentences for the board and the page's description. */
  summary: string
  /** The opening paragraphs of the job page. */
  about: readonly string[]
  responsibilities: readonly string[]
  requirements: readonly string[]
  niceToHave: readonly string[]
  /** Tools and skills, shown as tags. */
  skills: readonly string[]
}

const austin = "Austin, TX"
const anywhere = "Anywhere (UTC−6 to UTC+6)"

/** DEMO: sample positions until the backend lists real ones. */
export const jobs: readonly Job[] = [
  {
    slug: "senior-ai-engineer",
    title: "Senior AI Engineer (LLMs & Agents)",
    department: "ai-engineering",
    location: anywhere,
    workplace: "Remote",
    employment: "Full-time",
    level: "Senior",
    experience: "5+ years",
    salary: "$90k – $130k / year",
    postedAt: "2026-12-12",
    closesAt: "2027-01-31",
    urgent: true,
    summary:
      "Design and ship AI agents that answer customers, qualify leads and run workflows for clients, from the first prototype to production.",
    about: [
      "You will lead the engineering of AI agents and assistants that our clients run every day: chat and voice agents, retrieval over company knowledge, and agents that act in CRMs, help desks and internal tools.",
      "You will choose the right model for each job (OpenAI, Claude or Gemini), design the prompts, tools and evaluations around it, and own the system after launch.",
    ],
    responsibilities: [
      "Design agent architectures: tools, memory, retrieval and guardrails.",
      "Build evaluation sets and track quality, latency and cost per conversation.",
      "Connect agents to client systems through APIs, webhooks and databases.",
      "Review code and mentor engineers on LLM patterns that hold up in production.",
      "Join client calls to turn a business problem into a technical plan.",
    ],
    requirements: [
      "5+ years building production software, 1+ year with LLM applications.",
      "Strong TypeScript or Python, and solid API design.",
      "Hands-on experience with retrieval (embeddings, vector databases, chunking).",
      "Clear written English for specs, pull requests and client updates.",
    ],
    niceToHave: [
      "Voice agents or real-time speech pipelines.",
      "Fine-tuning or running open-weight models.",
      "Experience in a client-facing agency or consultancy.",
    ],
    skills: ["Python", "TypeScript", "OpenAI", "Claude", "RAG", "PostgreSQL"],
  },
  {
    slug: "full-stack-engineer",
    title: "Full-Stack Engineer (Next.js & Node.js)",
    department: "engineering",
    location: austin,
    workplace: "Hybrid",
    employment: "Full-time",
    level: "Mid-level",
    experience: "3+ years",
    salary: "$75k – $105k / year",
    postedAt: "2026-12-10",
    closesAt: "2027-01-24",
    summary:
      "Build fast, accessible web apps and SaaS dashboards around our AI products, from the database to the last pixel.",
    about: [
      "You will build the web side of what we ship: marketing sites, SaaS dashboards, admin tools and the interfaces our AI agents live in.",
      "You will work in small teams with a designer and an AI engineer, and you will own features from the ticket to production.",
    ],
    responsibilities: [
      "Build features with Next.js, React and Node.js, end to end.",
      "Design APIs and database schemas that stay simple as products grow.",
      "Keep pages fast and accessible, and measure both.",
      "Write tests that catch real bugs, and review your teammates' code.",
    ],
    requirements: [
      "3+ years with React and TypeScript in production.",
      "Experience with Node.js APIs and a relational database.",
      "Care for performance, accessibility and clean UI.",
      "Comfortable working in English with clients in other time zones.",
    ],
    niceToHave: [
      "Next.js App Router and Server Components.",
      "Stripe, auth providers or multi-tenant SaaS.",
      "Playwright or another end-to-end test tool.",
    ],
    skills: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL"],
  },
  {
    slug: "ai-automation-engineer",
    title: "AI Automation Engineer",
    department: "ai-engineering",
    location: anywhere,
    workplace: "Remote",
    employment: "Full-time",
    level: "Mid-level",
    experience: "2+ years",
    salary: "$60k – $85k / year",
    postedAt: "2026-12-08",
    closesAt: "2027-01-20",
    summary:
      "Automate the busywork of growing businesses: connect their tools, add AI where it helps and keep every workflow observable.",
    about: [
      "You will turn manual processes into reliable automations: lead routing, document processing, reporting and the follow-ups nobody has time for.",
      "You will use workflow tools where they fit and write code where they don’t, always with logging and alerts so clients can trust what runs.",
    ],
    responsibilities: [
      "Map a client’s process with them and design the automation.",
      "Build workflows in n8n or Make, and custom steps in code.",
      "Add AI steps for extraction, classification and drafting.",
      "Monitor runs, fix failures and report the time saved.",
    ],
    requirements: [
      "2+ years building integrations or automations.",
      "Working knowledge of REST APIs, webhooks and JSON.",
      "JavaScript or Python for the steps tools can’t do.",
      "A habit of documenting what you build.",
    ],
    niceToHave: [
      "HubSpot, Salesforce or Zoho experience.",
      "Experience with document AI or OCR.",
    ],
    skills: ["n8n", "Make", "APIs", "JavaScript", "Python", "HubSpot"],
  },
  {
    slug: "product-designer",
    title: "Product Designer (UI/UX)",
    department: "design",
    location: anywhere,
    workplace: "Remote",
    employment: "Full-time",
    level: "Mid-level",
    experience: "3+ years",
    salary: "$65k – $90k / year",
    postedAt: "2026-12-05",
    closesAt: "2027-01-15",
    summary:
      "Design the screens, flows and design systems for AI products and websites that people understand on the first try.",
    about: [
      "You will design websites, dashboards and the conversation flows of AI assistants, from research and wireframes to a polished design system.",
      "You will work next to engineers every day, so what you design is what ships.",
    ],
    responsibilities: [
      "Run discovery with clients and turn it into flows and wireframes.",
      "Design high-fidelity UI and interactive prototypes in Figma.",
      "Build and maintain design systems with clear tokens and components.",
      "Test designs with users and improve them with what you learn.",
    ],
    requirements: [
      "3+ years of product or UI/UX design, with a portfolio of shipped work.",
      "Expert Figma skills, including components and auto layout.",
      "Strong typography, layout and accessibility fundamentals.",
    ],
    niceToHave: [
      "Designing chat or voice interfaces.",
      "Motion design or prototyping in code.",
    ],
    skills: ["Figma", "Design systems", "Prototyping", "UX research"],
  },
  {
    slug: "mobile-engineer",
    title: "Mobile Engineer (React Native)",
    department: "engineering",
    location: anywhere,
    workplace: "Remote",
    employment: "Contract",
    level: "Mid-level",
    experience: "3+ years",
    postedAt: "2026-12-03",
    closesAt: "2027-01-10",
    summary:
      "Build iOS and Android apps with React Native for client products, with AI features that work on the go.",
    about: [
      "You will build cross-platform mobile apps for our clients, from the first build to the app store release and the updates after it.",
      "This is a six-month contract with the option to extend or join full-time.",
    ],
    responsibilities: [
      "Build screens and features in React Native and TypeScript.",
      "Integrate APIs, push notifications, payments and analytics.",
      "Ship releases to the App Store and Google Play.",
      "Profile and fix performance issues on real devices.",
    ],
    requirements: [
      "3+ years of mobile development, 2+ with React Native.",
      "At least one app you shipped to the stores.",
      "Comfortable with native modules when a library falls short.",
    ],
    niceToHave: ["Flutter or native Swift/Kotlin.", "Offline-first apps."],
    skills: ["React Native", "TypeScript", "iOS", "Android", "Expo"],
  },
  {
    slug: "technical-project-manager",
    title: "Technical Project Manager",
    department: "delivery",
    location: austin,
    workplace: "Hybrid",
    employment: "Full-time",
    level: "Senior",
    experience: "5+ years",
    salary: "$85k – $115k / year",
    postedAt: "2026-11-28",
    closesAt: "2027-01-08",
    summary:
      "Lead client projects from the discovery sprint to launch: scope, plan, unblock the team and keep everyone on the same page.",
    about: [
      "You will run several client projects at once, each with a small team of engineers and designers.",
      "You will keep scope, budget and timeline honest, and make sure clients always know what happens next.",
    ],
    responsibilities: [
      "Run discovery sprints and turn them into a scoped plan.",
      "Plan sprints, track progress and remove blockers.",
      "Hold weekly client updates and manage changes in scope.",
      "Report on delivery, budget and quality to leadership.",
    ],
    requirements: [
      "5+ years managing software projects for clients.",
      "Enough technical depth to discuss architecture and trade-offs.",
      "Excellent written and spoken English.",
    ],
    niceToHave: [
      "Experience delivering AI or data projects.",
      "Scrum or PMP certification.",
    ],
    skills: ["Agile", "Jira", "Client management", "Scoping"],
  },
  {
    slug: "ai-engineering-intern",
    title: "AI Engineering Intern",
    department: "ai-engineering",
    location: anywhere,
    workplace: "Remote",
    employment: "Internship",
    level: "Entry level",
    experience: "Students & graduates",
    salary: "Paid internship",
    postedAt: "2026-12-14",
    closesAt: "2027-02-15",
    summary:
      "Learn to build AI products for real clients, paired with a senior engineer, in a three-month paid internship.",
    about: [
      "You will join an AI engineering team for three months and work on real client projects, with a senior engineer as your mentor.",
      "Strong interns get an offer to stay on full-time.",
    ],
    responsibilities: [
      "Build and test features in AI agents and automations.",
      "Prepare evaluation data and compare models.",
      "Write documentation for what you build.",
    ],
    requirements: [
      "Studying or recently graduated in computer science or a related field.",
      "Some Python or JavaScript, from coursework or your own projects.",
      "Curiosity about LLMs and a project to show us, however small.",
    ],
    niceToHave: ["A GitHub profile with your projects."],
    skills: ["Python", "JavaScript", "LLMs", "Git"],
  },
]

/** DEMO: sample benefits until the real ones are confirmed. */
export const careerBenefits: readonly {
  title: string
  text: string
  icon: IconName
  tone: Tone
}[] = [
  {
    title: "Remote-friendly",
    text: "Work from home, from our Austin office, or a mix of both.",
    icon: "LuHouse",
    tone: "p",
  },
  {
    title: "Flexible hours",
    text: "Plan your day around a few shared hours with your team.",
    icon: "LuClock",
    tone: "s",
  },
  {
    title: "Learning budget",
    text: "A yearly budget for courses, books and conferences.",
    icon: "LuGraduationCap",
    tone: "t",
  },
  {
    title: "The latest AI tools",
    text: "Paid access to the models and tools you use for your work.",
    icon: "LuSparkles",
    tone: "p",
  },
  {
    title: "Paid time off",
    text: "Vacation days, public holidays and sick leave.",
    icon: "LuTreePalm",
    tone: "s",
  },
  {
    title: "Career growth",
    text: "Regular feedback, a clear growth plan and room to lead.",
    icon: "LuTrendingUp",
    tone: "t",
  },
  {
    title: "Performance bonus",
    text: "A bonus tied to your results and the company’s.",
    icon: "LuTrophy",
    tone: "p",
  },
  {
    title: "Your setup",
    text: "A laptop and the equipment you need to do great work.",
    icon: "LuLaptop",
    tone: "s",
  },
]

/** Why join: each point rests on work the site shows elsewhere. */
export const careerReasons: readonly {
  title: string
  text: string
  icon: IconName
  tone: Tone
}[] = [
  {
    title: "Real clients, live systems",
    text: "You build for businesses that run on what we ship, and you see the results in the numbers we agree with them.",
    icon: "LuRocket",
    tone: "p",
  },
  {
    title: "A modern AI stack",
    text: "We choose the right model per project, such as OpenAI, Claude or Gemini, and connect it to the tools clients already use.",
    icon: "LuBrainCircuit",
    tone: "s",
  },
  {
    title: "The whole product",
    text: "From a 10-day discovery sprint to design, build, launch and the support after it, you see how the work lands.",
    icon: "LuLayers",
    tone: "t",
  },
]

/** How hiring works, step by step. */
export const hiringSteps: readonly {
  title: string
  text: string
  /** What the candidate does or brings at this step. */
  focus: string
  icon: IconName
  tone: Tone
}[] = [
  {
    title: "Send your application",
    text: "Your CV, links to work you are proud of (code, designs or products) and a few lines on the work you want to do.",
    focus: "Your CV and your work",
    icon: "LuSend",
    tone: "p",
  },
  {
    title: "Introductory call",
    text: "A conversation about your experience, what you are looking for and how we work with clients.",
    focus: "Get to know each other",
    icon: "LuPhoneCall",
    tone: "s",
  },
  {
    title: "Work conversation",
    text: "Walk us through something you built, or work through a problem like the ones our clients bring us.",
    focus: "Real work, not puzzles",
    icon: "LuCodeXml",
    tone: "t",
  },
  {
    title: "Meet the team",
    text: "Meet the people you would work with and ask them anything. Then we make our decision together.",
    focus: "Ask us anything",
    icon: "LuHandshake",
    tone: "p",
  },
]

/** What to put in an application, beside the form. */
export const applicationChecklist: readonly {
  title: string
  text: string
  icon: IconName
}[] = [
  {
    title: "Your CV",
    text: "PDF or Word, up to 5 MB: your experience and the projects you led.",
    icon: "LuFileText",
  },
  {
    title: "Links to your work",
    text: "LinkedIn, a repository, a portfolio or a product you shipped.",
    icon: "LuLink",
  },
  {
    title: "A few lines about you",
    text: "The kind of work you want to do next, and why with us.",
    icon: "LuPenLine",
  },
]

/** Questions candidates ask, answered with what the site already states. */
export const careerFaqs: readonly { question: string; answer: string }[] = [
  {
    question: "Can I apply if no role fits me?",
    answer:
      "Yes. Send an open application and tell us the kind of work you want to do: AI engineering, full-stack, mobile, design or delivery.",
  },
  {
    question: "What should I include?",
    answer:
      "Your CV, links to your work (a repository, a portfolio or a product you shipped) and a short note on what you are looking for.",
  },
  {
    question: "Which AI models and tools will I work with?",
    answer:
      "We choose per project, for example OpenAI, Claude or Gemini, based on quality, cost and privacy, and we work with WordPress, Shopify and custom code.",
  },
  {
    question: "What kind of projects will I work on?",
    answer:
      "AI agents, automation, web and SaaS products, mobile and desktop apps, from a first prototype to a system in production that we keep improving.",
  },
]

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

/** "Dec 12, 2026" for an ISO date. */
export function formatJobDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`))
}

const DAY = 86_400_000

/**
 * Whole days from today to a job's closing date, both in UTC: 0 on the last
 * day, negative once it has closed.
 */
export function daysLeft(closesAt: string, now = new Date()) {
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  )
  return Math.round((Date.parse(`${closesAt}T00:00:00Z`) - today) / DAY)
}

/** A job is open until the end of its closing day; one without one stays open. */
export function isOpen(job: Pick<Job, "closesAt">, now = new Date()) {
  return !job.closesAt || daysLeft(job.closesAt, now) >= 0
}

export function departmentOf(job: Pick<Job, "department">): Department {
  return (
    departments.find(({ id }) => id === job.department) ?? {
      id: job.department,
      label: job.department,
      tone: "p",
    }
  )
}
