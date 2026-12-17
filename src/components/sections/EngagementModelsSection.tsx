import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"
import { anchors } from "@/config/routes"
import { engagementModels, type EngagementIcon } from "@/content/company"
import type { Tone } from "@/types/api.types"
import styles from "./EngagementModels.module.css"

const icons: Record<EngagementIcon, ReactNode> = {
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.2" />
      <path d="M12 3V1M12 23v-2M3 12H1M23 12h-2" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1" />
      <circle cx="17.5" cy="9" r="2.5" />
      <path d="M17 14.2a4 4 0 0 1 4 3.9V19" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z" />
      <path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM5 16l.6 1.4L7 18l-1.4.6L5 20l-.6-1.4L3 18l1.4-.6z" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.4 3.1 8 7.5 9.5 4.4-1.5 7.5-5.1 7.5-9.5V6z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  addPerson: (
    <>
      <circle cx="10" cy="8" r="3.6" />
      <path d="M3 20v-.5a6 6 0 0 1 6-6h2a6 6 0 0 1 4 1.5" />
      <path d="M19 14v6M16 17h6" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 4.8-9 4.8-9-4.8z" />
      <path d="m3 12.2 9 4.8 9-4.8" />
      <path d="m3 16.6 9 4.8 9-4.8" />
    </>
  ),
}

/** Brand purple, orange and teal, the same tones the models use on /company. */
const toneColor: Record<Tone, string> = {
  p: "var(--palette-brand-purple)",
  s: "var(--palette-brand-orange)",
  t: "var(--palette-brand-teal)",
}

/** The homepage's engagement models: six cards that each lead to a call. */
export function EngagementModelsSection() {
  return (
    <section
      className={`sec ${styles.section}`}
      id={"engagement"}
      aria-labelledby={"h-ways"}
    >
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={styles.eyebrow}>
              <i aria-hidden="true" />
              {"Engagement models"}
            </span>
            <h2 id={"h-ways"}>
              {"Ways to "}
              <span className={styles.grad}>{"work with us"}</span>
            </h2>
          </div>
          <p className={"lede"}>
            {
              "Pick the model that fits your stage, budget and team. You can switch as your needs change."
            }
          </p>
        </div>
        <ul className={`${styles.grid} m-slide`} data-reveal-group>
          {engagementModels.map(({ title, text, tone, best, icon }, i) => (
            <li
              key={title}
              className={styles.card}
              style={{ "--a": toneColor[tone] } as CSSProperties}
              data-reveal="fade"
            >
              <span className={styles.num} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.ico} aria-hidden="true">
                <svg viewBox="0 0 24 24">{icons[icon]}</svg>
              </span>
              <h3>
                <Link className={styles.link} href={anchors.contact}>
                  {title}
                </Link>
              </h3>
              <p>{text}</p>
              <div className={styles.foot}>
                <span className={styles.best}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span className={"sr-only"}>{"Best for: "}</span>
                  {best}
                </span>
                <span className={styles.go} aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
