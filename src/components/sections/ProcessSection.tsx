import { engagementModels } from "@/content/company"

type StepIconName = "search" | "pen" | "code" | "rocket" | "chart"

const processSteps: { title: string; text: string; icon: StepIconName }[] = [
  {
    title: "Discover",
    text: "Map your processes, data and goals, and the use case with the strongest return.",
    icon: "search",
  },
  {
    title: "Design",
    text: "Architecture, user experience and security guardrails agreed before development.",
    icon: "pen",
  },
  {
    title: "Build",
    text: "Agile sprints with a working demo at the end of each one.",
    icon: "code",
  },
  {
    title: "Launch",
    text: "Secure deployment to your cloud and the app stores, with your team trained.",
    icon: "rocket",
  },
  {
    title: "Improve",
    text: "Monitoring, cost tuning and new features as your business evolves.",
    icon: "chart",
  },
]

const iconPaths: Record<StepIconName, string> = {
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20",
  pen: "M4 20h7M14.5 5.5l4 4M16.6 3.4a2 2 0 0 1 2.9 0l1.1 1.1a2 2 0 0 1 0 2.9L9.5 18.5 4 20l1.5-5.5L16.6 3.4Z",
  code: "m8 8-4 4 4 4m8-8 4 4-4 4M13.5 5l-3 14",
  rocket:
    "M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1ZM12 15l-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2ZM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0m1 7v5s3-.6 4-2c1.1-1.6 0-5 0-5",
  chart: "M4 20h16M7 16v-3m5 3v-6m5 6V8m-12-.5L10 4l3.5 3L20 2.5M16 2.5h4v4",
}

function StepIcon({ name }: { name: StepIconName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="30"
      height="30"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}

export function ProcessSection() {
  return (
    <section className={"sec s-proc"} id={"company"} aria-labelledby={"h-proc"}>
      <div className={"blob b-s"} />
      <div className={"blob b-t"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Our process"}</span>
            <h2 id={"h-proc"}>
              {"A clear path from idea to a system that keeps improving"}
            </h2>
          </div>
          <p className={"lede"}>
            {
              "Five structured stages, a working demo at every milestone, and transparent pricing from the start."
            }
          </p>
        </div>
        <ol className={"steps"} data-reveal-group>
          {processSteps.map((step, index) => (
            <li className={"glass"} key={step.title} data-reveal="fade">
              {index > 0 && (
                <span className={"step-arrow"} aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </span>
              )}
              <div className={"step-top"}>
                <span className={"step-icon"} aria-hidden="true">
                  <StepIcon name={step.icon} />
                </span>
                <small>{`Step ${index + 1}`}</small>
              </div>
              <b>{step.title}</b>
              <span>{step.text}</span>
            </li>
          ))}
        </ol>
        <h3 className={"sub-h"}>{"Ways to work with us"}</h3>
        <div className={"g3"} data-reveal-group>
          {engagementModels.map(({ title, text, tone }) => (
            <div
              className={`model glass c-${tone}`}
              data-reveal="fade"
              key={title}
            >
              <b>{title}</b>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
