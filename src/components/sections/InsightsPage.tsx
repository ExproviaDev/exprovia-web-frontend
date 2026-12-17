import Image from "next/image"
import Link from "next/link"
import { InsightsFilter } from "@/components/widgets/InsightsFilter"
import { anchors, paths } from "@/config/routes"
import { isRemote, sizedImage } from "@/utils/image"
import { shortenText } from "@/utils/shortenText"
import type { CursorPage, Insight, InsightCategory } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./InsightsPage.module.css"
import shared from "./WorkPage.module.css"
import { StatTiles } from "@/components/ui/StatTiles"

/** About how many characters of the featured excerpt show. */
const featuredExcerptLimit = 240

export function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  )
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
})

export function formatDate(iso: string) {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`))
}

const promises = [
  {
    title: "Grounded in delivery",
    text: "Every guide draws on the projects we build and run for clients.",
  },
  {
    title: "Plain English, real numbers",
    text: "No hype and no jargon. Just what it does, what it costs and how long it takes.",
  },
  {
    title: "Useful on Monday morning",
    text: "Each article ends with steps you can act on, whether or not you work with us.",
  },
] as const

export function InsightsPage({
  firstPage,
  featured,
  total,
  categories,
}: {
  /** The first page of all articles; the list fetches the rest. */
  firstPage: CursorPage<Insight>
  /** The Editor's pick, or the newest article. */
  featured?: Insight
  /** How many articles are published. */
  total: number
  /** Topics in admin order, with their article counts. */
  categories: readonly { id: InsightCategory; label: string; count: number }[]
}) {
  const topics = categories.filter(({ count }) => count > 0).length

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      <section className={shared.hero} aria-labelledby="insights-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Insights</li>
            </ol>
          </nav>
          <div className={shared.heroGrid}>
            <div className={shared.heroCopy}>
              <span className="kick">Insights and AI guides</span>
              <h1 id="insights-title">
                Clear thinking
                <br />
                on AI for
                <br />
                <span>real businesses.</span>
              </h1>
              <p>
                Practical guides, playbooks and project stories for business
                leaders who want results from AI, automation, web and mobile
                software, explained without the jargon.
              </p>
              <StatTiles
                items={[
                  {
                    value: total,
                    label: "in depth articles",
                    icon: "LuBookOpen",
                  },
                  { value: topics, label: "topics covered", icon: "LuTags" },
                  {
                    value: 0,
                    label: "paywalls",
                    icon: "LuBadgeCheck",
                  },
                ]}
              />
              <div className={shared.actions}>
                <a className="btn pri lg" href="#articles">
                  Browse articles <Arrow />
                </a>
                <Link className="btn ghost lg" href={anchors.contact}>
                  Ask an expert
                </Link>
              </div>
            </div>
            {featured && (
              <article
                className={cn("glass", styles.featured)}
                aria-labelledby="featured-title"
                data-reveal="fade"
              >
                <div className={styles.featuredMedia}>
                  {featured.cover && (
                    <Image
                      fill
                      preload
                      sizes="(max-width: 1100px) 92vw, 44vw"
                      src={sizedImage(featured.cover.src, 1200)}
                      unoptimized={isRemote(featured.cover.src)}
                      alt=""
                    />
                  )}
                  <span className={styles.featuredBadge}>
                    <i aria-hidden="true" /> Editor’s pick
                  </span>
                </div>
                <div className={styles.featuredBody}>
                  <div className={styles.metaRow}>
                    <span className={`pill c-${featured.tone}`}>
                      {featured.tag}
                    </span>
                    <span>{formatDate(featured.publishedAt)}</span>
                    {featured.readMinutes && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{featured.readMinutes} min read</span>
                      </>
                    )}
                  </div>
                  <h2 id="featured-title">
                    <Link href={paths.insight(featured.slug)}>
                      {featured.title}
                    </Link>
                  </h2>
                  {/* Shortened like the cards: "Read the guide" opens it. */}
                  <p>
                    {shortenText(featured.excerpt, featuredExcerptLimit) ??
                      featured.excerpt}
                  </p>
                  <span className={styles.readLink} aria-hidden="true">
                    Read the guide <Arrow />
                  </span>
                </div>
              </article>
            )}
          </div>
        </div>
      </section>

      <section
        className={cn("sec", styles.articles)}
        id="articles"
        aria-labelledby="articles-title"
      >
        <div className="blob b-t" aria-hidden="true" />
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">All articles</span>
              <h2 id="articles-title">Guides you can act on.</h2>
            </div>
            <p className="lede">
              Filter by topic. Each article explains one business decision
              clearly, with the costs, timelines and trade offs involved.
            </p>
          </div>
          {firstPage.items.length > 0 ? (
            <InsightsFilter
              filters={categories}
              total={total}
              initial={firstPage}
              featured={total > 1 ? featured?.slug : undefined}
              cardClassName={styles.card}
            />
          ) : (
            <p className="lede" role="status">
              New articles are on the way. Check back soon.
            </p>
          )}
        </div>
      </section>

      <section
        className={cn("sec", shared.measureSection)}
        id="ask"
        aria-labelledby="ask-title"
      >
        <div className="wrap">
          <div
            className={cn(shared.measure, shared.measureLight)}
            data-reveal="fade"
          >
            <div className={shared.measureCopy}>
              <span className={shared.measureEyebrow}>
                Have a question we have not covered?
              </span>
              <h2 id="ask-title">Get a straight answer from an engineer.</h2>
              <p>
                Tell us what you are trying to achieve. We will reply with an
                honest view of what AI, automation or a new app can do for you,
                what it would cost and where to start.
              </p>
              <Link className="btn pri" href={anchors.contact}>
                Ask our team <Arrow />
              </Link>
            </div>
            <ol className={shared.measureList}>
              {promises.map(({ title, text }, index) => (
                <li key={title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <b>{title}</b>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </main>
  )
}
