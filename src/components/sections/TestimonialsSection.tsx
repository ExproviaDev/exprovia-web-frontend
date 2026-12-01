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
          <figure className={"rev glass"} data-reveal="fade">
            <span className={"stars"} aria-label={"5 stars"}>
              {"★★★★★"}
            </span>
            <blockquote>
              {
                "“Great experience working with Nizam. He did an excellent job on my WordPress site, communicated clearly, and handled everything professionally.”"
              }
            </blockquote>
            <figcaption>
              <span className={"av c-p"}>{"A"}</span>
              <span>
                <b>{"analyst_bk"}</b>
                {"WordPress website"}
              </span>
            </figcaption>
          </figure>
          <figure className={"rev glass"} data-reveal="fade">
            <span className={"stars"} aria-label={"5 stars"}>
              {"★★★★★"}
            </span>
            <blockquote>
              {
                "“Project was delivered on time! He’s the best and would definitely be working and referring him out in the future!”"
              }
            </blockquote>
            <figcaption>
              <span className={"av c-s"}>{"C"}</span>
              <span>
                <b>{"corneliusrowell"}</b>
                {"Web application"}
              </span>
            </figcaption>
          </figure>
          <figure className={"rev glass"} data-reveal="fade">
            <span className={"stars"} aria-label={"5 stars"}>
              {"★★★★★"}
            </span>
            <blockquote>
              {
                "“Excellent service, complicated task and was very satisfied with the results. Would highly recommend.”"
              }
            </blockquote>
            <figcaption>
              <span className={"av c-t"}>{"M"}</span>
              <span>
                <b>{"midlandflooring"}</b>
                {"Business website"}
              </span>
            </figcaption>
          </figure>
          <figure className={"rev glass"} data-reveal="fade">
            <span className={"stars"} aria-label={"5 stars"}>
              {"★★★★★"}
            </span>
            <blockquote>
              {
                "“The AI chatbot now handles most of our customer questions overnight. Setup was smooth and the team explained every step clearly.”"
              }
            </blockquote>
            <figcaption>
              <span className={"av c-p"}>{"S"}</span>
              <span>
                <b>{"Sarah L."}</b>
                {"AI support chatbot"}
              </span>
            </figcaption>
          </figure>
          <figure className={"rev glass"} data-reveal="fade">
            <span className={"stars"} aria-label={"5 stars"}>
              {"★★★★★"}
            </span>
            <blockquote>
              {
                "“They rebuilt our store and added smart product search. Customers find what they want faster and our returns questions dropped a lot.”"
              }
            </blockquote>
            <figcaption>
              <span className={"av c-s"}>{"D"}</span>
              <span>
                <b>{"Daniel K."}</b>
                {"WooCommerce + AI search"}
              </span>
            </figcaption>
          </figure>
          <figure className={"rev glass"} data-reveal="fade">
            <span className={"stars"} aria-label={"5 stars"}>
              {"★★★★★"}
            </span>
            <blockquote>
              {
                "“Clear communication, honest advice and a working prototype in under two weeks. Exactly the partner we were looking for.”"
              }
            </blockquote>
            <figcaption>
              <span className={"av c-t"}>{"P"}</span>
              <span>
                <b>{"Priya M."}</b>
                {"AI Discovery Sprint"}
              </span>
            </figcaption>
          </figure>
        </ReviewCarousel>
        <div className={styles.all}>
          <a className="btn pri" href="#">
            View all reviews
          </a>
        </div>
      </div>
    </section>
  )
}
