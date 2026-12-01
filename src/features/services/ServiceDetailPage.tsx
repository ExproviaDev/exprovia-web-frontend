import Image from "next/image"
import Link from "next/link"
import { Fragment, type CSSProperties, type ReactNode } from "react"
import { anchors } from "@/config/routes"
import { site } from "@/config/site"
import { JsonLd, organization } from "@/lib/structured-data"
import { ServiceIcon } from "./ServiceIcon"
import { ServiceSubnav } from "./ServiceSubnav"
import type { IntegrationItem, ServiceDetail } from "./types"
import styles from "./service-detail.module.css"

const tones = ["c-p", "c-s", "c-t"] as const
const stepTones = ["c-p", "c-s", "c-t", "c-p"] as const

const sections = [
  { id: "use-cases", label: "Use cases" },
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How it works" },
  { id: "integrations", label: "Integrations" },
  { id: "process", label: "Process" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
] as const

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={diagonal ? "M7 17 17 7M9 7h8v8" : "M4 12h15m-6-6 6 6-6 6"} />
    </svg>
  )
}

function Check() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12l5 5L20 7" />
    </svg>
  )
}

/** Renders `href` as a same-page anchor or a Next.js link. */
function SmartLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  return href.startsWith("#") ? (
    <a href={href} className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

/** Brand logo, generic glyph, or lettered badge for an integration. */
function IntegrationMark({ item }: { item: IntegrationItem }) {
  if (item.logo)
    return (
      <span className={styles.mark} aria-hidden="true">
        <Image
          src={`/icons/${item.logo}.svg`}
          alt=""
          width={22}
          height={22}
          unoptimized
        />
      </span>
    )
  if (item.icon)
    return (
      <span className={`${styles.mark} ${styles.markIcon}`} aria-hidden="true">
        <ServiceIcon name={item.icon} size={18} />
      </span>
    )
  return (
    <span className={`${styles.mark} ${styles.markLetter}`} aria-hidden="true">
      {item.name.charAt(0)}
    </span>
  )
}

function SectionHeading({
  id,
  eyebrow,
  heading,
  intro,
}: {
  id: string
  eyebrow: string
  heading: string
  intro: string
}) {
  return (
    <div className="sh" data-reveal="rise">
      <div>
        <span className="kick">{eyebrow}</span>
        <h2 id={id}>{heading}</h2>
      </div>
      <p className="lede">{intro}</p>
    </div>
  )
}

export function ServiceDetailPage({
  service,
  demo,
}: {
  service: ServiceDetail
  /** Interactive preview shown beside the hero copy. */
  demo?: ReactNode
}) {
  const {
    hero,
    facts,
    problems,
    useCases,
    features,
    architecture,
    integrations,
    process,
    engagements,
    trust,
    proof,
    faqs,
    cta,
  } = service
  const weeks = process.steps.flatMap(({ weeks }) => weeks ?? [])
  const totalWeeks = Math.max(1, ...weeks)
  const weekNumbers = Array.from(
    { length: totalWeeks },
    (_, index) => index + 1,
  )
  const canonical = site.url ? new URL(service.path, site.url).href : undefined

  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      {canonical && (
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "Service",
              name: service.title,
              serviceType: service.name,
              description: service.description,
              url: canonical,
              provider: { "@id": organization["@id"] },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { name: "Home", path: "/" },
                { name: "Services", path: anchors.services },
                { name: service.name, path: service.path },
              ].map(({ name, path }, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name,
                item: new URL(path, site.url).href,
              })),
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqs.map(({ question, answer }) => ({
                "@type": "Question",
                name: question,
                acceptedAnswer: { "@type": "Answer", text: answer },
              })),
            },
          ]}
        />
      )}

      {/* Hero */}
      <section className={styles.hero} aria-labelledby="service-title">
        <div className="blob b-p" />
        <div className="blob b-t" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={anchors.services}>Services</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{service.name}</li>
            </ol>
          </nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className="kick">{hero.eyebrow}</span>
              <h1 id="service-title">{hero.heading}</h1>
              <p className={styles.heroIntro}>{hero.intro}</p>
              <ul className={styles.highlights}>
                {hero.highlights.map((item) => (
                  <li key={item}>
                    <span className={styles.tick}>
                      <Check />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className={styles.actions}>
                <SmartLink className="btn pri lg" href={hero.primary.href}>
                  {hero.primary.label} <Arrow diagonal />
                </SmartLink>
                <SmartLink className="btn ghost lg" href={hero.secondary.href}>
                  {hero.secondary.label}
                </SmartLink>
              </div>
            </div>
            {demo && <div className={styles.heroDemo}>{demo}</div>}
          </div>
          <dl className={`${styles.facts} glass`}>
            {facts.map(({ value, label }) => (
              <div key={value}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* On-page navigation */}
      <ServiceSubnav sections={sections} cta={cta} />

      {/* Problems */}
      <section
        id="overview"
        className={`sec ${styles.dotted}`}
        aria-labelledby="problems-title"
      >
        <div className="wrap">
          <SectionHeading id="problems-title" {...problems} />
          <div className={styles.compare} data-reveal="fade">
            <div className={styles.compareHead} aria-hidden="true">
              <span>Without a chatbot</span>
              <span>With an Exprovia chatbot</span>
            </div>
            <ul>
              {problems.items.map(({ before, after }) => (
                <li key={before}>
                  <p className={styles.before}>
                    <span className="sr-only">Without a chatbot: </span>
                    {before}
                  </p>
                  <span className={styles.compareArrow} aria-hidden="true">
                    <Arrow />
                  </span>
                  <p className={styles.after}>
                    <span className="sr-only">With an Exprovia chatbot: </span>
                    <span className={styles.tick}>
                      <Check />
                    </span>
                    {after}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section
        id="use-cases"
        className={`sec ${styles.lavender}`}
        aria-labelledby="use-cases-title"
      >
        <div className="blob b-p" />
        <div className="wrap">
          <SectionHeading id="use-cases-title" {...useCases} />
          <div className="g3" data-reveal-group>
            {useCases.items.map(
              ({ icon, title, description, examples }, index) => (
                <article
                  key={title}
                  className={`card glass ${styles.useCase} ${tones[index % tones.length]}`}
                  data-reveal="fade"
                >
                  <span className={styles.icon}>
                    <ServiceIcon name={icon} />
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <ul className={styles.tags} aria-label={`${title} examples`}>
                    {examples.map((example) => (
                      <li key={example}>{example}</li>
                    ))}
                  </ul>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="sec" aria-labelledby="features-title">
        <div className="wrap">
          <SectionHeading id="features-title" {...features} />
          <div className={styles.features} data-reveal-group>
            {features.items.map(({ icon, title, description }, index) => (
              <article
                key={title}
                className={`${styles.feature} ${tones[index % tones.length]}`}
                data-reveal="fade"
              >
                <span className={styles.icon}>
                  <ServiceIcon name={icon} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className={`sec ${styles.dark}`}
        aria-labelledby="architecture-title"
      >
        <div className="ai-bg" aria-hidden="true" />
        <div className="wrap">
          <SectionHeading id="architecture-title" {...architecture} />
          <ol className={styles.flow} data-reveal-group>
            {architecture.stages.map(({ label, title, items }) => (
              <li key={label} data-reveal="fade">
                <small>{label}</small>
                <h3>{title}</h3>
                <ul>
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <p className={styles.flowNote}>
            <span aria-hidden="true" className={styles.pulse} />
            {architecture.note}
          </p>
        </div>
      </section>

      {/* Integrations */}
      <section
        id="integrations"
        className={`sec ${styles.peach}`}
        aria-labelledby="integrations-title"
      >
        <div className="wrap">
          <SectionHeading id="integrations-title" {...integrations} />
          <div className={styles.integrations} data-reveal-group>
            {integrations.groups.map(
              ({ title, icon, description, items }, index) => (
                <article
                  key={title}
                  className={`card glass ${styles.integrationGroup} ${tones[index % tones.length]}`}
                  data-reveal="fade"
                >
                  <div className={styles.groupHead}>
                    <span className={styles.icon}>
                      <ServiceIcon name={icon} />
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  </div>
                  <ul className={styles.tools}>
                    {items.map((item) => (
                      <li key={item.name}>
                        <IntegrationMark item={item} />
                        {item.name}
                      </li>
                    ))}
                  </ul>
                </article>
              ),
            )}
          </div>
          <div className={styles.customTool} data-reveal="fade">
            <span className={styles.customIcon}>
              <ServiceIcon name="connect" />
            </span>
            <div>
              <h3>{integrations.custom.heading}</h3>
              <p>
                {integrations.custom.description} {integrations.note}
              </p>
            </div>
            <SmartLink
              className="btn ghost"
              href={integrations.custom.link.href}
            >
              {integrations.custom.link.label} <Arrow />
            </SmartLink>
          </div>
        </div>
      </section>

      {/* Process */}
      <section
        id="process"
        className={`sec ${styles.dotted}`}
        aria-labelledby="process-title"
      >
        <div className="wrap">
          <SectionHeading id="process-title" {...process} />
          <figure
            className={`${styles.gantt} glass`}
            aria-label={`Typical delivery plan: ${process.steps
              .map(({ title, timing }) => `${title}, ${timing}`)
              .join("; ")}`}
            data-reveal="fade"
          >
            <figcaption aria-hidden="true">
              <strong>Typical delivery plan</strong>
              <span>
                <span className={styles.pulse} /> Live by week {totalWeeks}
              </span>
            </figcaption>
            <div className={styles.ganttScroll} aria-hidden="true">
              <div
                className={styles.ganttGrid}
                style={
                  {
                    "--weeks": totalWeeks,
                    "--rows": process.steps.length,
                  } as CSSProperties
                }
              >
                {weekNumbers.map((week) => (
                  <span
                    key={week}
                    className={styles.ganttCol}
                    style={{ gridColumn: week + 1 }}
                  >
                    Week {week}
                  </span>
                ))}
                <span
                  className={`${styles.ganttCol} ${styles.ganttAfter}`}
                  style={{ gridColumn: totalWeeks + 2 }}
                >
                  After launch
                </span>
                {process.steps.map(({ title, timing, weeks }, index) => (
                  <Fragment key={title}>
                    <span
                      className={styles.ganttLabel}
                      style={{ gridRow: index + 2 }}
                    >
                      <b>{String(index + 1).padStart(2, "0")}</b> {title}
                    </span>
                    <span
                      className={`${styles.ganttBar} ${weeks ? stepTones[index % stepTones.length] : styles.ganttOngoing}`}
                      style={{
                        gridRow: index + 2,
                        gridColumn: weeks
                          ? `${weeks[0] + 1} / ${weeks[1] + 2}`
                          : `${totalWeeks + 2} / ${totalWeeks + 3}`,
                      }}
                    >
                      {timing}
                    </span>
                  </Fragment>
                ))}
              </div>
            </div>
          </figure>

          <ol className={styles.steps} data-reveal-group>
            {process.steps.map(
              (
                { title, icon, timing, weeks, description, deliverables },
                index,
              ) => (
                <li
                  key={title}
                  className={`card ${weeks ? `glass ${stepTones[index % stepTones.length]}` : styles.stepOngoing}`}
                  data-reveal="fade"
                >
                  <div className={styles.stepHead}>
                    <span className={styles.icon}>
                      <ServiceIcon name={icon} />
                    </span>
                    <span className={styles.stepNo}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <span className={styles.timing}>{timing}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <div className={styles.youGet}>
                    <small>You get</small>
                    <ul aria-label={`${title} deliverables`}>
                      {deliverables.map((item) => (
                        <li key={item}>
                          <Check />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ),
            )}
          </ol>
        </div>
      </section>

      {/* Engagement models */}
      <section
        id="pricing"
        className={`sec ${styles.lavender}`}
        aria-labelledby="pricing-title"
      >
        <div className="blob b-t" />
        <div className="wrap">
          <SectionHeading id="pricing-title" {...engagements} />
          <div className={styles.plans} data-reveal-group>
            {engagements.plans.map((plan) => (
              <article
                key={plan.name}
                className={`${styles.plan} ${plan.featured ? styles.featured : "glass"}`}
                data-reveal="fade"
              >
                <div className={styles.planHead}>
                  <h3>{plan.name}</h3>
                  {plan.badge && (
                    <span className={styles.badge}>{plan.badge}</span>
                  )}
                </div>
                <p className={styles.price}>{plan.price}</p>
                <p className={styles.planTiming}>{plan.timing}</p>
                <p className={styles.planDesc}>{plan.description}</p>
                <ul>
                  {plan.includes.map((item) => (
                    <li key={item}>
                      <span className={styles.tick}>
                        <Check />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <SmartLink
                  href={plan.cta.href}
                  className={`btn ${plan.featured ? "inv" : "ghost"}`}
                >
                  {plan.cta.label} <Arrow />
                </SmartLink>
              </article>
            ))}
          </div>
          <p className={styles.note}>{engagements.note}</p>
        </div>
      </section>

      {/* Security */}
      <section id="security" className="sec" aria-labelledby="trust-title">
        <div className="wrap">
          <div className={styles.trust}>
            <div data-reveal="rise">
              <span className="kick">{trust.eyebrow}</span>
              <h2 id="trust-title">{trust.heading}</h2>
              <p className="lede">{trust.intro}</p>
            </div>
            <div className={styles.trustGrid} data-reveal-group>
              {trust.items.map(({ icon, title, description }) => (
                <div key={title} data-reveal="fade">
                  <span className={styles.icon}>
                    <ServiceIcon name={icon} />
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          </div>

          {proof && (
            <div
              className={styles.proof}
              aria-labelledby="proof-title"
              role="region"
              data-reveal="fade"
            >
              <div>
                <span className="kick">{proof.eyebrow}</span>
                <h2 id="proof-title">{proof.heading}</h2>
                <p>{proof.description}</p>
                <ul>
                  {proof.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              <Link href={proof.link.href} className="btn pri">
                {proof.link.label} <Arrow />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className={`sec ${styles.dotted}`}
        aria-labelledby="service-faq-title"
      >
        <div className="wrap faq">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">FAQ</span>
              <h2 id="service-faq-title">
                Questions about {service.name.toLowerCase()}
              </h2>
            </div>
            <p className="lede">
              Can&rsquo;t find your answer? Ask our AI assistant or book a call.
            </p>
          </div>
          <div className="faq-l glass" data-reveal="fade">
            {faqs.map(({ question, answer }, index) => (
              <details key={question} open={index === 0}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
