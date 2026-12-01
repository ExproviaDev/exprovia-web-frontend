"use client"

import { Children, useRef, useState, type ReactNode } from "react"
import styles from "./ReviewCarousel.module.css"

export function ReviewCarousel({ children }: { children: ReactNode }) {
  const count = Children.count(children)
  const track = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  function select(index: number) {
    const row = track.current
    const slide = row?.children[index]
    if (!row || !slide) return
    const left =
      row.scrollLeft +
      slide.getBoundingClientRect().left -
      row.getBoundingClientRect().left
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    row.scrollTo({ left, behavior: reduce ? "instant" : "smooth" })
  }

  return (
    <>
      <div
        id="review-slides"
        ref={track}
        className={`g3 ${styles.track}`}
        data-reveal-group
        onScroll={(event) => {
          const row = event.currentTarget
          const first = row.children[0]
          const second = row.children[1]
          if (!first || !second) return
          const stride =
            second.getBoundingClientRect().left -
            first.getBoundingClientRect().left
          if (stride > 0)
            setActive(
              Math.min(
                count - 1,
                Math.max(0, Math.round(row.scrollLeft / stride)),
              ),
            )
        }}
      >
        {children}
      </div>
      <div className={styles.controls} role="group" aria-label="Review slides">
        <button
          type="button"
          aria-label="Previous review"
          aria-controls="review-slides"
          disabled={active === 0}
          onClick={() => select(active - 1)}
        >
          ←
        </button>
        <span aria-live="polite">
          {active + 1} / {count}
        </span>
        <button
          type="button"
          aria-label="Next review"
          aria-controls="review-slides"
          disabled={active === count - 1}
          onClick={() => select(active + 1)}
        >
          →
        </button>
      </div>
    </>
  )
}
