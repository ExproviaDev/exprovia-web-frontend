import { BackgroundVideo } from "@/components/ui/BackgroundVideo"
import { media } from "@/config/media"

import type { ReviewSummary } from "@/types/api.types"

/** `summary`: GET /reviews/summary; null leaves the figures out. */
export function WhyChooseUsSection({
  summary,
}: {
  summary: ReviewSummary | null
}) {
  return (
    <section className={"sec s-why"} aria-labelledby={"h-why"}>
      <div className={"blob b-p"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className="kick">Why Exprovia</span>
            <h2 id={"h-why"}>
              {"More than a demo. Software your business can rely on."}
            </h2>
          </div>
          <p className={"lede"}>
            {
              "Exprovia LLC is an AI software development company headquartered in Austin, Texas, with an engineering hub in Rajshahi, Bangladesh."
            }
          </p>
        </div>
        <div className={"why"}>
          <figure className={"why-img"} data-reveal="fade">
            <BackgroundVideo media={media.engineering} />
            {summary && (
              <figcaption className={"glass"}>
                <strong>
                  <span className={"count"} data-to={summary.count}>
                    {summary.count}
                  </span>
                </strong>
                <span>
                  {`client review${summary.count === "1" ? "" : "s"}, ${summary.average} average`}
                </span>
              </figcaption>
            )}
          </figure>
          <div className={"why-pts"}>
            <div className={"glass"}>
              <h3>{"Architecture first"}</h3>
              <p>
                {
                  "Every project begins with an architecture designed for scale, security and cost control, so your software keeps performing as usage grows."
                }
              </p>
            </div>
            <div className={"glass"}>
              <h3>{"One team for AI, web and mobile"}</h3>
              <p>
                {
                  "Strategy, design, AI engineering, web and mobile development sit in one team. No handovers between vendors and one point of accountability."
                }
              </p>
            </div>
            <div className={"glass"}>
              <h3>{"Human oversight built in"}</h3>
              <p>
                {
                  "AI handles routine work while your people approve what matters. Guardrails, permissions and audit trails are standard on every system."
                }
              </p>
            </div>
            <div className={"glass"}>
              <h3>{"Long term partnership"}</h3>
              <p>
                {
                  "Monitoring, model updates, app releases and performance tuning keep your systems accurate, secure and cost efficient long after launch."
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
