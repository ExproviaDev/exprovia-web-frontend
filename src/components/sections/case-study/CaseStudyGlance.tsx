import type { CaseStudy } from "@/schemas/caseStudyPage.schema"
import styles from "./CaseStudyGlance.module.css"

/**
 * "The project at a glance", under the hero: the headline numbers as cards
 * (each with what it measures and its basis), then the project facts and
 * what was built. Left out when the study has none of these.
 */
export function CaseStudyGlance({ study }: { study: CaseStudy }) {
  const { metrics } = study
  const facts = study.hero.facts
  const chips = study.services.filter(
    (item, index, all) => all.indexOf(item) === index,
  )
  if (!metrics.length && !facts.length && !chips.length) return null
  const eyebrow = metrics.length
    ? study.demo
      ? "Modeled pilot results"
      : "Results"
    : "Project facts"

  return (
    <section className={styles.glance} aria-labelledby="case-glance-title">
      <div className="wrap">
        <span className="kick">{eyebrow}</span>
        <h2 id="case-glance-title" className={styles.title}>
          The project <span>at a glance</span>
        </h2>

        {metrics.length > 0 && (
          <ul className={styles.stats} data-count={Math.min(metrics.length, 4)}>
            {metrics.map(({ value, label, detail }) => (
              <li key={label}>
                <span className={styles.value}>{value}</span>
                <span className={styles.label}>{label}</span>
                {detail && <span className={styles.detail}>{detail}</span>}
              </li>
            ))}
          </ul>
        )}

        {facts.length > 0 && (
          <dl className={styles.facts} aria-label="Project facts">
            {facts.map(({ label, value }) => (
              <div key={label} data-wide={value.length > 34 || undefined}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {chips.length > 0 && (
          <ul className={styles.chips} aria-label="What was built">
            {chips.slice(0, 10).map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
