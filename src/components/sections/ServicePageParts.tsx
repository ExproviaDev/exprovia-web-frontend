import Link from "next/link"
import { ChatLink } from "@/components/widgets/ChatLink"
import type { ReactNode } from "react"

/** Card accent tones, cycled through a grid. */
export const tones = ["c-p", "c-s", "c-t"] as const

/**
 * Columns for a grid of `count` items, at most `max`. Prefers a column count
 * that divides the items evenly, so rows are not left with gaps.
 */
export function columnsFor(count: number, max: number) {
  if (count <= max) return Math.max(count, 1)
  for (let columns = max; columns > 1; columns--)
    if (count % columns === 0) return columns
  return max
}

export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={diagonal ? "M7 17 17 7M9 7h8v8" : "M4 12h15m-6-6 6 6-6 6"} />
    </svg>
  )
}

export function Check() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12l5 5L20 7" />
    </svg>
  )
}

/** Renders `href` as a same-page anchor, external link or Next.js link. */
/** A link that opens the site's AI chat instead of going anywhere. */
export const chatHref = "#chat"

export function SmartLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  // "#chat" opens the site's AI chat.
  if (href === chatHref)
    return <ChatLink className={className}>{children}</ChatLink>
  if (href.startsWith("#"))
    return (
      <a href={href} className={className}>
        {children}
      </a>
    )
  if (/^https?:\/\//.test(href))
    return (
      <a href={href} className={className} rel="noopener">
        {children}
      </a>
    )
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

/** Eyebrow, heading and intro shared by every service page section. */
export function SectionHeading({
  id,
  eyebrow,
  heading,
  intro,
}: {
  id: string
  eyebrow?: string
  heading: string
  intro?: string
}) {
  return (
    <div className="sh" data-reveal="rise">
      <div>
        {eyebrow && <span className="kick">{eyebrow}</span>}
        <h2 id={id}>{heading}</h2>
      </div>
      {intro && <p className="lede">{intro}</p>}
    </div>
  )
}

/** Before → after comparison rows, used by Problems and extra sections. */
export function Comparison({
  labels,
  items,
  styles,
}: {
  labels: { before: string; after: string }
  items: readonly { before: string; after: string }[]
  styles: Record<string, string>
}) {
  return (
    <div className={styles.compare} data-reveal="fade">
      <div className={styles.compareHead} aria-hidden="true">
        <span>{labels.before}</span>
        <span>{labels.after}</span>
      </div>
      <ul>
        {items.map(({ before, after }) => (
          <li key={before}>
            <p className={styles.before}>
              <span className="sr-only">{labels.before}: </span>
              {before}
            </p>
            <span className={styles.compareArrow} aria-hidden="true">
              <Arrow />
            </span>
            <p className={styles.after}>
              <span className="sr-only">{labels.after}: </span>
              <span className={styles.tick}>
                <Check />
              </span>
              {after}
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
