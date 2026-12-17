import type { ReactNode } from "react"
import styles from "./ProcessSection.module.css"

/** How a project runs, from the first message to long-term support. */
const processSteps: {
  title: string
  text: string
  tag: string
  icon: ReactNode
  /** The launch step stands out in brand green. */
  highlight?: boolean
}[] = [
  {
    title: "You reach out",
    text: "You get in touch and tell us what you need: your requirements, your ideas and what you want to achieve.",
    tag: "Requirements",
    icon: (
      <>
        <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z" />
        <path d="M8.5 11h7M8.5 14h4" />
      </>
    ),
  },
  {
    title: "We understand your goals",
    text: "We start with your business goals, then prepare an initial plan with a clear budget and timeline.",
    tag: "Plan, budget, timeline",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="12" cy="12" r=".9" />
      </>
    ),
  },
  {
    title: "Meetings and proposal",
    text: "We talk it through in a few meetings, refine the plan together and send you a detailed job proposal.",
    tag: "Discovery meetings",
    icon: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M3 10h18M8 3v4M16 3v4" />
        <path d="M8.5 15h3M13.5 15h2" />
      </>
    ),
  },
  {
    title: "Agreement and approval",
    text: "The project is confirmed through a signed agreement. We begin work only after your final approval.",
    tag: "Project confirmed",
    icon: (
      <>
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="m8.5 15 2 2 4-4" />
      </>
    ),
  },
  {
    title: "We build it",
    text: "Our team designs and develops your project to the agreed deadline, with quality checks along the way.",
    tag: "Design and development",
    icon: <path d="m8 8-5 4 5 4M16 8l5 4-5 4M13.5 5l-3 14" />,
  },
  {
    title: "You review",
    text: "When our internal QA is complete, we send the work to you. You review it and share your feedback.",
    tag: "Feedback and revisions",
    icon: (
      <>
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
  },
  {
    title: "Final QA and launch",
    text: "After your review and every change is done, we run final QA testing and take your project live.",
    tag: "Go live",
    highlight: true,
    icon: (
      <>
        <path d="M5 21V3.5" />
        <path d="M5 4h12.5L15 8.5l2.5 4.5H5" />
      </>
    ),
  },
  {
    title: "Grow with long-term support",
    text: "We analyze your business health, support you for the long run and help your business keep growing.",
    tag: "Support and growth",
    icon: (
      <>
        <path d="M3 17 9.5 10.5l4 4L21 7" />
        <path d="M15 7h6v6" />
      </>
    ),
  },
]

export function ProcessSection() {
  return (
    <section
      className={`sec ${styles.section}`}
      id={"process"}
      aria-labelledby={"h-proc"}
    >
      <div className={`wrap ${styles.inner}`}>
        <span className={styles.pill} data-reveal="rise">
          <i aria-hidden="true" />
          {"How we work"}
        </span>
        <div className={styles.head} data-reveal="rise">
          <h2 id={"h-proc"}>
            {"From first conversation to launch, "}
            <em>{"and long after"}</em>
          </h2>
          <p>
            {
              "A people-led process. We listen first, plan with you, build to the deadline and stay with you as your business grows."
            }
          </p>
        </div>
        <ol className={`${styles.grid} m-slide`} data-reveal-group>
          {processSteps.map((step, index) => (
            <li
              key={step.title}
              className={[
                styles.step,
                step.highlight && styles.hl,
                index === processSteps.length - 1 && styles.last,
              ]
                .filter(Boolean)
                .join(" ")}
              data-reveal="fade"
            >
              <div className={styles.top}>
                <span className={styles.lbl}>{`Step ${index + 1}`}</span>
                <span className={styles.ico} aria-hidden="true">
                  <svg viewBox="0 0 24 24">{step.icon}</svg>
                </span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <span className={styles.tag}>{step.tag}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
