import type { Metadata } from "next"
import Link from "next/link"
import { ServiceIcon, type ServiceIconName } from "@/components/ui/ServiceIcon"
import { ChatLink } from "@/components/widgets/ChatLink"
import { RequestedPath } from "@/components/widgets/RequestedPath"
import { anchors, pages, paths } from "@/config/routes"
import { getInsights } from "@/services/contentService"
import { cn } from "@/utils/cn"
import styles from "@/components/sections/NotFoundPage.module.css"

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you requested could not be found.",
}

const destinations: readonly {
  title: string
  text: string
  href: string
  icon: ServiceIconName
  tone: "p" | "s" | "t"
}[] = [
  {
    title: "Services",
    text: "AI agents, automation, web and commerce builds.",
    href: pages.services,
    icon: "spark",
    tone: "p",
  },
  {
    title: "Our work",
    text: "Systems in production and the results they delivered.",
    href: pages.work,
    icon: "chart",
    tone: "s",
  },
  {
    title: "Insights",
    text: "Plain-English guides to AI for business owners.",
    href: pages.insights,
    icon: "book",
    tone: "t",
  },
  {
    title: "Company",
    text: "Who we are, how we work and ways to engage.",
    href: pages.company,
    icon: "users",
    tone: "p",
  },
  {
    title: "Case study",
    text: "A full project, from first question to rollout.",
    href: pages.veloraCaseStudy,
    icon: "eye",
    tone: "s",
  },
  {
    title: "Contact",
    text: "Book a free call or send us your project brief.",
    href: anchors.contact,
    icon: "mail",
    tone: "t",
  },
]

function Arrow() {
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

export default async function NotFound() {
  const recent = (await getInsights()).slice(0, 3)

  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <section className={styles.hero} aria-labelledby="nf-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <div className={styles.grid}>
            <div className={styles.copy}>
              <span className="kick">Error 404 · Page not found</span>
              <h1 id="nf-title">
                This page took
                <br />
                <span>a wrong turn.</span>
              </h1>
              <p>
                The link may be out of date, or the page may have moved. Let’s
                get you back on track: head home, pick a popular page below or
                ask our AI assistant to point you in the right direction.
              </p>
              <div className={styles.actions}>
                <Link className="btn pri lg" href="/">
                  Back to homepage <Arrow />
                </Link>
                <ChatLink className="btn ghost lg">Ask our AI</ChatLink>
              </div>
            </div>

            <div className={styles.visual} aria-hidden="true">
              <div className={cn("glass", styles.window)}>
                <div className={styles.bar}>
                  <span className={styles.dots}>
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={styles.url}>
                    <ServiceIcon name="lock" size={13} />
                    <span className={styles.urlText}>
                      exprovia.com
                      <b>
                        <RequestedPath />
                      </b>
                    </span>
                  </span>
                </div>
                <div className={styles.stage}>
                  <span className={styles.ring} />
                  <span className={cn(styles.ring, styles.ring2)} />
                  <span className={styles.orbit}>
                    <i />
                  </span>
                  <b className={styles.code}>404</b>
                </div>
                <ul className={styles.log}>
                  <li>
                    <span className={styles.bad}>●</span> Route not found
                  </li>
                  <li>
                    <span className={styles.ok}>●</span> Everything else is
                    running fine
                  </li>
                </ul>
              </div>
              <div className={cn("glass", styles.chip)}>
                <i /> Suggested: <b>/services</b>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className={cn("sec", styles.links)}
        aria-labelledby="nf-links-title"
      >
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="kick">Popular pages</span>
              <h2 id="nf-links-title">Where would you like to go?</h2>
            </div>
            <p className="lede">
              The pages most visitors are looking for, one click away.
            </p>
          </div>
          <ul className={cn("g3", styles.destinations)}>
            {destinations.map(({ title, text, href, icon, tone }) => (
              <li key={title}>
                <Link
                  className={cn("card glass", `c-${tone}`, styles.dest)}
                  href={href}
                >
                  <span className={styles.icon}>
                    <ServiceIcon name={icon} />
                  </span>
                  <span className={styles.destText}>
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

          {recent.length > 0 && (
            <div className={styles.recent}>
              <div className={styles.recentHead}>
                <b>Or start with a recent guide</b>
                <Link href={pages.insights}>
                  All insights <Arrow />
                </Link>
              </div>
              <ul>
                {recent.map((insight) => (
                  <li key={insight.slug}>
                    <Link href={paths.insight(insight.slug)}>
                      <span>{insight.title}</span>
                      <small>{insight.readMinutes} min read</small>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
