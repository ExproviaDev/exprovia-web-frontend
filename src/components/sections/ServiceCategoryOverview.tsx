import type { ServiceCategoryDetails } from "@/schemas/serviceCategory.schema"
import { cn } from "@/utils/cn"
import styles from "./ServiceCategoryOverview.module.css"

const pad = (n: number) => String(n).padStart(2, "0")

function CheckIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

/**
 * The Overview below a category page's hero: a heading, topic chips and
 * "Right for you if" (sticky on wide screens) beside the introduction, what
 * the category helps with and how a project runs. Colours come from the
 * category's tone (--tc, --tt on <main>). Nothing renders without details.
 */
export function ServiceCategoryOverview({
  name,
  tags = [],
  details,
}: {
  name: string
  tags?: readonly string[]
  details?: ServiceCategoryDetails
}) {
  if (!details) return null
  const { title, accent, intro, fit, benefits, approach } = details

  return (
    <section
      id="overview"
      className={cn("sec", styles.section)}
      aria-labelledby="overview-title"
    >
      <div className="wrap">
        <div className={styles.layout}>
          <div className={styles.aside}>
            <div data-reveal="rise">
              <span className={cn("kick", styles.eyebrow)}>
                <span className={styles.dot} aria-hidden="true" />
                Overview
              </span>
              <h2 id="overview-title" className={styles.heading}>
                {title}
                {accent && (
                  <>
                    {" "}
                    <span className={styles.accent}>{accent}</span>
                  </>
                )}
              </h2>
            </div>

            {tags.length > 0 && (
              <ul className={styles.tags} aria-label={`${name} topics`}>
                {tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}

            {fit.length > 0 && (
              <div className={cn("glass", styles.fit)} data-reveal="fade">
                <h3 className={styles.label}>Right for you if</h3>
                <ul className={styles.checks}>
                  {fit.map((text) => (
                    <li key={text}>
                      <span aria-hidden="true">
                        <CheckIcon />
                      </span>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className={styles.main}>
            {intro.length > 0 && (
              <div className={styles.prose} data-reveal="fade">
                {intro.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
            )}

            {benefits.length > 0 && (
              <div>
                <h3 className={styles.subhead}>What {name} helps you do</h3>
                <ul className={styles.grid} data-reveal-group>
                  {benefits.map((item) => (
                    <li
                      key={item.title}
                      className={cn("glass", styles.item)}
                      data-reveal="fade"
                    >
                      <h4 className={styles.title}>{item.title}</h4>
                      <p className={styles.text}>{item.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {approach.length > 0 && (
              <div>
                <h3 className={styles.subhead}>How a project runs</h3>
                <ol className={styles.steps}>
                  {approach.map((step, index) => (
                    <li key={step.title} data-reveal="fade">
                      <span className={styles.num} aria-hidden="true">
                        {pad(index + 1)}
                      </span>
                      <div className={styles.stepBody}>
                        <h4 className={styles.title}>{step.title}</h4>
                        <p className={styles.text}>{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
