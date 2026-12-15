import Image from "next/image"
import { isRemote } from "@/utils/image"
import Link from "next/link"
import { anchors, paths } from "@/config/routes"
import type { CaseStudySummary } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./CaseStudiesPage.module.css"
import shared from "./WorkPage.module.css"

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

const tones = ["p", "s", "t"] as const

/** How every case study is structured, in reading order. */
const storyPhases = [
  {
    title: "Discovery & requirements",
    text: "The business problem, the people affected and what the system had to do.",
  },
  {
    title: "Strategy & planning",
    text: "Constraints, risks and the success criteria agreed before any build.",
  },
  {
    title: "Design & development",
    text: "Architecture, stack choices, UX decisions and how the work was delivered.",
  },
  {
    title: "Quality & deployment",
    text: "Security, testing, performance and the path to a controlled rollout.",
  },
  {
    title: "Delivery & impact",
    text: "The finished product and the measured results against the baseline.",
  },
  {
    title: "Lessons & roadmap",
    text: "What we learned and where the product goes next.",
  },
] as const

/** What readers get from the library as a whole, shown in the hero. */
const storyPillars = [
  {
    title: "Challenge",
    text: "The business problem and why it mattered",
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  },
  {
    title: "Approach",
    text: "The decisions, trade-offs and plan",
    icon: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14",
  },
  {
    title: "Build",
    text: "Architecture, stack and delivery",
    icon: "m8 8-4 4 4 4m8-8 4 4-4 4m-5 3 2-14",
  },
  {
    title: "Results",
    text: "Outcomes measured against a baseline",
    icon: "m3 17 6-6 4 4 8-8m0 0h-5m5 0v5",
  },
] as const

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  )
}

/** The hero's case-file panel: what every story covers, in order. */
function StoryVisual() {
  return (
    <div className={styles.visual} data-reveal="fade">
      <div className={styles.halo} aria-hidden="true" />
      <div className={styles.panel}>
        <div className={styles.panelBar} aria-hidden="true">
          <span className={styles.dots}>
            <i />
            <i />
            <i />
          </span>
          <span>Case study · anatomy</span>
        </div>
        <div className={styles.panelHead}>
          <span>Inside every story</span>
          <b>From problem to proof.</b>
        </div>
        <ol className={styles.track} aria-label="What every case study covers">
          {storyPillars.map(({ title, text, icon }, index) => (
            <li key={title}>
              <span className={styles.trackIcon}>
                <Icon path={icon} />
              </span>
              <div>
                <b>{title}</b>
                <span>{text}</span>
              </div>
              <span className={styles.trackStep} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
            </li>
          ))}
        </ol>
        <div className={styles.compare} aria-hidden="true">
          <div>
            <span>Before</span>
            <i />
          </div>
          <div>
            <span>After</span>
            <i />
          </div>
        </div>
      </div>
      <div className={cn(styles.chip, styles.chipTop)}>
        <span className={styles.chipDot} aria-hidden="true" />
        Real engineering decisions
      </div>
      <div className={cn(styles.chip, styles.chipBottom)}>
        <span className={styles.chipIcon} aria-hidden="true">
          <Icon path={storyPillars[3].icon} />
        </span>
        <span>
          <b>Measured</b>
          <small>against a baseline</small>
        </span>
      </div>
    </div>
  )
}

function ClockIcon() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2" />
    </svg>
  )
}

/** An up-right arrow drawn diagonally, so it never needs rotating. */
function DiagonalArrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  )
}

/**
 * A project showcase: the cover (ideally a 16:10 website screenshot) sits in
 * a browser frame on a tinted stage, above the client, delivery time,
 * headline, project tags and two headline results. No excerpt, so it reads as a portfolio piece, not a blog post.
 */
function CaseStudyCard({
  study,
  index,
}: {
  study: CaseStudySummary
  index: number
}) {
  const metrics = study.metrics.slice(0, 2)
  const tone = tones[index % tones.length]
  const services = study.services.slice(0, 2)

  return (
    <article className={cn(styles.card, `c-${tone}`)} data-reveal="fade">
      <Link
        className={styles.cardLink}
        href={paths.caseStudy(study.slug)}
        aria-label={`${study.client}: ${study.headline}`}
      >
        <div className={styles.stage}>
          <div className={styles.stageTop}>
            <span className={styles.caseNo}>
              Case {String(index + 1).padStart(2, "0")}
            </span>
            {study.demo && (
              <span className={styles.demoTag}>Demonstration project</span>
            )}
          </div>
          <div className={styles.browser} aria-hidden="true">
            <div className={styles.browserBar}>
              <span className={styles.browserDots}>
                <i />
                <i />
                <i />
              </span>
              <span className={styles.browserUrl}>{study.client}</span>
            </div>
            <div className={styles.shot}>
              <Image
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                src={study.cover.src}
                alt=""
                loading="lazy"
                unoptimized={isRemote(study.cover.src)}
              />
            </div>
          </div>
        </div>
        <div className={styles.body}>
          <div className={styles.meta}>
            <span className={styles.client}>
              <i aria-hidden="true" />
              {study.client}
            </span>
            {study.duration && (
              <span className={styles.duration}>
                <ClockIcon />
                {study.duration}
              </span>
            )}
          </div>
          <h3>{study.headline}</h3>
          {(study.industry || services.length > 0) && (
            <ul className={styles.tags} aria-label="Project details">
              {study.industry && (
                <li className={styles.industry}>{study.industry}</li>
              )}
              {services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          )}
          <div className={styles.cardFoot}>
            {metrics.length > 0 && (
              <dl className={styles.metrics}>
                {metrics.map((metric) => (
                  <div key={metric.label}>
                    <dt>{metric.value}</dt>
                    <dd>{metric.label}</dd>
                  </div>
                ))}
              </dl>
            )}
            {/* Two arrows: on hover one slides out and the other slides in. */}
            <span className={styles.go} aria-hidden="true">
              <DiagonalArrow />
              <DiagonalArrow />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}

export function CaseStudiesPage({
  studies,
}: {
  studies: readonly CaseStudySummary[]
}) {
  const resultCount = studies.reduce(
    (total, study) => total + study.metrics.length,
    0,
  )

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      <section className={shared.hero} aria-labelledby="case-studies-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Case studies</li>
            </ol>
          </nav>
          <div className={shared.heroGrid}>
            <div className={shared.heroCopy}>
              <span className="kick">Case studies · projects in practice</span>
              <h1 id="case-studies-title">
                Real challenges.
                <br />
                <span>Thoughtful solutions.</span>
              </h1>
              <p>
                Go behind the build. Each story follows a project from the first
                problem statement to architecture, delivery and the numbers we
                measured at the end.
              </p>
              <dl className={shared.heroStats}>
                <div>
                  <dt>{studies.length}</dt>
                  <dd>
                    {studies.length === 1
                      ? "published case study"
                      : "published case studies"}
                  </dd>
                </div>
                <div>
                  <dt>{resultCount}</dt>
                  <dd>measured results</dd>
                </div>
                <div>
                  <dt>{storyPhases.length}</dt>
                  <dd>phases in every story</dd>
                </div>
              </dl>
              <div className={shared.actions}>
                <a className="btn pri lg" href="#case-studies">
                  Browse case studies <Arrow />
                </a>
                <Link className="btn ghost lg" href={anchors.contact}>
                  Start a project
                </Link>
              </div>
            </div>
            <StoryVisual />
          </div>
        </div>
      </section>

      <section
        className={cn("sec", styles.studies)}
        id="case-studies"
        aria-labelledby="all-case-studies-title"
      >
        <div className="blob b-t" aria-hidden="true" />
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">The project library</span>
              <h2 id="all-case-studies-title">Browse all case studies.</h2>
            </div>
            <p className="lede">
              Open a story to see the goals, the engineering decisions and the
              results.
            </p>
          </div>
          {studies.length > 0 ? (
            <ul className={styles.grid} data-reveal-group>
              {studies.map((study, index) => (
                <li key={study.slug}>
                  <CaseStudyCard study={study} index={index} />
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>
              No case studies have been published yet. Please check back soon.
            </p>
          )}
        </div>
      </section>

      <section
        className={cn("sec", styles.anatomy)}
        id="inside-a-case-study"
        aria-labelledby="anatomy-title"
      >
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">Inside every story</span>
              <h2 id="anatomy-title">From first question to roadmap.</h2>
            </div>
            <p className="lede">
              Every case study is written in the same six phases, so you can see
              how we think, not only what we shipped.
            </p>
          </div>
          <ol className={styles.phases} data-reveal-group>
            {storyPhases.map(({ title, text }, index) => (
              <li
                key={title}
                className={cn("glass", `c-${tones[index % tones.length]}`)}
                data-reveal="fade"
              >
                <span className={styles.phaseNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  )
}
