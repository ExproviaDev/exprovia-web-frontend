import Link from "next/link"
import styles from "./HomeSections.module.css"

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

/** The button to every item of a homepage section. */
export function HomeAllLink({ href, label }: { href: string; label: string }) {
  return (
    <Link className={`btn pri ${styles.all}`} href={href}>
      <span>{label}</span>
      <span className={styles.allIcon}>
        <Arrow />
      </span>
    </Link>
  )
}

/**
 * The heading of the homepage Solutions, Case studies and Insights sections:
 * the label, the title with its accent, a sentence, and the button to every
 * item beside them on wide screens. Below 1024px the button is under the
 * section (HomeMore).
 */
export function HomeSectionHead({
  id,
  kick,
  title,
  accent,
  lede,
  href,
  label,
}: {
  id: string
  kick: string
  title: string
  accent: string
  lede: string
  href: string
  label: string
}) {
  return (
    <div className={styles.head} data-reveal="rise">
      <div className={styles.copy}>
        <span className="kick">{kick}</span>
        <h2 id={id} className={styles.title}>
          {title} <span>{accent}</span>
        </h2>
        <p className={styles.lede}>{lede}</p>
      </div>
      <div className={styles.side}>
        <HomeAllLink href={href} label={label} />
      </div>
    </div>
  )
}

/** The same button under the section, below 1024px. */
export function HomeMore({ href, label }: { href: string; label: string }) {
  return (
    <div className={styles.more}>
      <HomeAllLink href={href} label={label} />
    </div>
  )
}
