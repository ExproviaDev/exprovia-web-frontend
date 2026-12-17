import Image from "next/image"
import type { CSSProperties } from "react"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { techGroups, type TechGroup } from "@/content/technology"
import styles from "./TechnologyStackSection.module.css"

const accents: Record<TechGroup["accent"], string> = {
  P: "var(--P)",
  T: "var(--T)",
  // A deeper orange than --S, so icons and borders keep their contrast.
  S: "var(--palette-shade-bc4e24)",
}

/** The wide cards; the others take the rest of their row. */
const wide = new Set<string>(["ai", "data", "cloud"])

export function TechnologyStackSection() {
  return (
    <section className="sec s-stack" aria-labelledby="h-stack">
      <div className="blob b-p" />
      <div className="wrap">
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">Technology</span>
            <h2 id="h-stack">The technology behind our work</h2>
          </div>
          <p className="lede">
            We select tools for each project based on performance, cost and data
            privacy, never by habit.
          </p>
        </div>
        <div className={`${styles.grid} m-slide`} data-reveal-group>
          {techGroups.map(
            ({ id, name, description, icon, accent, art, tools }) => (
              <article
                className={styles.card}
                key={id}
                data-wide={wide.has(id) || undefined}
                data-reveal="fade"
                style={
                  {
                    "--accent": accents[accent],
                    "--art-x": `${art.column * 50}%`,
                    "--art-y": `${art.row * 100}%`,
                  } as CSSProperties
                }
              >
                <div className={styles.heading}>
                  <span className={styles.icon}>
                    <ServiceIcon name={icon} size={24} />
                  </span>
                  <div>
                    <h3>{name}</h3>
                    <p>{description}</p>
                  </div>
                </div>
                <div className={styles.illustration} aria-hidden="true" />
                <ul className={styles.chips}>
                  {tools.map((tool) => (
                    <li className={styles.chip} key={tool.name}>
                      {"logo" in tool ? (
                        <Image
                          src={`/icons/${tool.logo}.svg`}
                          alt=""
                          width={20}
                          height={20}
                          unoptimized
                        />
                      ) : (
                        <span className={styles.toolIcon} aria-hidden="true">
                          <ServiceIcon name={tool.icon} size={18} />
                        </span>
                      )}
                      {tool.name}
                    </li>
                  ))}
                </ul>
              </article>
            ),
          )}
        </div>
      </div>
    </section>
  )
}
