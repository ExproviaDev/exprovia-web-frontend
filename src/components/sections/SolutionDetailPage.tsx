import Link from "next/link"
import { ServiceIcon, type IconName } from "@/components/ui/ServiceIcon"
import Image from "next/image"
import { ChatLink } from "@/components/widgets/ChatLink"
import { SolutionDemo } from "@/components/widgets/SolutionDemo"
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
  icon: IconName
  tone: "p" | "s" | "t"
}

/** Initials for a testimonial without a photo. */
function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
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
  const {
    hero,
    challenges,
    capabilities,
    demo,
    process,
    results,
    testimonial,
    faqs,
    cta,
  } = solution
  const primary = cta.primary ?? consultation
  const navigation = [
    challenges && { id: "challenges", label: "Challenges" },
    capabilities && { id: "capabilities", label: "What we build" },
    demo && { id: "demo", label: "Live demo" },
    process && { id: "process", label: "How it works" },
    results && { id: "results", label: "Results" },
    faqs && { id: "faq", label: "FAQ" },
  ].filter((item) => !!item)

  return (
    <main
      id="main"
      tabIndex={-1}
      className={cn(svc.page, shared.page, styles.detailPage)}
    >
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
                  <ServiceIcon
                    name={solution.icon}
                    iconUrl={solution.iconUrl}
                    size={26}
                  />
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
            <div className={styles.split}>
              <div className={styles.splitHead} data-reveal="rise">
                <span className="kick">
                  {challenges.eyebrow ?? "The challenge"}
                </span>
                <h2 id="challenges-title">
                  {challenges.heading ?? "What gets in the way today."}
                </h2>
                <p>
                  {challenges.intro ??
                    "Sound familiar? These are the problems we hear most often, and the ones this solution is built to remove."}
                </p>
                {capabilities && (
                  <a className={styles.jump} href="#capabilities">
                    See how we solve them <Arrow />
                  </a>
                )}
              </div>
              <ol className={cn("glass", styles.pains)} data-reveal="fade">
                {challenges.items.map(({ title, description }, index) => (
                  <li key={title}>
                    <span className={styles.painNum}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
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
              className={cn(
                styles.caps,
                capabilities.items.length % 3 === 0
                  ? styles.capsThree
                  : capabilities.items.length % 2 === 0 && styles.capsBento,
              )}
              data-reveal-group
            >
              {capabilities.items.map(
                ({ icon, iconUrl, title, description }, index) => (
                  <li
                    key={title}
                    className={cn("glass", tones[index % tones.length])}
                    data-reveal="fade"
                  >
                    <span className={styles.capNo} aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className={styles.capIcon}>
                      <ServiceIcon name={icon} iconUrl={iconUrl} />
                    </span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </li>
                ),
              )}
            </ul>
          </div>
        </section>
      )}

      {demo && (
        <section id="demo" className="sec" aria-labelledby="demo-title">
          <div className="wrap">
            <div data-reveal="fade">
              <SolutionDemo
                name={solution.name}
                scenarios={demo.scenarios}
                heading={
                  <>
                    <span className="kick">{demo.eyebrow ?? "Live demo"}</span>
                    <h2 id="demo-title">{demo.heading ?? "See it working."}</h2>
                    <p>
                      {demo.intro ??
                        "Pick an example conversation and watch it play out."}
                    </p>
                  </>
                }
              />
            </div>
          </div>
        </section>
      )}

      {process && (
        <section
          id="process"
          className={cn("sec", styles.tinted)}
          aria-labelledby="process-title"
        >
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
            <div className={styles.impact} data-reveal="fade">
              <div className={styles.impactHead}>
                <div>
                  <span className={styles.impactEyebrow}>
                    {results.eyebrow ?? "Results"}
                  </span>
                  <h2 id="results-title">
                    {results.heading ?? "What you can expect."}
                  </h2>
                </div>
                {(results.intro ?? results.note) && (
                  <p>{results.intro ?? results.note}</p>
                )}
              </div>
              <dl className={styles.impactStats}>
                {results.items.map(({ value, label }) => (
                  <div key={label}>
                    <dt>{value}</dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
              {results.intro && results.note && (
                <p className={styles.impactNote}>{results.note}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {testimonial && (
        <section
          className={cn("sec", styles.quoteSection)}
          aria-label="Client feedback"
        >
          <div className="wrap">
            <figure
              className={cn(styles.quote, `c-${solution.tone}`)}
              data-reveal="fade"
            >
              <div className={styles.quoteBody}>
                <span className={styles.quoteMark} aria-hidden="true">
                  “
                </span>
                <blockquote>
                  <p>{testimonial.quote}</p>
                </blockquote>
                <figcaption>
                  {testimonial.avatar ? (
                    <Image
                      className={styles.avatar}
                      src={testimonial.avatar.src}
                      alt={testimonial.avatar.alt}
                      width={52}
                      height={52}
                    />
                  ) : (
                    <span className={styles.avatar} aria-hidden="true">
                      {initials(testimonial.name)}
                    </span>
                  )}
                  <span>
                    <b>{testimonial.name}</b>
                    <small>{testimonial.role}</small>
                  </span>
                </figcaption>
              </div>
              {testimonial.metric && (
                <div className={styles.quoteMetric}>
                  <b>{testimonial.metric.value}</b>
                  <span>{testimonial.metric.label}</span>
                </div>
              )}
            </figure>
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
                <ServiceIcon
                  name={solution.icon}
                  iconUrl={solution.iconUrl}
                  size={26}
                />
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
