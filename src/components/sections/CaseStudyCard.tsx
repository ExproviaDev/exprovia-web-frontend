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
 * A project showcase: the cover (ideally a 16:10 website screenshot) sits in
 * a browser frame on a tinted stage, above the client, delivery time,
 * headline, project tags and two headline results. No excerpt, so it reads as a portfolio piece, not a blog post.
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
                src={sizedImage(study.cover.src, 800)}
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
