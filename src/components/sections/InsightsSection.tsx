import Link from "next/link"
import { pages } from "@/config/routes"
import type { Insight } from "@/types/api.types"
import { InsightCard } from "./InsightCard"

export function InsightsSection({
  insights,
}: {
  insights: readonly Insight[]
}) {
  // Featured articles from the API; hidden until there is at least one.
  if (insights.length === 0) return null
  return (
    <section className={"sec s-ins"} id={"insights"} aria-labelledby={"h-ins"}>
      <div className={"blob b-t"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Insights"}</span>
            <h2 id={"h-ins"}>{"Guides for business leaders"}</h2>
          </div>
          <p className={"lede"}>
            {
              "Practical insight on AI, web and mobile technology, written in plain English."
            }
          </p>
        </div>
        <div className={"g3"} data-reveal-group>
          {insights.slice(0, 6).map((insight) => (
            <InsightCard key={insight.slug} insight={insight} />
          ))}
        </div>
        <div className={"more"}>
          <Link className={"btn pri"} href={pages.insights}>
            {"Read all insights"}
          </Link>
        </div>
      </div>
    </section>
  )
}
