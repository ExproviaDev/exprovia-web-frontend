import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { anchors, pages } from "@/config/routes"
import { clientCountryCount } from "@/content/company"
import type {
  clientCountries as ClientCountries,
  reviewThemes as ReviewThemes,
} from "@/content/reviews"
import { ClientMap } from "@/components/widgets/ClientMap"
import type { CursorPage, Review, ReviewSummary } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { ReviewAvatar } from "./ReviewAvatar"
import { ReviewWall } from "./ReviewWall"
import { Arrow } from "./ServicePageParts"
import styles from "./ReviewsPage.module.css"
import shared from "./WorkPage.module.css"
import { StatTiles } from "@/components/ui/StatTiles"

const proof = [
  {
    title: "Our services",
    text: "The AI agents, automation, websites and stores behind these reviews.",
    href: pages.services,
    icon: "spark",
    tone: "p",
  },
  {
    title: "Case studies",
    text: "Follow full projects, from first question to rollout.",
    href: pages.caseStudies,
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
  firstPage,
  summary,
  countries,
  themes,
  clientMap,
}: {
  /** The first page of reviews; the wall fetches the rest. */
  firstPage: CursorPage<Review>
  /** Average and count from GET /reviews/summary; null hides them. */
  summary: ReviewSummary | null
  countries: readonly string[]
  themes: typeof ReviewThemes
  clientMap: typeof ClientCountries
}) {
  const reviews = firstPage.items
  const featured = reviews.find(({ featured }) => featured) ?? reviews[0]
  // The count is a whole number; anything else is not used as the total.
  const total =
    summary && /^\d+$/.test(summary.count) ? Number(summary.count) : undefined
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
                {summary
                  ? `Business owners and teams across ${clientCountryCount} countries rate working with us ${summary.average} out of 5. Here is what they say about working together.`
                  : `Business owners and teams across ${clientCountryCount} countries say what it is like to work with us.`}
              </p>
              <StatTiles
                items={[
                  ...(summary
                    ? [
                        {
                          value: `${summary.average}★`,
                          label: "average rating",
                          icon: "LuStar",
                          tone: "s" as const,
                        },
                        {
                          value: summary.count,
                          label: `client review${summary.count === "1" ? "" : "s"}`,
                          icon: "LuMessageSquareQuote",
                          tone: "p" as const,
                        },
                      ]
                    : []),
                  {
                    value: clientCountryCount,
                    label: "countries",
                    icon: "LuGlobe",
                    tone: "t",
                  },
                ]}
              />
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
                {summary && (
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
                        from {summary.count} client review
                        {summary.count === "1" ? "" : "s"}
                      </span>
                    </div>
                  </div>
                )}
                {(summary || initials.length > 0) && (
                  <div className={styles.faces} aria-hidden="true">
                    {initials.map((review) => (
                      <ReviewAvatar key={review.id} review={review} />
                    ))}
                    {summary && (
                      <span className={styles.facesMore}>{summary.count}</span>
                    )}
                  </div>
                )}
                <ul className={styles.countries} aria-label="Client countries">
                  {countries.map((country) => (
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
                    — {featured.name}
                    {featured.project && `, ${featured.project}`}
                  </figcaption>
                </figure>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Shown once the figures are confirmed (clientCountries.sample). */}
      {!clientMap.sample && (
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
                Hover or tap a country to see how many clients we have worked
                with there, and what we usually build for them.
              </p>
            </div>
            <div data-reveal="fade">
              <ClientMap data={clientMap} />
            </div>
          </div>
        </section>
      )}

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
          <ul className={`${styles.themes} m-slide`} data-reveal-group>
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
              Reviews from our clients, in their own words.
            </p>
          </div>
          {/* Long quotes are shortened, with "Learn more" for the full
              review; five rows show first, then three more at a time. */}
          <ReviewWall
            initial={firstPage}
            total={total}
            featuredId={featured?.id}
            featuredClassName={styles.wallFeatured}
          />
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
    </main>
  )
}
