import Link from "next/link"
import { pages } from "@/config/routes"
import { reviews } from "@/mocks/reviews.mock"
import { ReviewCard } from "./ReviewCard"
import { ReviewCarousel } from "./ReviewCarousel"
import styles from "./ReviewCarousel.module.css"

export function TestimonialsSection() {
  return (
    <section className={"sec s-rev"} id={"reviews"} aria-labelledby={"h-rev"}>
      <div className={"blob b-s"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Client reviews"}</span>
            <h2 id={"h-rev"}>{"What clients say"}</h2>
          </div>
          <p className={"lede"}>{"4.9 average across 593+ reviews."}</p>
        </div>
        <ReviewCarousel>
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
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
