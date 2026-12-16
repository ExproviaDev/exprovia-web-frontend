import Image from "next/image"
import Link from "next/link"
import { paths } from "@/config/routes"
import { isRemote, sizedImage } from "@/utils/image"
import { shortenText } from "@/utils/shortenText"
import type { Insight } from "@/types/api.types"
import styles from "./InsightCard.module.css"

/** About how many characters of an excerpt a card shows. */
export const insightExcerptLimit = 150

/**
 * A post card (homepage, /insights, related articles), linking to the
 * published article. A long excerpt is shortened with "See more"; the
 * article shows it whole.
 */
export function InsightCard({
  insight,
  className,
}: {
  insight: Insight
  className?: string
}) {
  const short = shortenText(insight.excerpt, insightExcerptLimit)
  return (
    <Link
      className={className ? `post glass ${className}` : "post glass"}
      data-reveal="fade"
      href={paths.insight(insight.slug)}
    >
      <div className={"pimg"}>
        {insight.cover && (
          <Image
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
            src={sizedImage(insight.cover.src, 800)}
            unoptimized={isRemote(insight.cover.src)}
            alt=""
            loading="lazy"
          />
        )}
        <span className={`pill c-${insight.tone}`}>{insight.tag}</span>
      </div>
      <div className={"pt"}>
        <b>{insight.title}</b>
        <p>
          {short ?? insight.excerpt}
          {short && " "}
          {short && (
            <span className={styles.more} aria-hidden="true">
              See more
              <svg viewBox="0 0 16 16">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </span>
          )}
        </p>
        {insight.readMinutes && (
          <small>{`${insight.readMinutes} min read`}</small>
        )}
      </div>
    </Link>
  )
}
