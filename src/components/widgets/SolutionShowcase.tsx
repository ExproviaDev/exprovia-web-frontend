"use client"

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react"
import styles from "@/components/sections/HomeSolutions.module.css"

export type ShowcaseItem = {
  slug: string
  /** The item in the list: a row on a desktop, a card in the swipe row below that. */
  card: ReactNode
  /** Its picture on the stage. */
  shot: ReactNode
  /** Its name, summary and button under the picture. */
  caption: ReactNode
}

const pad = (n: number) => String(n).padStart(2, "0")
/** From this many solutions the list is as tall as the stage. */
const FULL = 4
const WIDE = "(min-width: 1024px)"
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
/** How long the stage rests on a solution before it moves on by itself. */
const AUTO_EVERY = 5000

/** A plain mouse click or tap. The keyboard and screen readers click with no count (detail 0). */
const isPlainClick = (event: MouseEvent) =>
  event.detail > 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey

/**
 * Homepage "Solutions" on a desktop: the list on the left, and on the right a
 * stage with the picture and summary of the solution the pointer (or the
 * keyboard) is on. Only the highlight and the stage change, by fading: no row
 * moves, so nothing shifts under the pointer. Below 1024px the stage is
 * hidden and the list is a row of cards that swipes (CSS only).
 * Beside the stage a click on a row only shows its solution there; the
 * stage's button opens the page. A row is still a link for the keyboard and
 * screen readers (the stage repeats the list, so it is hidden from them and
 * its link is out of the tab order), for a new tab, and as a card on phones.
 *
 * Beside the stage it also moves on by itself, one solution every
 * AUTO_EVERY, after the last back to the first; the border of the row in
 * use is drawn round it meanwhile, at an even speed. It waits while the pointer is over the
 * list or the stage, while the keyboard focus is in the list, while it is off
 * screen or the tab is hidden, and never runs with reduced motion or below
 * 1024px.
 */
export function SolutionShowcase({ items }: { items: ShowcaseItem[] }) {
  const [active, setActive] = useState(0)
  const [running, setRunning] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const paint = useId()
  const count = items.length

  // Whether it may move on by itself now.
  useEffect(() => {
    const root = rootRef.current
    if (!root || count < 2) return
    const wide = window.matchMedia(WIDE)
    const reduced = window.matchMedia(REDUCED_MOTION)
    let visible = false
    let hovering = false
    let focused = false
    const check = () =>
      setRunning(
        wide.matches &&
          !reduced.matches &&
          visible &&
          !document.hidden &&
          !hovering &&
          !focused,
      )
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      hovering = true
      check()
    }
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      hovering = false
      check()
    }
    // Keyboard focus only: a row clicked with the mouse keeps the focus.
    const focus = () => {
      focused = root.querySelector(":focus-visible") !== null
      check()
    }
    const blur = (event: FocusEvent) => {
      focused =
        event.relatedTarget instanceof Node &&
        root.contains(event.relatedTarget) &&
        root.querySelector(":focus-visible") !== null
      check()
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting
        check()
      },
      { threshold: 0.4 },
    )
    seen.observe(root)
    root.addEventListener("pointerenter", enter)
    root.addEventListener("pointerleave", leave)
    root.addEventListener("focusin", focus)
    root.addEventListener("focusout", blur)
    document.addEventListener("visibilitychange", check)
    wide.addEventListener("change", check)
    reduced.addEventListener("change", check)
    return () => {
      seen.disconnect()
      root.removeEventListener("pointerenter", enter)
      root.removeEventListener("pointerleave", leave)
      root.removeEventListener("focusin", focus)
      root.removeEventListener("focusout", blur)
      document.removeEventListener("visibilitychange", check)
      wide.removeEventListener("change", check)
      reduced.removeEventListener("change", check)
    }
  }, [count])

  // The next one after AUTO_EVERY; a new solution (by hand too) starts the wait again.
  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(
      () => setActive((index) => (index + 1) % count),
      AUTO_EVERY,
    )
    return () => window.clearTimeout(timer)
  }, [running, active, count])

  return (
    <div
      ref={rootRef}
      className={styles.showcase}
      data-few={items.length < FULL || undefined}
      style={{ "--auto": `${AUTO_EVERY}ms` } as CSSProperties}
    >
      <ul className={styles.list}>
        {items.map((item, index) => (
          <li
            key={item.slug}
            className={styles.item}
            data-active={index === active || undefined}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setActive(index)
            }}
            onFocus={() => setActive(index)}
            // In the capture phase, so the link sees the click is taken.
            onClickCapture={(event) => {
              if (!isPlainClick(event) || !window.matchMedia(WIDE).matches)
                return
              event.preventDefault()
              setActive(index)
            }}
          >
            {item.card}
            {running && index === active && (
              // A rounded rectangle whose outline is drawn at one speed all
              // the way round (pathLength makes the whole outline 1 long).
              <svg key={active} className={styles.timer} aria-hidden="true">
                <defs>
                  <linearGradient id={paint}>
                    <stop offset="0" stopColor="var(--P)" />
                    <stop offset="1" stopColor="var(--G)" />
                  </linearGradient>
                </defs>
                <rect
                  x="1"
                  y="1"
                  width="100%"
                  height="100%"
                  rx="19"
                  pathLength="1"
                  stroke={`url(#${paint})`}
                />
              </svg>
            )}
          </li>
        ))}
      </ul>

      <div className={styles.stage} aria-hidden="true">
        <div className={styles.frame}>
          <div className={styles.shots}>
            {items.map((item, index) => (
              <div
                key={item.slug}
                className={styles.shot}
                data-active={index === active || undefined}
              >
                {item.shot}
              </div>
            ))}
            <span className={styles.count}>
              <b>{pad(active + 1)}</b> / {pad(items.length)}
            </span>
          </div>
          <div className={styles.caps}>
            {items.map((item, index) => (
              <div
                key={item.slug}
                className={styles.cap}
                data-active={index === active || undefined}
              >
                {item.caption}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
