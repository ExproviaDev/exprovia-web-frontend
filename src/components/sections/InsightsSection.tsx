import Link from "next/link"
import { pages } from "@/config/routes"
import type { Insight } from "@/types/api.types"
import { InsightCard } from "./InsightCard"
import cases from "./FeaturedCaseStudies.module.css"

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/**
 * Homepage "Insights": the featured articles from the API in a grid (a
 * swipe row on phones), and a button to all of them. Hidden when the API
 * has none.
 */
export function InsightsSection({
  insights,
}: {
  insights: readonly Insight[]
}) {
  if (insights.length === 0) return null
  return (
    <section className="sec s-ins" id="insights" aria-labelledby="h-ins">
      <div className="blob b-t" aria-hidden="true" />
      <div className="wrap">
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">Insights</span>
            <h2 id="h-ins">Guides for business leaders</h2>
          </div>
          <p className="lede">
            Practical insight on AI, web and mobile technology, written in plain
            English.
          </p>
        </div>
        <div className="g3 m-slide" data-reveal-group>
          {insights.map((insight) => (
            <InsightCard key={insight.slug} insight={insight} />
          ))}
        </div>
        <div className={cases.more} data-reveal="rise">
          <Link className={cases.all} href={pages.insights}>
            <span>Read all insights</span>
            <span className={cases.allIcon}>
              <Arrow />
              <Arrow />
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
