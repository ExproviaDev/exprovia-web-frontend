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
              {"More than an AI demo — a system you can rely on"}
            </h2>
          </div>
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
              <h3>{"System design first"}</h3>
              <p>
                {
                  "Every project starts with architecture planned for scale, cost and security, so your system keeps working as usage grows."
                }
              </p>
            </div>
            <div className={"glass"}>
              <h3>{"Human in the loop"}</h3>
              <p>
                {
                  "AI handles the routine work and people approve what matters. Guardrails and audit trails come as standard."
                }
              </p>
            </div>
            <div className={"glass"}>
              <h3>{"Works with your stack"}</h3>
              <p>
                {
                  "WordPress, Shopify or custom code — we add AI to the tools you already use instead of forcing a rebuild."
                }
              </p>
            </div>
            <div className={"glass"}>
              <h3>{"We stay after launch"}</h3>
              <p>
                {
                  "Monitoring, model updates and token-cost tuning keep your system accurate and affordable as AI changes."
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
