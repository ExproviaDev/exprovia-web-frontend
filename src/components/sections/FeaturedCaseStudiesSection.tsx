import Link from "next/link"
import { pages } from "@/config/routes"
import type { CaseStudySummary } from "@/types/api.types"
import { CaseStudyCard } from "./CaseStudyCard"
import list from "./CaseStudiesPage.module.css"
import styles from "./FeaturedCaseStudies.module.css"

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
 * Homepage "Case studies": the featured case studies from the API in a grid
 * of the same cards as /case-studies, and a button to all of them. Hidden
 * when the API has none.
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
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">Case studies</span>
            <h2 id="h-cases">Work our clients run every day</h2>
          </div>
          <p className="lede">
            The problem, the system we built and the results it delivers, from
            AI assistants to complete business platforms.
          </p>
        </div>

        <ul className={`${list.grid} ${styles.grid}`} data-reveal-group>
          {studies.map((study, index) => (
            <li key={study.slug}>
              <CaseStudyCard study={study} index={index} />
            </li>
          ))}
        </ul>

        <div className={styles.more} data-reveal="rise">
          <Link className={styles.all} href={pages.caseStudies}>
            <span>View all case studies</span>
            <span className={styles.allIcon}>
              <Arrow />
              <Arrow />
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
