import type { CSSProperties } from "react"
import Image from "next/image"
import Link from "next/link"
import { InsightRail } from "@/components/widgets/InsightRail"
import { pages, paths } from "@/config/routes"
import type { Insight } from "@/types/api.types"
import { isRemote, sizedImage } from "@/utils/image"
import { HomeMore, HomeSectionHead } from "./HomeSectionHead"
import { formatDate } from "./InsightsPage"
import styles from "./HomeInsights.module.css"

/** Three cards a row from 1024px, two from 640px, one below. */
const SIZES =
  "(min-width: 1280px) 400px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 88vw"
/** The topic chip's colour, from the article's tone. */
const TONES = { p: "var(--P)", s: "var(--S)", t: "var(--T)" } as const

function Arrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/**
 * An article card: the 16:9 cover whole (covers carry their own text, so
 * nothing sits on them), then the topic and reading time, the title, the
 * excerpt, the author and the date. The title is the link; it covers the card.
 */
function InsightPick({ insight }: { insight: Insight }) {
  return (
    <article
      className={styles.card}
      data-card=""
      style={{ "--tone": TONES[insight.tone] } as CSSProperties}
    >
      <span className={styles.media}>
        {insight.cover && (
          <Image
            fill
            sizes={SIZES}
            src={sizedImage(insight.cover.src, 800)}
            unoptimized={isRemote(insight.cover.src)}
            alt=""
            loading="lazy"
          />
        )}
      </span>
      <div className={styles.body}>
        <p className={styles.top}>
          <span className={styles.chip}>{insight.tag}</span>
          {insight.readMinutes && (
            <span className={styles.read}>{insight.readMinutes} min read</span>
          )}
        </p>
        <h3 className={styles.title}>
          <Link href={paths.insight(insight.slug)} className={styles.link}>
            {insight.title}
          </Link>
        </h3>
        <p className={styles.text}>{insight.excerpt}</p>
        <div className={styles.foot}>
          <p className={styles.meta}>
            <span>{insight.author.name}</span>
            <time dateTime={insight.publishedAt}>
              {formatDate(insight.publishedAt)}
            </time>
          </p>
          <span className={styles.go} aria-hidden="true">
            <Arrow />
          </span>
        </div>
      </div>
    </article>
  )
}

/**
 * Homepage "Insights": the articles chosen for the homepage, the Editor's
 * picks and the newest, six at most (getFeaturedInsights), in a row that
 * slides: three in view on a desktop, moving on by itself (InsightRail).
 * Hidden when the API has none.
 */
export function InsightsSection({
  insights,
}: {
  insights: readonly Insight[]
}) {
  if (insights.length === 0) return null
  return (
    <section
      className={`sec ${styles.section}`}
      id="insights"
      aria-labelledby="h-ins"
    >
      <div className="wrap">
        <HomeSectionHead
          id="h-ins"
          kick="Insights"
          title="Ideas, guides and"
          accent="practical notes"
          lede="Articles on AI, automation and web development, written in plain English to help you plan your next project."
          href={pages.insights}
          label="View all insights"
        />
        <InsightRail label="Insights" count={insights.length}>
          {insights.map((insight) => (
            <InsightPick key={insight.slug} insight={insight} />
          ))}
        </InsightRail>
        <HomeMore href={pages.insights} label="View all insights" />
      </div>
    </section>
  )
}
