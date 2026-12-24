import type { CSSProperties } from "react"
import Image from "next/image"
import Link from "next/link"
import { CasePanels } from "@/components/widgets/CasePanels"
import { pages, paths } from "@/config/routes"
import type { CaseStudySummary } from "@/types/api.types"
import { isRemote, sizedImage } from "@/utils/image"
import { HomeMore, HomeSectionHead } from "./HomeSectionHead"
import styles from "./FeaturedCaseStudies.module.css"

/** Each panel's accent, in turn: the site's purple, teal and orange. */
const ACCENTS = ["var(--P)", "var(--T)", "var(--S)"]
/** Most of the screen in the swipe row; a little over half the column on a desktop. */
const SIZES = "(max-width: 1100px) 86vw, (min-width: 1328px) 660px, 50vw"
const pad = (n: number) => String(n).padStart(2, "0")

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2" />
    </svg>
  )
}

function ResultsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />
    </svg>
  )
}

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/**
 * One case study: its cover on the left, whole, in the 4:3 frame covers are
 * made in (a cover of another shape sits in the middle over a blurred copy
 * of itself), and on the right the client, delivery time and industry, the
 * title, the summary, up to four results and the way in.
 */
function Panel({
  study,
  index,
  total,
}: {
  study: CaseStudySummary
  index: number
  total: number
}) {
  const titleId = `case-panel-${study.slug}`
  return (
    <article
      className={styles.panel}
      data-panel=""
      aria-labelledby={titleId}
      style={
        {
          "--a": ACCENTS[index % ACCENTS.length],
          "--i": index,
        } as CSSProperties
      }
    >
      <div className={styles.card} data-panel-card="">
        <div className={styles.media}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a tiny blurred copy, never shown sharp */}
          <img
            className={styles.fill}
            src={sizedImage(study.cover.src, 64)}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
          />
          <Image
            className={styles.pic}
            src={sizedImage(study.cover.src, 1600)}
            alt={study.cover.alt}
            fill
            sizes={SIZES}
            loading="lazy"
            unoptimized={isRemote(study.cover.src)}
          />
        </div>

        <div className={styles.body}>
          <div className={styles.text}>
            <p className={styles.kicker}>
              <span className={styles.client}>{study.client}</span>
              {study.duration && (
                <span className={styles.meta}>
                  <ClockIcon />
                  {study.duration}
                </span>
              )}
              {study.industry && (
                <span className={styles.meta}>{study.industry}</span>
              )}
              {study.demo && (
                <span className={styles.demo}>Demonstration project</span>
              )}
            </p>
            <h3 id={titleId} className={styles.title}>
              {study.headline}
            </h3>
            <p className={styles.desc}>{study.summary}</p>

            {study.metrics.length > 0 && (
              <dl className={styles.stats}>
                {study.metrics.slice(0, 4).map((metric) => (
                  <div key={metric.label}>
                    <dt>{metric.label}</dt>
                    <dd>{metric.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className={styles.foot}>
              <Link
                href={paths.caseStudy(study.slug)}
                className={`btn pri sm ${styles.cta}`}
                aria-label={`Read the case study: ${study.headline}`}
              >
                Read the case study
                <Arrow />
              </Link>
              <span className={styles.badge}>
                <span className={styles.badgeIcon} aria-hidden="true">
                  <ResultsIcon />
                </span>
                <span className={styles.pos} aria-hidden="true">
                  <b>{pad(index + 1)}</b> / {pad(total)}
                </span>
                <span className={styles.srOnly}>
                  Case study {index + 1} of {total}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Darkens the panel while the next one slides over it (CasePanels). */}
        <span className={styles.shade} data-panel-shade="" aria-hidden="true" />
      </div>
    </article>
  )
}

/**
 * Homepage "Case studies": the featured case studies from the API, six at
 * most, as large panels. From 1101px they stack while the page scrolls, each
 * one sliding over the one before; below that they are a row to swipe
 * (CasePanels). Hidden when the API has none.
 */
export function FeaturedCaseStudiesSection({
  studies,
}: {
  studies: readonly CaseStudySummary[]
}) {
  if (!studies.length) return null
  return (
    <section
      className={`sec ${styles.section}`}
      id="case-studies"
      aria-labelledby="h-cases"
    >
      <div className="wrap">
        <HomeSectionHead
          id="h-cases"
          kick="Case studies"
          title="Real challenges,"
          accent="thoughtful solutions"
          lede="Go behind the build. Each story follows a project from the first problem to the architecture, the delivery and the results."
          href={pages.caseStudies}
          label="View all case studies"
        />
        <CasePanels
          label="Case studies"
          names={studies.map((study) => study.headline)}
        >
          {studies.map((study, index) => (
            <Panel
              key={study.slug}
              study={study}
              index={index}
              total={studies.length}
            />
          ))}
        </CasePanels>
        <HomeMore href={pages.caseStudies} label="View all case studies" />
      </div>
    </section>
  )
}
