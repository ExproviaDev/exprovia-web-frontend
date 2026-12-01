type StepIconName = "search" | "pen" | "code" | "rocket" | "chart"

const processSteps: { title: string; text: string; icon: StepIconName }[] = [
  {
    title: "Discover",
    text: "Map your process, data and the use case with the best return.",
    icon: "search",
  },
  {
    title: "Design",
    text: "Architecture, UX and guardrails agreed before any code.",
    icon: "pen",
  },
  {
    title: "Build",
    text: "Agile sprints with a working demo at every step.",
    icon: "code",
  },
  {
    title: "Deploy",
    text: "Secure launch on your cloud, with your team trained.",
    icon: "rocket",
  },
  {
    title: "Improve",
    text: "Monitoring, cost tuning and new features over time.",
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
            <span className={"kick"}>{"How we work"}</span>
            <h2 id={"h-proc"}>
              {"A clear path from idea to a system that keeps improving"}
            </h2>
          </div>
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
          <div className={"model glass c-p"} data-reveal="fade">
            <b>{"Project team"}</b>
            <span>
              {
                "We own delivery end to end, with a fixed scope, timeline and price agreed up front. Ideal when you know what you need and want one partner to take care of design, build and launch."
              }
            </span>
          </div>
          <div className={"model glass c-s"} data-reveal="fade">
            <b>{"Dedicated team"}</b>
            <span>
              {
                "Our engineers join your team and roadmap full-time. You get senior developers who already know AI, without the time and cost of hiring, and you can scale the team up or down each month."
              }
            </span>
          </div>
          <div className={"model glass c-t"} data-reveal="fade">
            <b>{"Managed support"}</b>
            <span>
              {
                "Monthly care for your AI systems after launch: monitoring, model updates, bug fixes, cost tuning and small improvements, all with clear response times."
              }
            </span>
          </div>
          <div className={"model glass c-p"} data-reveal="fade">
            <b>{"AI Discovery Sprint"}</b>
            <span>
              {
                "A fixed 10-day engagement that maps your best AI opportunities, builds a working prototype and gives you a costed roadmap — the low-risk way to start."
              }
            </span>
          </div>
          <div className={"model glass c-s"} data-reveal="fade">
            <b>{"Staff augmentation"}</b>
            <span>
              {
                "Need one specialist rather than a team? Add an AI engineer, full-stack developer or WordPress expert to your project for a few weeks or a few months."
              }
            </span>
          </div>
          <div className={"model glass c-t"} data-reveal="fade">
            <b>{"White-label partnership"}</b>
            <span>
              {
                "Agencies can resell our AI and development work under their own brand. We stay in the background, follow your process and deliver to your standards."
              }
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
