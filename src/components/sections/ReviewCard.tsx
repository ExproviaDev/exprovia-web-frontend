import type { Review } from "@/types/api.types"

/** The homepage review card. */
export function ReviewCard({
  review,
  className,
}: {
  review: Review
  className?: string
}) {
  return (
    <figure
      className={className ? `rev glass ${className}` : "rev glass"}
      data-reveal="fade"
    >
      <span className={"stars"} aria-label={`${review.rating} stars`}>
        {"★".repeat(review.rating)}
      </span>
      <blockquote>{`“${review.quote}”`}</blockquote>
      <figcaption>
        <span className={`av c-${review.tone}`}>
          {review.name.charAt(0).toUpperCase()}
        </span>
        <span>
          <b>{review.name}</b>
          {review.project}
        </span>
      </figcaption>
    </figure>
  )
}
