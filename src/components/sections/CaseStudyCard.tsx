import Image from "next/image"
import Link from "next/link"
import { paths } from "@/config/routes"
import type { CaseStudySummary } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { isRemote, sizedImage } from "@/utils/image"
import styles from "./CaseStudiesPage.module.css"

const tones = ["p", "s", "t"] as const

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
 * A project showcase: the cover fills the top of the card edge to edge, at
 * its own shape so all of it shows, above the client, delivery time,
 * headline, a two-line summary, project tags and two headline results.
 */
/** How many outcomes a card shows. */
export const CARD_METRICS = 2

export function CaseStudyCard({
  study,
  index,
}: {
  study: CaseStudySummary
  index: number
}) {
  const metrics = study.metrics.slice(0, CARD_METRICS)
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
          {/* The cover at its own shape (4:3 until it loads), so none of
              it is cut off and there is no empty band around it. */}
          <Image
            className={styles.shot}
            width={1600}
            height={1200}
            sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
            src={sizedImage(study.cover.src, 1000)}
            alt=""
            loading="lazy"
            unoptimized={isRemote(study.cover.src)}
          />
        </div>
        <div className={styles.body}>
          <div className={styles.meta}>
            <span className={styles.client}>
              <i aria-hidden="true" />
              {study.client}
            </span>
            <span className={styles.metaEnd}>
              {study.duration && (
                <span className={styles.duration}>
                  <ClockIcon />
                  {study.duration}
                </span>
              )}
              {study.demo && (
                <span className={styles.demoTag}>Demonstration project</span>
              )}
              <span className={styles.caseNo}>
                Case {String(index + 1).padStart(2, "0")}
              </span>
            </span>
          </div>
          <h3>{study.headline}</h3>
          {study.summary && <p className={styles.summary}>{study.summary}</p>}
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
