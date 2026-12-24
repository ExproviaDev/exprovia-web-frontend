import Link from "next/link"
import { CaseStudyList } from "@/components/widgets/CaseStudyList"
import { anchors } from "@/config/routes"
import type { CaseStudySummary, CursorPage } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./CaseStudiesPage.module.css"
import shared from "./WorkPage.module.css"
import { StatTiles } from "@/components/ui/StatTiles"
import { CARD_METRICS } from "./CaseStudyCard"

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
    title: "Discovery and requirements",
    text: "The business problem, the people affected and what the system needed to achieve.",
  },
  {
    title: "Strategy and planning",
    text: "The constraints, risks and success criteria agreed before any build began.",
  },
  {
    title: "Design and development",
    text: "The architecture, technology choices, user experience decisions and how the work was delivered.",
  },
  {
    title: "Quality and deployment",
    text: "Security, testing, performance and the path to a controlled launch.",
  },
  {
    title: "Delivery and impact",
    text: "The finished product and the measured results compared with the original baseline.",
  },
  {
    title: "Lessons and roadmap",
    text: "What we learned and where the product goes next.",
  },
] as const

/** The hero card: four of the six phases, in reading order. */
const storyPillars = [
  {
    title: "Discovery and requirements",
    text: "The business problem and the people affected",
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-4a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  },
  {
    title: "Strategy and planning",
    text: "Constraints, risks and success criteria",
    icon: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14",
  },
  {
    title: "Design and development",
    text: "Architecture, technology and delivery",
    icon: "m8 8-4 4 4 4m8-8 4 4-4 4m-5 3 2-14",
  },
  {
    title: "Delivery and impact",
    text: "The results against the baseline",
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
          <span>Inside a blueprint</span>
        </div>
        <div className={styles.panelHead}>
          <span>Inside every story</span>
          <b>From problem to proof.</b>
        </div>
        <ol className={styles.track} aria-label="What every blueprint covers">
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
          <b>Challenge to results</b>
          <small>in every story</small>
        </span>
      </div>
    </div>
  )
}

export function CaseStudiesPage({
  studies,
  firstPage,
}: {
  /** Every published case study, for the hero figures. */
  studies: readonly CaseStudySummary[]
  /** The first page of cards; "Load more" brings the rest. */
  firstPage: CursorPage<CaseStudySummary>
}) {
  // The outcomes the cards show.
  const resultCount = studies.reduce(
    (total, study) => total + Math.min(study.metrics.length, CARD_METRICS),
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
              <span className="kick">
                Solution blueprints, projects in practice
              </span>
              <h1 id="case-studies-title">
                Real challenges.
                <br />
                <span>Thoughtful solutions.</span>
              </h1>
              <p>
                Go behind the build. Each blueprint follows a common business
                problem from the first question through architecture and
                delivery to the results it is designed to achieve.
              </p>
              <StatTiles
                items={[
                  {
                    value: studies.length,
                    label:
                      studies.length === 1
                        ? "published blueprint"
                        : "published blueprints",
                    icon: "LuBriefcaseBusiness",
                  },
                  {
                    value: resultCount,
                    label: "target outcomes",
                    icon: "LuChartNoAxesColumnIncreasing",
                  },
                  {
                    value: storyPhases.length,
                    label: "phases in every blueprint",
                    icon: "LuLayers",
                  },
                ]}
              />
              <div className={shared.actions}>
                <a className="btn pri lg" href="#case-studies">
                  Browse blueprints <Arrow />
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
              <span className="kick">The blueprint library</span>
              <h2 id="all-case-studies-title">Browse all blueprints.</h2>
            </div>
            <p className="lede">
              Open any blueprint to see the goals, the engineering decisions and
              the results it is designed to deliver.
            </p>
          </div>
          {firstPage.items.length > 0 ? (
            <CaseStudyList initial={firstPage} total={studies.length} />
          ) : (
            <p className={styles.empty}>
              New blueprints and client case studies are on the way. Book a call
              and we will walk you through relevant projects.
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
              <span className="kick">Inside every blueprint</span>
              <h2 id="anatomy-title">From first question to roadmap.</h2>
            </div>
            <p className="lede">
              Every blueprint and case study follows the same six phases, so you
              can see how we think, not only what we shipped.
            </p>
          </div>
          <ol className={`${styles.phases} m-slide`} data-reveal-group>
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
