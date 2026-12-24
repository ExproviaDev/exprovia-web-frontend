"use client"

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import styles from "@/components/sections/FeaturedCaseStudies.module.css"

/** From this width the panels stack while scrolling; below it they are a swipe row. */
const DESKTOP = "(min-width: 1101px)"
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
/** How far a covered panel shrinks, and how dark its shade gets. */
const SHRINK = 0.05
const SHADE = 0.14
/** Each panel sticks this much lower than the one before (--i * 10px in the CSS). */
const STEP = 10

function watchDesktop(onChange: () => void) {
  const query = window.matchMedia(DESKTOP)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function Chevron({ back = false }: { back?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={back ? "m15 6-6 6 6 6" : "m9 6 6 6-6 6"} />
    </svg>
  )
}

/**
 * The homepage case study panels (server-rendered children, each with
 * data-panel, data-panel-card and data-panel-shade):
 *
 * - Desktop: the panels are sticky (CSS), so the next one slides over the
 *   one before. The covered panel shrinks a little and darkens, as much as
 *   it is covered. Positions are read first and styles written after, once a
 *   frame, and only transform and opacity change. The scroll listener runs
 *   only while the panels are near the screen.
 * - Phones and tablets: a row to swipe; the dots follow it, and the dots,
 *   the round buttons and the Left / Right keys scroll to a panel.
 *
 * Reduced motion: no shrinking or darkening, and jumps instead of glides.
 */
export function CasePanels({
  label,
  names,
  children,
}: {
  label: string
  names: string[]
  children: ReactNode
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  // The panel a glide is heading for, so quick presses add up while it runs.
  const heading = useRef<{ index: number; timer: number } | null>(null)
  // The server cannot know the width: the row starts as the swipe row,
  // which is also what the CSS shows without JS.
  const desktop = useSyncExternalStore(
    watchDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => false,
  )
  const last = names.length - 1

  // Desktop: shrink and darken the panels being covered.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const panels = Array.from(
      list.querySelectorAll<HTMLElement>("[data-panel]"),
    )
    const cards = panels.map((panel) =>
      panel.querySelector<HTMLElement>("[data-panel-card]"),
    )
    const shades = panels.map((panel) =>
      panel.querySelector<HTMLElement>("[data-panel-shade]"),
    )
    const applied = panels.map(() => 0)
    const wide = window.matchMedia(DESKTOP)
    const reduced = window.matchMedia(REDUCED_MOTION)
    let frame = 0
    let near = false
    let listening = false

    const write = (index: number, cover: number) => {
      if (
        Math.abs(cover - applied[index]!) < 0.002 &&
        (cover > 0 || applied[index] === 0)
      )
        return
      applied[index] = cover
      const card = cards[index]
      const shade = shades[index]
      if (card)
        card.style.transform = cover
          ? `scale(${(1 - SHRINK * cover).toFixed(4)})`
          : ""
      if (shade) shade.style.opacity = cover ? (SHADE * cover).toFixed(3) : ""
    }
    const update = () => {
      frame = 0
      // Read every position first, then write, so layout runs once a frame.
      const boxes = panels.map((panel) => panel.getBoundingClientRect())
      boxes.forEach((box, index) => {
        const next = boxes[index + 1]
        const room = box.height - STEP
        write(
          index,
          next && room > 0
            ? Math.min(1, Math.max(0, (box.bottom - next.top) / room))
            : 0,
        )
      })
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const sync = () => {
      const allowed = wide.matches && !reduced.matches
      const on = near && allowed
      if (on !== listening) {
        listening = on
        if (on) {
          window.addEventListener("scroll", schedule, { passive: true })
          window.addEventListener("resize", schedule, { passive: true })
        } else {
          window.removeEventListener("scroll", schedule)
          window.removeEventListener("resize", schedule)
        }
      }
      if (on) {
        schedule()
        return
      }
      cancelAnimationFrame(frame)
      frame = 0
      // Off screen the panels keep their look; the swipe row and reduced
      // motion show them plain.
      if (!allowed) panels.forEach((_, index) => write(index, 0))
    }

    const observer = new IntersectionObserver(
      (entries) => {
        near = entries[entries.length - 1]!.isIntersecting
        sync()
      },
      { rootMargin: "200px" },
    )
    observer.observe(list)
    wide.addEventListener("change", sync)
    reduced.addEventListener("change", sync)
    return () => {
      observer.disconnect()
      wide.removeEventListener("change", sync)
      reduced.removeEventListener("change", sync)
      near = false
      sync()
      panels.forEach((_, index) => write(index, 0))
    }
  }, [])

  // Swipe row: the dot of the panel nearest the middle is the active one.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    let frame = 0
    const update = () => {
      frame = 0
      const max = list.scrollWidth - list.clientWidth
      if (max < 1) return
      const panels = Array.from(
        list.querySelectorAll<HTMLElement>("[data-panel]"),
      )
      const row = list.getBoundingClientRect()
      const middle = row.left + row.width / 2
      let nearest = 0
      if (list.scrollLeft >= max - 1) nearest = panels.length - 1
      else if (list.scrollLeft > 1) {
        let gap = Infinity
        panels.forEach((panel, index) => {
          const box = panel.getBoundingClientRect()
          const distance = Math.abs(box.left + box.width / 2 - middle)
          if (distance < gap) {
            gap = distance
            nearest = index
          }
        })
      }
      setActive(nearest)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    list.addEventListener("scroll", schedule, { passive: true })
    return () => {
      list.removeEventListener("scroll", schedule)
      cancelAnimationFrame(frame)
      window.clearTimeout(heading.current?.timer)
    }
  }, [])

  const goTo = (index: number) => {
    const list = listRef.current
    const panel = list?.querySelectorAll<HTMLElement>("[data-panel]")[index]
    if (!list || !panel) return
    window.clearTimeout(heading.current?.timer)
    heading.current = {
      index,
      timer: window.setTimeout(() => (heading.current = null), 700),
    }
    const row = list.getBoundingClientRect()
    const box = panel.getBoundingClientRect()
    list.scrollTo({
      left: list.scrollLeft + box.left - row.left - (row.width - box.width) / 2,
      behavior: window.matchMedia(REDUCED_MOTION).matches ? "auto" : "smooth",
    })
  }

  /** One panel back or forward, from where the row is (or is gliding to). */
  const step = (by: number) =>
    goTo(Math.min(last, Math.max(0, (heading.current?.index ?? active) + by)))

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (desktop || (event.key !== "ArrowLeft" && event.key !== "ArrowRight"))
      return
    event.preventDefault()
    step(event.key === "ArrowRight" ? 1 : -1)
  }

  return (
    <div className={styles.rail}>
      <div
        ref={listRef}
        className={styles.panels}
        role="region"
        aria-label={label}
        // Focusable only as a swipe row, so the Left / Right keys can move it.
        tabIndex={desktop ? undefined : 0}
        onKeyDown={onKeyDown}
      >
        {children}
      </div>

      {names.length > 1 && (
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.navBtn}
            aria-label="Previous case study"
            disabled={active === 0}
            onClick={() => step(-1)}
          >
            <Chevron back />
          </button>
          <div className={styles.dots}>
            {names.map((name, index) => (
              <button
                key={`${index}-${name}`}
                type="button"
                className={styles.dot}
                aria-label={`Go to ${name}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
          <button
            type="button"
            className={styles.navBtn}
            aria-label="Next case study"
            disabled={active === last}
            onClick={() => step(1)}
          >
            <Chevron />
          </button>
        </div>
      )}
    </div>
  )
}
