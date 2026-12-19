import type { IconName } from "@/components/ui/iconNames"
import type { Department } from "@/schemas/career.schema"
import type { Tone } from "@/types/api.types"

/**
 * /careers copy: the sections around the job board and the job pages. The
 * jobs and the teams come from the backend (src/services/careerService.ts).
 */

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
export function isOpen(job: { closesAt?: string | null }, now = new Date()) {
  return !job.closesAt || daysLeft(job.closesAt, now) >= 0
}

/** A job's team, or one named after its id when the API does not list it. */
export function departmentOf(
  job: { department: string },
  departments: readonly Department[],
): Department {
  return (
    departments.find(({ id }) => id === job.department) ?? {
      id: job.department,
      label: job.department,
      tone: "p",
      order: Number.MAX_SAFE_INTEGER,
    }
  )
}
