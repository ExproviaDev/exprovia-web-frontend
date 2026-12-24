import Link from "next/link"
import { pages } from "@/config/routes"
import type { CaseStudySummary } from "@/types/api.types"
import { CaseStudyCard } from "../CaseStudyCard"
import list from "../CaseStudiesPage.module.css"
import styles from "./MoreCaseStudies.module.css"

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/**
 * The end of a case study page: two more case studies, as the cards on
 * /case-studies, and a link to all of them. Hidden when there are no others.
 */
export function MoreCaseStudies({
  studies,
}: {
  studies: readonly CaseStudySummary[]
}) {
  if (!studies.length) return null
  return (
    <section
      className={`sec ${styles.section}`}
      aria-labelledby="more-cases-title"
    >
      <div className="wrap">
        <div className="sh">
          <div>
            <span className="kick">Keep exploring</span>
            <h2 id="more-cases-title">
              More case <span className={styles.accent}>studies</span>
            </h2>
          </div>
          <Link className="btn pri" href={pages.caseStudies}>
            All case studies <Arrow />
          </Link>
        </div>
        <ul className={`${list.grid} ${styles.grid}`}>
          {studies.map((study, index) => (
            <li key={study.slug}>
              <CaseStudyCard study={study} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/**
 * The two studies after this one in the dashboard's order, going round to
 * the start, so each page points somewhere different.
 */
export function nextCaseStudies(
  all: readonly CaseStudySummary[],
  slug: string,
  count = 2,
): CaseStudySummary[] {
  const at = all.findIndex((study) => study.slug === slug)
  const others = [...all.slice(at + 1), ...all.slice(0, Math.max(at, 0))]
  return others.filter((study) => study.slug !== slug).slice(0, count)
}
