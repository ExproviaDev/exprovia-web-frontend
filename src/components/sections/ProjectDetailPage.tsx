import Image from "next/image"
import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ServiceSubnav } from "@/components/widgets/ServiceSubnav"
import { anchors, pages, paths } from "@/config/routes"
import type { Project, ProjectPage } from "@/schemas/projectPage.schema"
import { cn } from "@/utils/cn"
import { ProjectStage } from "./ProjectStage"
import styles from "./ProjectDetailPage.module.css"
import svc from "./ServiceDetailPage.module.css"
import { Arrow, SectionHeading, SmartLink } from "./ServicePageParts"
import shared from "./WorkPage.module.css"

const consultation = {
  label: "Start a similar project",
  href: anchors.contact,
}

/** A screenshot in a browser frame, labelled with the client's name. */
function BrowserFrame({
  src,
  alt,
  label,
  sizes,
  priority = false,
}: {
  src: string
  alt: string
  label: string
  sizes: string
  priority?: boolean
}) {
  return (
    <div className={styles.browser}>
      <div className={styles.browserBar} aria-hidden="true">
        <span className={styles.browserDots}>
          <i />
          <i />
          <i />
        </span>
        <span className={styles.browserUrl}>{label}</span>
      </div>
      <div className={styles.shot}>
        <Image
          fill
          sizes={sizes}
          src={src}
          alt={alt}
          priority={priority}
          loading={priority ? undefined : "lazy"}
        />
      </div>
    </div>
  )
}

/** Initials for a testimonial without a photo. */
function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export function ProjectDetailPage({
  project,
  related,
}: {
  project: ProjectPage
  related: readonly Project[]
}) {
  const {
    hero,
    overview,
    highlights,
    gallery,
    process,
    results,
    techStack,
    testimonial,
    cta,
    sectionHeadings: headings,
  } = project
  const primary = cta ?? consultation
  const quoteName = testimonial?.name ?? project.client
  const stack =
    techStack.length > 0
      ? techStack
      : project.stack.length > 0
        ? [{ group: "Built with", items: project.stack }]
        : []
  const overviewParts = overview
    ? (
        [
          {
            key: "challenge",
            label: "The challenge",
            phase: "Problem",
            icon: "search",
            text: overview.challenge,
          },
          {
            key: "solution",
            label: "Our solution",
            phase: "Approach",
            icon: "spark",
            text: overview.solution,
          },
          {
            key: "outcome",
            label: "The outcome",
            phase: "Impact",
            icon: "chart",
            text: overview.outcome,
          },
        ] as const
      ).filter((part) => Boolean(part.text))
    : []
  const engagement = project.facts
    .filter(({ label }) => /timeline|duration|team/i.test(label))
    .map(({ value }) => value)
    .join(" · ")
  const leadResult = results[0]

  const navigation = [
    overviewParts.length > 0 && { id: "overview", label: "Overview" },
    results.length > 0 && { id: "results", label: "Results" },
    highlights && { id: "features", label: "Features" },
    gallery && { id: "gallery", label: "Screens" },
    process && { id: "process", label: "Process" },
    stack.length > 0 && { id: "stack", label: "Tech stack" },
  ].filter((item) => item !== false && item !== undefined)

  return (
    <main
      id="main"
      tabIndex={-1}
      className={cn(svc.page, shared.page, styles.page, `c-${project.tone}`)}
    >
      {/* ───────── hero ───────── */}
      <section className={shared.hero} aria-labelledby="project-title">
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
                <Link href={pages.work}>Work</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{project.client}</li>
            </ol>
          </nav>
          <div className={cn(shared.heroGrid, styles.heroGrid)}>
            <div className={shared.heroCopy}>
              <div className={styles.heroTags}>
                <span className={styles.client}>
                  <i aria-hidden="true" />
                  {project.client}
                </span>
                <span className="kick">{hero?.eyebrow ?? project.sector}</span>
              </div>
              <h1 id="project-title" className={styles.title}>
                {project.headline}
              </h1>
              <p>{hero?.intro ?? project.summary}</p>
              {project.services.length > 0 && (
                <ul className={styles.services} aria-label="What we did">
                  {project.services.map((service) => (
                    <li key={service}>{service}</li>
                  ))}
                </ul>
              )}
              <div className={shared.actions}>
                <SmartLink className="btn pri lg" href={primary.href}>
                  {primary.label} <Arrow />
                </SmartLink>
                {hero?.liveUrl ? (
                  <a
                    className="btn ghost lg"
                    href={hero.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit live site <Arrow diagonal />
                  </a>
                ) : project.story ? (
                  <SmartLink className="btn ghost lg" href={project.story.href}>
                    {project.story.label}
                  </SmartLink>
                ) : null}
              </div>
            </div>

            <div className={styles.heroVisual} data-reveal="fade">
              <div className={styles.halo} aria-hidden="true" />
              {hero?.cover ? (
                <BrowserFrame
                  src={hero.cover.src}
                  alt={hero.cover.alt}
                  label={project.client}
                  sizes="(max-width: 1100px) 100vw, 46vw"
                  priority
                />
              ) : (
                <div className={styles.heroStage}>
                  <ProjectStage project={project} />
                </div>
              )}
            </div>
          </div>

          {project.facts.length > 0 && (
            <dl className={styles.facts} data-reveal="fade">
              {project.facts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {navigation.length > 0 && (
        <ServiceSubnav sections={navigation} cta={primary} />
      )}

      {/* ───────── overview ───────── */}
      {overviewParts.length > 0 && (
        <section
          id="overview"
          className={cn("sec", styles.overviewSection)}
          aria-labelledby="overview-title"
        >
          <div className="wrap">
            <SectionHeading
              id="overview-title"
              eyebrow={overview?.eyebrow ?? "Overview"}
              heading={overview?.heading ?? "From problem to production."}
              intro={overview?.intro}
            />
            <ol className={styles.overview} data-reveal-group>
              {overviewParts.map(({ key, label, phase, icon, text }, index) => (
                <li
                  key={key}
                  className={cn(styles.story, styles[key])}
                  data-reveal="fade"
                >
                  <div className={styles.storyTop}>
                    <span className={styles.storyIcon}>
                      <ServiceIcon name={icon} />
                    </span>
                    <span className={styles.storyPhase}>
                      {String(index + 1).padStart(2, "0")}
                      <small>
                        {" "}
                        / {String(overviewParts.length).padStart(2, "0")}
                      </small>
                    </span>
                  </div>
                  <span className={styles.meter} aria-hidden="true">
                    {overviewParts.map((part, step) => (
                      <i key={part.key} data-on={step <= index || undefined} />
                    ))}
                  </span>
                  <span className={styles.storyKick}>{phase}</span>
                  <h3>{label}</h3>
                  <p>{text}</p>
                  {key === "challenge" && (
                    <div className={styles.storyFoot}>
                      <span className={styles.storyLabel}>The brief</span>
                      <span className={styles.storyValue}>
                        {project.client} · {project.sector}
                      </span>
                    </div>
                  )}
                  {key === "solution" && (
                    <div className={styles.storyFoot}>
                      <span className={styles.storyLabel}>
                        {engagement || "What we did"}
                      </span>
                      {project.services.length > 0 && (
                        <ul className={styles.storyChips}>
                          {project.services.slice(0, 3).map((service) => (
                            <li key={service}>{service}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                  {key === "outcome" && leadResult && (
                    <div className={styles.storyFoot}>
                      <span className={styles.storyLabel}>Headline result</span>
                      <span className={styles.storyResult}>
                        <b>{leadResult.value}</b>
                        {leadResult.label}
                      </span>
                    </div>
                  )}
                  {index < overviewParts.length - 1 && (
                    <span className={styles.storyNext} aria-hidden="true">
                      <Arrow />
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ───────── results ───────── */}
      {results.length > 0 && (
        <section
          id="results"
          className={cn("sec", styles.resultsSection)}
          aria-labelledby="results-title"
        >
          <div className="wrap">
            <div className={styles.resultsBand} data-reveal="fade">
              <div className={styles.resultsHead}>
                <span className={styles.resultsEyebrow}>
                  {headings?.results?.eyebrow ?? "The impact"}
                </span>
                <h2 id="results-title">
                  {headings?.results?.heading ?? "Results that mattered."}
                </h2>
                {headings?.results?.intro && <p>{headings.results.intro}</p>}
              </div>
              <dl className={styles.results}>
                {results.map(({ value, label, detail }) => (
                  <div key={label}>
                    <dt>{value}</dt>
                    <dd>
                      <b>{label}</b>
                      {detail && <span>{detail}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              {project.resultsNote && (
                <p className={styles.resultsNote}>{project.resultsNote}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ───────── features ───────── */}
      {highlights && (
        <section
          id="features"
          className={cn("sec", styles.tinted)}
          aria-labelledby="features-title"
        >
          <div className="wrap">
            <SectionHeading
              id="features-title"
              eyebrow={highlights.eyebrow ?? "What we built"}
              heading={highlights.heading ?? "The features doing the work."}
              intro={highlights.intro}
            />
            <ul
              className={cn(
                styles.features,
                highlights.items.length % 3 === 0
                  ? styles.featuresThree
                  : highlights.items.length % 2 === 0 && styles.featuresBento,
              )}
              data-reveal-group
            >
              {highlights.items.map(({ icon, title, description }, index) => (
                <li key={title} className="glass" data-reveal="fade">
                  <span className={styles.featureNo} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.featureIcon}>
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

      {/* ───────── gallery ───────── */}
      {gallery && (
        <section id="gallery" className="sec" aria-labelledby="gallery-title">
          <div className="wrap">
            <SectionHeading
              id="gallery-title"
              eyebrow={gallery.eyebrow ?? "Product screens"}
              heading={gallery.heading ?? "Inside the product."}
              intro={gallery.intro}
            />
            <ul className={styles.gallery} data-reveal-group>
              {gallery.items.map(({ src, alt, caption }, index) => (
                <li key={src} data-reveal="fade">
                  <figure>
                    <BrowserFrame
                      src={src}
                      alt={alt}
                      label={project.client}
                      sizes={
                        index === 0
                          ? "(max-width: 1100px) 100vw, 1200px"
                          : "(max-width: 760px) 100vw, 600px"
                      }
                    />
                    {caption && <figcaption>{caption}</figcaption>}
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ───────── process ───────── */}
      {process && (
        <section
          id="process"
          className={cn("sec", styles.tinted)}
          aria-labelledby="process-title"
        >
          <div className="wrap">
            <SectionHeading
              id="process-title"
              eyebrow={process.eyebrow ?? "How we delivered"}
              heading={process.heading ?? "From first call to live system."}
              intro={process.intro}
            />
            <ol className={styles.timeline} data-reveal-group>
              {process.steps.map(({ title, description, duration }, index) => (
                <li key={title} data-reveal="fade">
                  <span className={styles.dot} aria-hidden="true">
                    {index + 1}
                  </span>
                  <div className={cn("glass", styles.stepCard)}>
                    {duration && (
                      <span className={styles.duration}>{duration}</span>
                    )}
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ───────── stack ───────── */}
      {stack.length > 0 && (
        <section id="stack" className="sec" aria-labelledby="stack-title">
          <div className="wrap">
            <div className={styles.stackGrid}>
              <div className={styles.stackHead} data-reveal="rise">
                <span className="kick">
                  {headings?.techStack?.eyebrow ?? "Tech stack"}
                </span>
                <h2 id="stack-title">
                  {headings?.techStack?.heading ??
                    "Built on proven technology."}
                </h2>
                <p>
                  {headings?.techStack?.intro ?? (
                    <>
                      {stack.reduce((sum, { items }) => sum + items.length, 0)}{" "}
                      tools across {stack.length}{" "}
                      {stack.length === 1 ? "layer" : "layers"}, chosen for
                      speed now and easy upkeep later.
                    </>
                  )}
                </p>
              </div>
              <div className={cn("glass", styles.stack)} data-reveal="fade">
                {stack.map(({ group, items }, index) => (
                  <div key={group} className={styles.stackRow}>
                    <h3>
                      <span aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {group}
                    </h3>
                    <ul>
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ───────── testimonial ───────── */}
      {testimonial && (
        <section
          className={cn("sec", styles.quoteSection)}
          aria-label="Client feedback"
        >
          <div className="wrap">
            <figure className={styles.quote} data-reveal="fade">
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
                    {initials(quoteName)}
                  </span>
                )}
                <span>
                  <b>{quoteName}</b>
                  {testimonial.role && <small>{testimonial.role}</small>}
                </span>
              </figcaption>
            </figure>
          </div>
        </section>
      )}

      {/* ───────── more projects ───────── */}
      {related.length > 0 && (
        <section
          className={cn("sec", styles.tinted)}
          aria-labelledby="more-title"
        >
          <div className="wrap">
            <div className={styles.moreHead} data-reveal="rise">
              <div>
                <span className="kick">
                  {headings?.related?.eyebrow ?? "More work"}
                </span>
                <h2 id="more-title">
                  {headings?.related?.heading ?? "Other projects you may like."}
                </h2>
                {headings?.related?.intro && <p>{headings.related.intro}</p>}
              </div>
              <Link className="btn ghost" href={pages.work}>
                All projects <Arrow />
              </Link>
            </div>
            <ul className={styles.more} data-reveal-group>
              {related.map((item) => (
                <li key={item.id} data-reveal="fade">
                  <Link
                    className={cn("glass", styles.moreCard, `c-${item.tone}`)}
                    href={paths.project(item.id)}
                  >
                    <div className={styles.moreStage}>
                      <ProjectStage project={item} />
                    </div>
                    <div className={styles.moreBody}>
                      <span className={styles.moreSector}>{item.sector}</span>
                      <b>{item.client}</b>
                      <h3>{item.headline}</h3>
                      <span className={styles.moreLink}>
                        View project <Arrow />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  )
}
