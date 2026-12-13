import type { Review } from "@/types/api.types"
import { shortenQuote } from "@/utils/shortenQuote"
import { ReviewAvatar } from "./ReviewAvatar"
import { ReviewMore } from "./ReviewMore"
import styles from "./ReviewMore.module.css"

/** About how many characters of a quote an expandable card shows. */
export const reviewQuoteLimit = 170

/**
 * A review card. With `expandable` (the "What clients say" section) a long
 * quote is shortened, and "Learn more" opens the full review in a dialog.
 */
export function ReviewCard({
  review,
  className,
  expandable = false,
}: {
  review: Review
  className?: string
  expandable?: boolean
}) {
  const short = expandable ? shortenQuote(review.quote, reviewQuoteLimit) : null
  return (
    <figure
      className={className ? `rev glass ${className}` : "rev glass"}
      data-reveal="fade"
    >
      <span className={"stars"} aria-label={`${review.rating} stars`}>
        {"★".repeat(review.rating)}
      </span>
      <blockquote>{`“${short ?? review.quote}”`}</blockquote>
      {short && (
        <ReviewMore name={review.name}>
          <span className={styles.stars} aria-label={`${review.rating} stars`}>
            {"★".repeat(review.rating)}
          </span>
          <blockquote className={styles.quote}>
            {`“${review.quote.trim()}”`}
          </blockquote>
          <div className={styles.by}>
            <ReviewAvatar review={review} />
            <span>
              <b>{review.name}</b>
              {review.project}
            </span>
          </div>
        </ReviewMore>
      )}
      <figcaption>
        <ReviewAvatar review={review} />
        <span>
          <b>{review.name}</b>
          {review.project}
        </span>
      </figcaption>
    </figure>
  )
}
