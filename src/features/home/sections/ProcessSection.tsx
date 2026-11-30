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
        <ol className={"steps"} data-reveal="fade">
          <li className={"glass"}>
            <small>{"Step 1"}</small>
            <b>{"Discover"}</b>
            <span>
              {"Map your process, data and the use case with the best return."}
            </span>
          </li>
          <li className={"glass"}>
            <small>{"Step 2"}</small>
            <b>{"Design"}</b>
            <span>
              {"Architecture, UX and guardrails agreed before any code."}
            </span>
          </li>
          <li className={"glass"}>
            <small>{"Step 3"}</small>
            <b>{"Build"}</b>
            <span>{"Agile sprints with a working demo at every step."}</span>
          </li>
          <li className={"glass"}>
            <small>{"Step 4"}</small>
            <b>{"Deploy"}</b>
            <span>
              {"Secure launch on your cloud, with your team trained."}
            </span>
          </li>
          <li className={"glass"}>
            <small>{"Step 5"}</small>
            <b>{"Improve"}</b>
            <span>{"Monitoring, cost tuning and new features over time."}</span>
          </li>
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
