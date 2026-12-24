import Image from "next/image"
import Link from "next/link"
import { Fragment, type CSSProperties, type ReactNode } from "react"
import { preload } from "react-dom"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { JsonLd } from "@/components/ui/JsonLd"
import { cn } from "@/utils/cn"
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/utils/jsonLd"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ServiceSubnav } from "@/components/widgets/ServiceSubnav"
import type { SectionKey } from "@/schemas/servicePage.schema"
import type { IntegrationItem, ServiceDetail } from "@/types/api.types"
import { isRemote, sizedImage } from "@/utils/image"
import { sentenceName } from "@/utils/sentenceName"
import { ServiceExtraSection } from "./ServiceExtraSection"
import { ContentImage } from "@/components/ui/ContentImage"
import { HeroVideo } from "@/components/ui/HeroVideo"
import { MediaFrame } from "@/components/ui/MediaFrame"
import {
  Arrow,
  Check,
  columnsFor,
  Comparison,
  SectionHeading,
  SmartLink,
  tones,
} from "./ServicePageParts"
import styles from "./ServiceDetailPage.module.css"

const stepTones = ["c-p", "c-s", "c-t", "c-p"] as const

/**
 * Anchor id and default on-page navigation label of each built-in section.
 * Sections without a label only join the navigation when the content sets
 * `navLabel`.
 */
const builtInNav: Record<
  Exclude<SectionKey, "hero">,
  { id: string; label?: string }
> = {
  problems: { id: "overview" },
  useCases: { id: "use-cases", label: "Use cases" },
  features: { id: "features", label: "Features" },
  architecture: { id: "how-it-works", label: "How it works" },
  integrations: { id: "integrations", label: "Integrations" },
  process: { id: "process", label: "Process" },
  engagements: { id: "pricing", label: "Pricing" },
  trust: { id: "security" },
  faq: { id: "faq", label: "FAQ" },
}

/** On-page navigation entries for the sections this page actually renders. */
function navigationFor(service: ServiceDetail) {
  const entries: { id: string; label: string }[] = []
  const extrasAfter = (key: SectionKey) => {
    for (const block of service.extraSections)
      if (block.after === key && block.navLabel)
        entries.push({ id: block.id, label: block.navLabel })
  }
  extrasAfter("hero")
  for (const key of Object.keys(builtInNav) as (keyof typeof builtInNav)[]) {
    const content = service[key]
    const label = content?.navLabel ?? builtInNav[key].label
    if (content && label) entries.push({ id: builtInNav[key].id, label })
    extrasAfter(key)
  }
  return entries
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

/**
 * Grid span (out of 6 columns) for each integration group, so any number of
 * groups fills complete rows: rows of three, with rows of two absorbing the
 * remainder (five groups give 2 + 3, four give 2 + 2).
 */
function integrationSpans(count: number) {
  if (count === 1) return [6]
  const wide = count % 3 === 1 ? 4 : count % 3 === 2 ? 2 : 0
  return Array.from({ length: count }, (_, index) => (index < wide ? 3 : 2))
}

export function ServiceDetailPage({
  service,
  path,
  demo,
  categoryImage,
  category,
}: {
  service: ServiceDetail
  /** The page's own URL, /services/{category}/{service}. */
  path: string
  /** Interactive preview shown beside the hero copy. */
  demo?: ReactNode
  /** The category's dashboard picture, when the page has no image or demo. */
  categoryImage?: string
  /** The service's category page, shown in the breadcrumb. */
  category?: { name: string; path: string }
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
    faq,
    cta,
  } = service
  const navigation = navigationFor(service)
  const primary = hero.primary ?? cta
  // Beside the hero copy: the page's own video or picture, else its chat
  // demo, else its category's picture. `image` is the older picture field.
  // Each frame takes the shape of its picture (a video, of its poster).
  const heroPicture = hero.imageUrl
    ? { src: hero.imageUrl, alt: hero.imageAlt ?? hero.heading }
    : hero.image
  const heroPoster = hero.videoPoster && sizedImage(hero.videoPoster, 1300)
  // The poster is the first thing painted in the hero; fetch it early.
  if (hero.videoUrl && heroPoster) preload(heroPoster, { as: "image" })
  const heroAside = hero.videoUrl ? (
    <MediaFrame className={styles.heroImage} shapeOf={hero.videoPoster}>
      <HeroVideo
        src={hero.videoUrl}
        poster={heroPoster}
        label={hero.videoAlt ?? hero.heading}
      />
    </MediaFrame>
  ) : heroPicture ? (
    <MediaFrame className={styles.heroImage} shapeOf={heroPicture.src}>
      <Image
        fill
        preload
        sizes="(max-width: 1100px) 92vw, 560px"
        src={sizedImage(heroPicture.src, 1300)}
        alt={heroPicture.alt}
        unoptimized={isRemote(heroPicture.src)}
      />
    </MediaFrame>
  ) : (
    (demo ??
    (categoryImage && (
      <MediaFrame className={styles.heroVisual} shapeOf={categoryImage}>
        <ContentImage
          className={styles.heroVisualImage}
          src={categoryImage}
          sizes="(max-width: 1100px) 92vw, 560px"
          maxWidth={1300}
          preload
        />
      </MediaFrame>
    )))
  )

  /** Extra sections placed after the given built-in section. */
  const extrasAfter = (key: SectionKey) =>
    service.extraSections
      .filter((block) => block.after === key)
      .map((block) => <ServiceExtraSection key={block.id} block={block} />)

  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      {site.url && (
        <JsonLd
          data={[
            serviceJsonLd({
              name: service.title,
              serviceType: service.name,
              description: service.description,
              path,
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Services", path: pages.services },
              ...(category ? [category] : []),
              { name: service.name, path },
            ]),
            ...(faq ? [faqJsonLd(faq.items)] : []),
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
                <Link href={pages.services}>Services</Link>
              </li>
              <li aria-hidden="true">/</li>
              {category && (
                <>
                  <li>
                    <Link href={category.path}>{category.name}</Link>
                  </li>
                  <li aria-hidden="true">/</li>
                </>
              )}
              <li aria-current="page">{service.name}</li>
            </ol>
          </nav>
          <div className={cn(styles.heroGrid, !heroAside && styles.heroSolo)}>
            <div className={styles.heroCopy}>
              {hero.eyebrow && <span className="kick">{hero.eyebrow}</span>}
              <h1 id="service-title">{hero.heading}</h1>
              <p className={styles.heroIntro}>{hero.intro}</p>
              {hero.highlights.length > 0 && (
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
              )}
              <div className={styles.actions}>
                <SmartLink className="btn pri lg" href={primary.href}>
                  {primary.label} <Arrow diagonal />
                </SmartLink>
                {hero.secondary && (
                  <SmartLink
                    className="btn ghost lg"
                    href={hero.secondary.href}
                  >
                    {hero.secondary.label}
                  </SmartLink>
                )}
              </div>
            </div>
            {heroAside && <div className={styles.heroDemo}>{heroAside}</div>}
          </div>
          {facts.length > 0 && (
            <dl
              className={`${styles.facts} glass`}
              style={{ "--cols": columnsFor(facts.length, 4) } as CSSProperties}
            >
              {facts.map(({ value, label }) => (
                <div key={`${value}-${label}`}>
                  <dt>{value}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* On-page navigation */}
      {navigation.length > 0 && (
        <ServiceSubnav sections={navigation} cta={cta} />
      )}

      {extrasAfter("hero")}

      {/* Problems */}
      {problems && (
        <section
          id="overview"
          className={`sec ${styles.dotted}`}
          aria-labelledby="problems-title"
        >
          <div className="wrap">
            <SectionHeading id="problems-title" {...problems} />
            <Comparison
              styles={styles}
              labels={
                problems.labels ?? {
                  before: "Today",
                  after: `With ${site.name}`,
                }
              }
              items={problems.items}
            />
          </div>
        </section>
      )}
      {extrasAfter("problems")}

      {/* Use cases */}
      {useCases && (
        <section
          id="use-cases"
          className={`sec ${styles.lavender}`}
          aria-labelledby="use-cases-title"
        >
          <div className="blob b-p" />
          <div className="wrap">
            <SectionHeading id="use-cases-title" {...useCases} />
            <div className="g3 m-slide" data-reveal-group>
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
                    {examples.length > 0 && (
                      <ul
                        className={styles.tags}
                        aria-label={`${title} examples`}
                      >
                        {examples.map((example) => (
                          <li key={example}>{example}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ),
              )}
            </div>
          </div>
        </section>
      )}
      {extrasAfter("useCases")}

      {/* Features */}
      {features && (
        <section id="features" className="sec" aria-labelledby="features-title">
          <div className="wrap">
            <SectionHeading id="features-title" {...features} />
            <div
              className={styles.features}
              style={
                {
                  "--cols": columnsFor(features.items.length, 4),
                } as CSSProperties
              }
              data-reveal-group
            >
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
      )}
      {extrasAfter("features")}

      {/* How it works */}
      {architecture && (
        <section
          id="how-it-works"
          className={`sec ${styles.dark}`}
          aria-labelledby="architecture-title"
        >
          <div className="ai-bg" aria-hidden="true" />
          <div className="wrap">
            <SectionHeading id="architecture-title" {...architecture} />
            <ol
              className={`${styles.flow} m-slide`}
              style={
                {
                  "--cols": columnsFor(architecture.stages.length, 4),
                } as CSSProperties
              }
              data-reveal-group
            >
              {architecture.stages.map(({ label, title, items }) => (
                <li key={label} data-reveal="fade">
                  <small>{label}</small>
                  <h3>{title}</h3>
                  {items.length > 0 && (
                    <ul>
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
            {architecture.note && (
              <p className={styles.flowNote}>
                <span aria-hidden="true" className={styles.pulse} />
                {architecture.note}
              </p>
            )}
          </div>
        </section>
      )}
      {extrasAfter("architecture")}

      {/* Integrations */}
      {integrations && (
        <section
          id="integrations"
          className={`sec ${styles.peach}`}
          aria-labelledby="integrations-title"
        >
          <div className="wrap">
            <SectionHeading id="integrations-title" {...integrations} />
            <div className={`${styles.integrations} m-slide`} data-reveal-group>
              {integrations.groups.map(
                ({ title, icon, description, items }, index, groups) => (
                  <article
                    key={title}
                    className={`card glass ${styles.integrationGroup} ${tones[index % tones.length]}`}
                    style={
                      {
                        "--span": integrationSpans(groups.length)[index],
                      } as CSSProperties
                    }
                    data-reveal="fade"
                  >
                    <div className={styles.groupHead}>
                      <span className={styles.icon}>
                        <ServiceIcon name={icon} />
                      </span>
                      <div>
                        <h3>{title}</h3>
                        {description && <p>{description}</p>}
                      </div>
                    </div>
                    {items.length > 0 && (
                      <ul className={styles.tools}>
                        {items.map((item) => (
                          <li key={item.name}>
                            <IntegrationMark item={item} />
                            {item.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ),
              )}
            </div>
            {integrations.custom ? (
              <div className={styles.customTool} data-reveal="fade">
                <span className={styles.customIcon}>
                  <ServiceIcon name="connect" />
                </span>
                <div>
                  <h3>{integrations.custom.heading}</h3>
                  {(integrations.custom.description || integrations.note) && (
                    <p>
                      {[integrations.custom.description, integrations.note]
                        .filter(Boolean)
                        .join(" ")}
                    </p>
                  )}
                </div>
                <SmartLink
                  className="btn ghost"
                  href={integrations.custom.link.href}
                >
                  {integrations.custom.link.label} <Arrow />
                </SmartLink>
              </div>
            ) : (
              integrations.note && (
                <p className={styles.note}>{integrations.note}</p>
              )
            )}
          </div>
        </section>
      )}
      {extrasAfter("integrations")}

      {/* Process */}
      {process && <ProcessSection process={process} />}
      {extrasAfter("process")}

      {/* Engagement models */}
      {engagements && (
        <section
          id="pricing"
          className={`sec ${styles.lavender}`}
          aria-labelledby="pricing-title"
        >
          <div className="blob b-t" />
          <div className="wrap">
            <SectionHeading id="pricing-title" {...engagements} />
            <div
              className={`${styles.plans} m-slide`}
              style={
                {
                  "--cols": columnsFor(engagements.plans.length, 3),
                } as CSSProperties
              }
              data-reveal-group
            >
              {engagements.plans.map((plan) => {
                const planCta = plan.cta ?? cta
                return (
                  <article
                    key={plan.name}
                    className={cn(
                      styles.plan,
                      plan.featured ? styles.featured : "glass",
                    )}
                    data-reveal="fade"
                  >
                    <div className={styles.planHead}>
                      <h3>{plan.name}</h3>
                      {plan.badge && (
                        <span className={styles.badge}>{plan.badge}</span>
                      )}
                    </div>
                    <p className={styles.price}>{plan.price}</p>
                    {plan.timing && (
                      <p className={styles.planTiming}>{plan.timing}</p>
                    )}
                    {plan.description && (
                      <p className={styles.planDesc}>{plan.description}</p>
                    )}
                    {plan.includes.length > 0 && (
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
                    )}
                    <SmartLink
                      href={planCta.href}
                      className={cn("btn", plan.featured ? "inv" : "ghost")}
                    >
                      {planCta.label} <Arrow />
                    </SmartLink>
                  </article>
                )
              })}
            </div>
            {engagements.note && (
              <p className={styles.note}>{engagements.note}</p>
            )}
          </div>
        </section>
      )}
      {extrasAfter("engagements")}

      {/* Security and proof */}
      {(trust || proof) && (
        <section
          id="security"
          className={cn("sec", styles.security)}
          aria-labelledby={trust ? "trust-title" : "proof-title"}
        >
          <div className="wrap">
            {trust && (
              <div className={styles.trust}>
                <div className={styles.trustIntro} data-reveal="rise">
                  {trust.eyebrow && (
                    <span className="kick">{trust.eyebrow}</span>
                  )}
                  <h2 id="trust-title">{trust.heading}</h2>
                  {trust.intro && <p className="lede">{trust.intro}</p>}
                </div>
                <div
                  className={`${styles.trustGrid} m-slide`}
                  data-reveal-group
                >
                  {trust.items.map(({ icon, title, description }, i) => (
                    <div
                      key={title}
                      className={styles.trustCard}
                      data-reveal="fade"
                    >
                      <span className={styles.trustTop}>
                        <span className={styles.icon}>
                          <ServiceIcon name={icon} />
                        </span>
                        <span className={styles.trustNo} aria-hidden="true">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                      </span>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {proof && (
              <div
                className={cn(styles.proof, !trust && styles.blockFlush)}
                aria-labelledby="proof-title"
                role="region"
                data-reveal="fade"
              >
                <div>
                  {proof.eyebrow && (
                    <span className="kick">{proof.eyebrow}</span>
                  )}
                  <h2 id="proof-title">{proof.heading}</h2>
                  <p>{proof.description}</p>
                  {proof.points.length > 0 && (
                    <ul>
                      {proof.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <SmartLink href={proof.link.href} className="btn pri">
                  {proof.link.label} <Arrow />
                </SmartLink>
              </div>
            )}
          </div>
        </section>
      )}
      {extrasAfter("trust")}

      {/* FAQ */}
      {faq && (
        <section
          id="faq"
          className={`sec ${styles.dotted}`}
          aria-labelledby="service-faq-title"
        >
          <div className="wrap faq">
            <SectionHeading
              id="service-faq-title"
              eyebrow={faq.eyebrow ?? "FAQ"}
              heading={
                faq.heading ?? `Questions about ${sentenceName(service.name)}`
              }
              intro={
                faq.intro ??
                "Can’t find your answer? Ask our AI assistant or book a call."
              }
            />
            <div className="faq-l glass" data-reveal="fade">
              {faq.items.map(({ question, answer }, index) => (
                <details key={question} open={index === 0}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
      {extrasAfter("faq")}
    </main>
  )
}

/** Delivery plan: a week-by-week chart (when phases have weeks) and steps. */
function ProcessSection({
  process,
}: {
  process: NonNullable<ServiceDetail["process"]>
}) {
  const weeks = process.steps.flatMap(({ weeks }) => weeks ?? [])
  const hasTimeline = weeks.length > 0
  const totalWeeks = Math.max(1, ...weeks)
  const weekNumbers = Array.from(
    { length: totalWeeks },
    (_, index) => index + 1,
  )

  return (
    <section
      id="process"
      className={`sec ${styles.dotted}`}
      aria-labelledby="process-title"
    >
      <div className="wrap">
        <SectionHeading id="process-title" {...process} />
        {hasTimeline && (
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
                      className={cn(
                        styles.ganttBar,
                        weeks
                          ? stepTones[index % stepTones.length]
                          : styles.ganttOngoing,
                      )}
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
        )}

        <ol
          className={`${styles.steps} m-slide`}
          style={
            {
              "--cols": columnsFor(process.steps.length, 5),
            } as CSSProperties
          }
          data-reveal-group
        >
          {process.steps.map(
            (
              { title, icon, timing, weeks, description, deliverables },
              index,
            ) => (
              <li
                key={title}
                className={cn(
                  "card",
                  // Without a timeline, no step is "after launch".
                  weeks || !hasTimeline
                    ? `glass ${stepTones[index % stepTones.length]}`
                    : styles.stepOngoing,
                )}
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
                {deliverables.length > 0 && (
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
                )}
              </li>
            ),
          )}
        </ol>
      </div>
    </section>
  )
}
