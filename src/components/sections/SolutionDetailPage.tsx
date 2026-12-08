import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ChatLink } from "@/components/widgets/ChatLink"
import { ServiceSubnav } from "@/components/widgets/ServiceSubnav"
import { anchors, pages, paths } from "@/config/routes"
import type {
  SolutionGroup,
  SolutionPage,
  SolutionPageSummary,
} from "@/schemas/solutionPage.schema"
import { cn } from "@/utils/cn"
import {
  Arrow,
  Check,
  SectionHeading,
  SmartLink,
  columnsFor,
  tones,
} from "./ServicePageParts"
import svc from "./ServiceDetailPage.module.css"
import styles from "./SolutionsPage.module.css"
import shared from "./WorkPage.module.css"

/** A catalog service resolved for display. */
export type SolutionService = {
  id: string
  name: string
  summary: string
  href: string
  icon: Parameters<typeof ServiceIcon>[0]["name"]
  tone: "p" | "s" | "t"
}

const consultation = {
  label: "Book a free consultation",
  href: anchors.contact,
}

export function SolutionDetailPage({
  solution,
  services,
  related,
  groups,
}: {
  solution: SolutionPage
  services: readonly SolutionService[]
  related: readonly SolutionPageSummary[]
  groups: readonly SolutionGroup[]
}) {
  /** Badge for a solution: its group badge, then the group label. */
  const badgeFor = (groupId: string) => {
    const group = groups.find(({ id }) => id === groupId)
    return group?.badge ?? group?.label ?? "Solution"
  }
  const { hero, challenges, capabilities, process, results, faqs, cta } =
    solution
  const primary = cta.primary ?? consultation
  const navigation = [
    challenges && { id: "challenges", label: "Challenges" },
    capabilities && { id: "capabilities", label: "What we build" },
    process && { id: "process", label: "How it works" },
    results && { id: "results", label: "Results" },
    services.length > 0 && { id: "services", label: "Services" },
    faqs && { id: "faq", label: "FAQ" },
  ].filter((item) => !!item)

  return (
    <main id="main" tabIndex={-1} className={cn(svc.page, shared.page)}>
      <section className={shared.hero} aria-labelledby="solution-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={pages.solutions}>Solutions</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{solution.name}</li>
            </ol>
          </nav>
          <div className={shared.heroGrid}>
            <div className={shared.heroCopy}>
              <span className="kick">
                {hero.eyebrow ?? badgeFor(solution.group)}
              </span>
              <h1 id="solution-title" className={styles.detailTitle}>
                {hero.heading}
              </h1>
              <p>{hero.intro}</p>
              {hero.highlights.length > 0 && (
                <ul className={styles.highlights} aria-label="Highlights">
                  {hero.highlights.map((item) => (
                    <li key={item}>
                      <Check /> {item}
                    </li>
                  ))}
                </ul>
              )}
              <div className={shared.actions}>
                <SmartLink className="btn pri lg" href={primary.href}>
                  {primary.label} <Arrow />
                </SmartLink>
                {capabilities && (
                  <a className="btn ghost lg" href="#capabilities">
                    See what we build
                  </a>
                )}
              </div>
            </div>

            <aside
              className={cn("glass", `c-${solution.tone}`, styles.snapshot)}
              aria-label={`${solution.name} at a glance`}
              data-reveal="fade"
            >
              <div className={styles.snapHead}>
                <span className={styles.snapIcon}>
                  <ServiceIcon name={solution.icon} size={26} />
                </span>
                <div>
                  <span>{badgeFor(solution.group)}</span>
                  <b>{solution.name}</b>
                </div>
              </div>
              <p className={styles.snapSummary}>{solution.summary}</p>
              {hero.stats.length > 0 && (
                <dl className={styles.snapStats}>
                  {hero.stats.slice(0, 4).map(({ value, label }) => (
                    <div key={label}>
                      <dt>{value}</dt>
                      <dd>{label}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {services.length > 0 && (
                <div className={styles.snapServices}>
                  <span>Built with</span>
                  <ul>
                    {services.slice(0, 4).map(({ id, name }) => (
                      <li key={id}>{name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      {navigation.length > 0 && (
        <ServiceSubnav sections={navigation} cta={primary} />
      )}

      {challenges && (
        <section
          id="challenges"
          className="sec"
          aria-labelledby="challenges-title"
        >
          <div className="wrap">
            <SectionHeading
              id="challenges-title"
              eyebrow={challenges.eyebrow ?? "The challenge"}
              heading={challenges.heading ?? "What gets in the way today."}
              intro={challenges.intro}
            />
            <ol
              className={styles.challenges}
              style={{
                gridTemplateColumns: `repeat(${columnsFor(challenges.items.length, 3)}, minmax(0, 1fr))`,
              }}
              data-reveal-group
            >
              {challenges.items.map(({ title, description }, index) => (
                <li
                  key={title}
                  className={cn("card glass", tones[index % tones.length])}
                  data-reveal="fade"
                >
                  <span className={styles.num}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {capabilities && (
        <section
          id="capabilities"
          className={cn("sec", styles.tinted)}
          aria-labelledby="capabilities-title"
        >
          <div className="blob b-t" aria-hidden="true" />
          <div className="wrap">
            <SectionHeading
              id="capabilities-title"
              eyebrow={capabilities.eyebrow ?? "What we build"}
              heading={
                capabilities.heading ?? "Everything you need, working together."
              }
              intro={capabilities.intro}
            />
            <ul
              className={styles.capabilities}
              style={{
                gridTemplateColumns: `repeat(${columnsFor(capabilities.items.length, 4)}, minmax(0, 1fr))`,
              }}
              data-reveal-group
            >
              {capabilities.items.map(({ icon, title, description }, index) => (
                <li
                  key={title}
                  className={cn("card glass", tones[index % tones.length])}
                  data-reveal="fade"
                >
                  <span className={styles.capIcon}>
                    <ServiceIcon name={icon} />
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {process && (
        <section id="process" className="sec" aria-labelledby="process-title">
          <div className="wrap">
            <SectionHeading
              id="process-title"
              eyebrow={process.eyebrow ?? "How it works"}
              heading={process.heading ?? "From first call to a live system."}
              intro={process.intro}
            />
            <ol className={styles.steps} data-reveal-group>
              {process.steps.map(({ title, description, duration }, index) => (
                <li key={title} data-reveal="fade">
                  <div className={styles.stepTop}>
                    <span className={styles.stepNum}>{index + 1}</span>
                    {duration && <em>{duration}</em>}
                  </div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {results && (
        <section id="results" className="sec" aria-labelledby="results-title">
          <div className="wrap">
            <div
              className={cn(shared.measure, styles.results)}
              data-reveal="fade"
            >
              <div className={shared.measureCopy}>
                <span className={shared.measureEyebrow}>
                  <i aria-hidden="true" /> {results.eyebrow ?? "Results"}
                </span>
                <h2 id="results-title">
                  {results.heading ?? "What you can expect."}
                </h2>
                {results.intro && <p>{results.intro}</p>}
                {results.note && (
                  <p className={styles.resultsNote}>{results.note}</p>
                )}
              </div>
              <dl className={styles.resultStats}>
                {results.items.map(({ value, label }) => (
                  <div key={label}>
                    <dt>{value}</dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      )}

      {services.length > 0 && (
        <section
          id="services"
          className={cn("sec", styles.tinted)}
          aria-labelledby="services-title"
        >
          <div className="wrap">
            <SectionHeading
              id="services-title"
              eyebrow="Services involved"
              heading="The services behind this solution."
              intro="Each one can also be scoped on its own. Open a service to see what it includes."
            />
            <ul className={cn("g3", styles.linkGrid)}>
              {services.map(({ id, name, summary, href, icon, tone }) => (
                <li key={id}>
                  <Link
                    className={cn("card glass", `c-${tone}`, styles.linkCard)}
                    href={href}
                  >
                    <span className={styles.capIcon}>
                      <ServiceIcon name={icon} />
                    </span>
                    <span className={styles.linkText}>
                      <b>{name}</b>
                      <span>{summary}</span>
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
      )}

      {faqs && (
        <section
          id="faq"
          className="sec s-faq"
          aria-labelledby="solution-faq-title"
        >
          <div className="wrap faq">
            <SectionHeading
              id="solution-faq-title"
              eyebrow={faqs.eyebrow ?? "FAQ"}
              heading={faqs.heading ?? "Common questions"}
              intro={
                faqs.intro ??
                "Can’t find your answer? Ask our AI assistant or book a call."
              }
            />
            <div className="faq-l glass" data-reveal="fade">
              {faqs.items.map(({ question, answer }, index) => (
                <details key={question} open={index === 0}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* A light card, so it never reads as a copy of the footer's dark band. */}
      <section
        className={cn("sec", styles.ctaSection)}
        aria-labelledby="solution-cta-title"
      >
        <div className="wrap">
          <div
            className={cn("glass", `c-${solution.tone}`, styles.cta)}
            data-reveal="fade"
          >
            <div className={styles.ctaCopy}>
              <span className={styles.ctaIcon}>
                <ServiceIcon name={solution.icon} size={26} />
              </span>
              <span className={styles.ctaEyebrow}>{solution.name}</span>
              <h2 id="solution-cta-title">{cta.heading}</h2>
              <p>{cta.text}</p>
              {cta.highlights.length > 0 && (
                <ul className={styles.ctaList}>
                  {cta.highlights.map((item) => (
                    <li key={item}>
                      <Check /> {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className={styles.ctaActions}>
              <SmartLink className="btn pri lg" href={primary.href}>
                {primary.label} <Arrow />
              </SmartLink>
              <ChatLink className="btn ghost lg">Ask our AI</ChatLink>
              <small>
                <i aria-hidden="true" /> We reply within one business day
              </small>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section
          className={cn("sec", styles.tinted)}
          aria-labelledby="related-title"
        >
          <div className="wrap">
            <div className="sh" data-reveal="rise">
              <div>
                <span className="kick">Related solutions</span>
                <h2 id="related-title">You might also need.</h2>
              </div>
              <Link className="btn ghost" href={pages.solutions}>
                All solutions <Arrow />
              </Link>
            </div>
            <div className="g3" data-reveal-group>
              {related.map((item) => (
                <Link
                  key={item.slug}
                  className={cn("ind glass", `c-${item.tone}`)}
                  data-reveal="fade"
                  href={paths.solution(item.slug)}
                >
                  <small className={styles.indGroup}>
                    {badgeFor(item.group)}
                  </small>
                  <b>{item.name}</b>
                  <span>{item.summary}</span>
                  <em>
                    <Arrow diagonal />
                  </em>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
