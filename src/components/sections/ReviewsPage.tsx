import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { anchors, pages } from "@/config/routes"
import type { reviewSummary as ReviewSummary } from "@/mocks/reviews.mock"
import type {
  clientCountries as ClientCountries,
  reviewThemes as ReviewThemes,
} from "@/mocks/reviews.mock"
import { ClientMap } from "@/components/widgets/ClientMap"
import type { Review } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { ReviewCard } from "./ReviewCard"
import { Arrow, Check } from "./ServicePageParts"
import styles from "./ReviewsPage.module.css"
import shared from "./WorkPage.module.css"

const proof = [
  {
    title: "Our work",
    text: "The systems behind these reviews, with the results each one delivered.",
    href: pages.work,
    icon: "chart",
    tone: "p",
  },
  {
    title: "Case study",
    text: "Follow a full project, from first question to rollout.",
    href: pages.veloraCaseStudy,
    icon: "eye",
    tone: "s",
  },
  {
    title: "How we work",
    text: "Principles, engagement models and the team you would work with.",
    href: pages.company,
    icon: "users",
    tone: "t",
  },
] as const

export function ReviewsPage({
  reviews,
  summary,
  themes,
  clientMap,
}: {
  reviews: readonly Review[]
  summary: typeof ReviewSummary
  themes: typeof ReviewThemes
  clientMap: typeof ClientCountries
}) {
  const featured = reviews.find(({ featured }) => featured) ?? reviews[0]
  const byId = new Map(reviews.map((review) => [review.id, review]))
  const initials = reviews.slice(0, 4)

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      <section className={shared.hero} aria-labelledby="reviews-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Reviews</li>
            </ol>
          </nav>
          <div className={shared.heroGrid}>
            <div className={shared.heroCopy}>
              <span className="kick">Client reviews</span>
              <h1 id="reviews-title">
                Don’t take
                <br />
                our word for it.
                <br />
                <span>Take theirs.</span>
              </h1>
              <p>
                Business owners and teams across {summary.countries.length}{" "}
                countries rate their work with us {summary.average} out of 5.
                Here is what they say about working together.
              </p>
              <dl className={shared.heroStats}>
                <div>
                  <dt>{summary.average}★</dt>
                  <dd>average rating</dd>
                </div>
                <div>
                  <dt>{summary.count}</dt>
                  <dd>client reviews</dd>
                </div>
                <div>
                  <dt>{summary.countries.length}</dt>
                  <dd>countries</dd>
                </div>
              </dl>
              <div className={shared.actions}>
                <a className="btn pri lg" href="#all-reviews">
                  Read the reviews <Arrow />
                </a>
                <Link className="btn ghost lg" href={anchors.contact}>
                  Start a project
                </Link>
              </div>
            </div>

            <div className={styles.scoreWrap} data-reveal="fade">
              <div className={cn("glass", styles.score)}>
                <div className={styles.scoreTop}>
                  <b className={styles.scoreValue}>{summary.average}</b>
                  <div>
                    <span
                      className={styles.scoreStars}
                      aria-label={`${summary.average} out of 5 stars`}
                    >
                      ★★★★★
                    </span>
                    <span className={styles.scoreCount}>
                      from {summary.count} client reviews
                    </span>
                  </div>
                </div>
                <div className={styles.faces} aria-hidden="true">
                  {initials.map(({ id, name, tone }) => (
                    <span key={id} className={cn("av", `c-${tone}`)}>
                      {name.charAt(0).toUpperCase()}
                    </span>
                  ))}
                  <span className={styles.facesMore}>{summary.count}</span>
                </div>
                <ul className={styles.countries} aria-label="Client countries">
                  {summary.countries.map((country) => (
                    <li key={country}>{country}</li>
                  ))}
                </ul>
              </div>
              {featured && (
                <figure className={cn("glass", styles.snippet)}>
                  <span className={styles.snippetStars} aria-hidden="true">
                    ★★★★★
                  </span>
                  <blockquote>“{featured.quote}”</blockquote>
                  <figcaption>
                    — {featured.name}, {featured.project}
                  </figcaption>
                </figure>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        id="clients-map"
        className={cn("sec", styles.mapSection)}
        aria-labelledby="clients-map-title"
      >
        <div className="blob b-p" aria-hidden="true" />
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">Clients worldwide</span>
              <h2 id="clients-map-title">
                Trusted in {clientMap.countries.length} countries.
              </h2>
            </div>
            <p className="lede">
              Hover or tap a country to see how many clients we have worked with
              there, and what we usually build for them.
            </p>
          </div>
          <div data-reveal="fade">
            <ClientMap data={clientMap} />
          </div>
        </div>
      </section>

      <section
        className={cn("sec", styles.themesSection)}
        aria-labelledby="themes-title"
      >
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">What clients mention most</span>
              <h2 id="themes-title">Why teams keep coming back.</h2>
            </div>
            <p className="lede">
              The same four things come up again and again, in our clients’ own
              words.
            </p>
          </div>
          <ul className={styles.themes} data-reveal-group>
            {themes.map((theme, index) => {
              const review = byId.get(theme.reviewId)
              return (
                <li
                  key={theme.title}
                  className={cn("card glass", ["c-p", "c-s", "c-t"][index % 3])}
                  data-reveal="fade"
                >
                  <span className={styles.themeIcon}>
                    <ServiceIcon name={theme.icon} />
                  </span>
                  <h3>{theme.title}</h3>
                  <p>{theme.text}</p>
                  {review && (
                    <figure className={styles.themeQuote}>
                      <blockquote>“…{theme.excerpt}…”</blockquote>
                      <figcaption>{review.name}</figcaption>
                    </figure>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section
        id="all-reviews"
        className={cn("sec", styles.wallSection)}
        aria-labelledby="all-reviews-title"
      >
        <div className="blob b-t" aria-hidden="true" />
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">In their words</span>
              <h2 id="all-reviews-title">What clients say.</h2>
            </div>
            <p className="lede">
              Selected reviews from WordPress builds to AI chatbots and
              Discovery Sprints.
            </p>
          </div>
          <div className={styles.wall}>
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                className={cn(
                  styles.wallCard,
                  review.id === featured?.id && styles.wallFeatured,
                )}
              />
            ))}
          </div>
        </div>
      </section>

      <section
        className={cn("sec", styles.proofSection)}
        aria-labelledby="proof-title"
      >
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">See the proof</span>
              <h2 id="proof-title">The work behind the reviews.</h2>
            </div>
          </div>
          <ul className={cn("g3", styles.proof)}>
            {proof.map(({ title, text, href, icon, tone }) => (
              <li key={title}>
                <Link
                  className={cn("card glass", `c-${tone}`, styles.proofCard)}
                  href={href}
                >
                  <span className={styles.themeIcon}>
                    <ServiceIcon name={icon} />
                  </span>
                  <span className={styles.proofText}>
                    <b>{title}</b>
                    <span>{text}</span>
                  </span>
                  <span className={styles.go}>
                    <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec s-band" aria-labelledby="reviews-cta-title">
        <div className="wrap">
          <div className="band" data-reveal="fade">
            <div className="band-vid" aria-hidden="true" />
            <div className="band-in">
              <div>
                <span className="kick">Your project next</span>
                <h2 id="reviews-cta-title">
                  Let’s build something worth a five-star review.
                </h2>
                <p>
                  Tell us what you want to achieve. We reply within one business
                  day with honest, practical next steps.
                </p>
                <ul className="band-l">
                  {[
                    "Free 30-minute call",
                    "Fixed scope & price",
                    "You own the code",
                  ].map((item) => (
                    <li key={item}>
                      <Check /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <Link className="btn inv lg" href={anchors.contact}>
                Book a free consultation <Arrow />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
