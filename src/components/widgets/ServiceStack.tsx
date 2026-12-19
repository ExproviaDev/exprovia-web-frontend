"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import styles from "@/components/sections/ServicesGrid.module.css"

const DESKTOP = "(min-width: 1101px)"
const CALM = "(prefers-reduced-motion: reduce)"

function subscribeDesktop(change: () => void) {
  const query = window.matchMedia(DESKTOP)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}
const isRow = () => !window.matchMedia(DESKTOP).matches
/** The server renders the desktop stack. */
const isRowOnServer = () => false

function Chevron({ back = false }: { back?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={back ? "M13 8H3M7 4L3 8l4 4" : "M3 8h10M9 4l4 4-4 4"} />
    </svg>
  )
}

/**
 * The homepage Services panels. On desktop each panel sticks, and shrinks
 * and dims a little while the next slides over it. On phones and tablets
 * the panels are a swipeable row with dots and arrows.
 */
export function ServiceStack({
  names,
  children,
}: {
  /** The panels' names, in order, for the dots' labels. */
  names: readonly string[]
  /** One <article> per service. */
  children: ReactNode
}) {
  const stack = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const row = useSyncExternalStore(subscribeDesktop, isRow, isRowOnServer)

  const panels = useCallback(
    () =>
      Array.from(stack.current?.children ?? []).filter(
        (el): el is HTMLElement => el instanceof HTMLElement,
      ),
    [],
  )

  // desktop: scale and dim the panel being covered. Only transform and
  // opacity change, so the browser moves the panels without repainting them,
  // and the work runs only while the section is near the screen.
  useEffect(() => {
    const el = stack.current
    if (!el) return
    const desktop = window.matchMedia(DESKTOP)
    const calm = window.matchMedia(CALM)
    let frame = 0
    let near = false
    const reset = (panel: HTMLElement) => {
      panel.style.transform = ""
      const shade = panel.querySelector<HTMLElement>("[data-shade]")
      if (shade) shade.style.opacity = ""
    }
    const update = () => {
      frame = 0
      // Gone while the page reloads or leaves: nothing to update.
      if (!stack.current) return
      const list = panels()
      if (!desktop.matches || calm.matches) {
        list.forEach(reset)
        return
      }
      // Read every position first, then write, so the browser lays the page
      // out once per frame.
      const gap = parseFloat(getComputedStyle(el).rowGap) || 32
      const tops = list.map((panel) => panel.getBoundingClientRect().top)
      const heights = list.map((panel) => panel.offsetHeight)
      const offset = 10
      list.forEach((panel, i) => {
        if (i === list.length - 1) return reset(panel)
        const covered =
          1 - (tops[i + 1] - tops[i] - offset) / (heights[i] + gap - offset)
        const t = Math.max(0, Math.min(1, covered))
        panel.style.transform = t
          ? `translate3d(0, 0, 0) scale(${(1 - t * 0.05).toFixed(4)})`
          : ""
        const shade = panel.querySelector<HTMLElement>("[data-shade]")
        if (shade) shade.style.opacity = t ? (t * 0.12).toFixed(4) : ""
      })
    }
    const queue = () => {
      if (near && !frame) frame = requestAnimationFrame(update)
    }
    const watch = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        if (near) queue()
      },
      { rootMargin: "200px 0px" },
    )
    watch.observe(el)
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    desktop.addEventListener("change", queue)
    calm.addEventListener("change", queue)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
      desktop.removeEventListener("change", queue)
      calm.removeEventListener("change", queue)
    }
  }, [panels])

  // phones: which panel is centred in the row
  const marking = useRef(0)
  const findActive = useCallback(() => {
    marking.current = 0
    const el = stack.current
    if (!el || window.matchMedia(DESKTOP).matches) return
    const middle = el.scrollLeft + el.clientWidth / 2
    let best = 0
    let distance = Infinity
    panels().forEach((panel, i) => {
      const d = Math.abs(panel.offsetLeft + panel.offsetWidth / 2 - middle)
      if (d < distance) {
        distance = d
        best = i
      }
    })
    setActive(best)
  }, [panels])
  const mark = useCallback(() => {
    if (!marking.current) marking.current = requestAnimationFrame(findActive)
  }, [findActive])
  useEffect(() => () => cancelAnimationFrame(marking.current), [])

  const go = useCallback(
    (index: number) => {
      const el = stack.current
      const list = panels()
      const panel = list[Math.max(0, Math.min(list.length - 1, index))]
      if (!el || !panel) return
      el.scrollTo({
        left: panel.offsetLeft - (el.clientWidth - panel.offsetWidth) / 2,
        behavior: window.matchMedia(CALM).matches ? "auto" : "smooth",
      })
    },
    [panels],
  )

  return (
    <>
      <div
        ref={stack}
        className={styles.stack}
        role="region"
        aria-label="Our services"
        tabIndex={row ? 0 : undefined}
        onScroll={mark}
        onKeyDown={(event) => {
          if (!row) return
          if (event.key === "ArrowRight") {
            event.preventDefault()
            go(active + 1)
          } else if (event.key === "ArrowLeft") {
            event.preventDefault()
            go(active - 1)
          }
        }}
      >
        {children}
      </div>
      <div className={styles.nav}>
        <button
          className={styles.step}
          type="button"
          aria-label="Previous service"
          disabled={active === 0}
          onClick={() => go(active - 1)}
        >
          <Chevron back />
        </button>
        <div className={styles.dots}>
          {names.map((name, i) => (
            <button
              key={name}
              type="button"
              aria-label={`Go to ${name}`}
              aria-current={i === active}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button
          className={styles.step}
          type="button"
          aria-label="Next service"
          disabled={active === names.length - 1}
          onClick={() => go(active + 1)}
        >
          <Chevron />
        </button>
      </div>
    </>
  )
}
