import Link from "next/link"
import { pages } from "@/config/routes"
import { getFeaturedReviews, getReviewSummary } from "@/services/contentService"
import { ReviewCard } from "./ReviewCard"
import { ReviewCarousel } from "./ReviewCarousel"
import styles from "./ReviewCarousel.module.css"

export async function TestimonialsSection() {
  // Only the featured reviews (at most six); /reviews shows them all.
  const [reviews, summary] = await Promise.all([
    getFeaturedReviews(),
    getReviewSummary(),
  ])
  // Hidden while there are none to show, e.g. when the API fails.
  if (reviews.length === 0) return null
  return (
    <section className={"sec s-rev"} id={"reviews"} aria-labelledby={"h-rev"}>
      <div className={"blob b-s"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Client reviews"}</span>
            <h2 id={"h-rev"}>{"Trusted by clients worldwide"}</h2>
          </div>
          {summary && (
            <p className={"lede"}>
              {`A ${summary.average} average rating across ${summary.count} verified review${summary.count === "1" ? "" : "s"}.`}
            </p>
          )}
        </div>
        <ReviewCarousel>
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} expandable />
          ))}
        </ReviewCarousel>
        <div className={styles.all}>
          <Link className="btn pri" href={pages.reviews}>
            View all reviews
          </Link>
        </div>
      </div>
    </section>
  )
}
