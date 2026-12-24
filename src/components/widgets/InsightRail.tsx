"use client"

import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import styles from "@/components/sections/HomeInsights.module.css"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
/** From this width (tablets and desktops) the row also moves by itself; on phones only by hand. */
const AUTO_FROM = "(min-width: 640px)"
/** How long the row rests on a card before it moves on by itself. */
const AUTO_EVERY = 4500
/** The first move comes sooner, so the row is seen to be alive. */
const AUTO_FIRST = 2600
/** With no scrollend event (older Safari): how long the row must be still to count as stopped. */
const SETTLE_AFTER = 160

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={back ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
    </svg>
  )
}

/** The index brought into 0 … n - 1. */
const wrap = (index: number, n: number) => ((index % n) + n) % n

/**
 * The row of article cards on the homepage (server-rendered children): three
 * in view on a desktop, two on a tablet, one and the edge of the next on a
 * phone. It is a native scroll-snap row, so it swipes without this script.
 *
 * It goes round without end. The cards are there three times: the real ones
 * in the middle, and a copy before and after them, hidden from screen readers
 * and the keyboard (`inert`). The real ones come first in the page, so links
 * and tab order are theirs; CSS puts the copy before them back in front. When
 * the row stops on a copy, it moves to the same card among the real ones, a
 * jump nobody sees because the cards look the same. So after the last card the
 * row slides on to the first, never back across the others; the same going
 * back. When every card already fits, the copies are hidden (CSS) and the row
 * stands still.
 *
 * - The two round buttons (and the Left / Right keys on them) move it one card.
 * - The line between the buttons shows which card is first in view (--pos on
 *   it, out of --n).
 * - On tablets and desktops it moves on by itself, one card every
 *   AUTO_EVERY. It waits while the pointer is over the row, while a finger
 *   is on it, while the keyboard focus is in it, while it is off screen or
 *   the tab is hidden, and never runs with reduced motion or on a phone.
 *
 * `count` is how many articles there are; the CSS uses it to hide the buttons
 * and the copies when every card already fits.
 */
export function InsightRail({
  label,
  count,
  children,
}: {
  label: string
  count: number
  children: ReactNode
}) {
  const railRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  /** The card a button sent the row to, while it is still sliding there. */
  const aimRef = useRef<number | null>(null)
  const copies = count > 1

  /**
   * One card and its gap, how many fit, whether the row goes round, the
   * card at its left edge, counted along the row as shown (copies included),
   * and how far one set of cards reaches (to the pixel's fraction, so a jump
   * from a copy lands exactly where the row stood).
   */
  const measure = useCallback(() => {
    const track = trackRef.current
    const cards = track?.querySelectorAll<HTMLElement>(
      "[data-real] [data-card]",
    )
    if (!track || !cards?.length) return null
    const left = (card: Element) => card.getBoundingClientRect().left
    const stride =
      cards.length > 1
        ? left(cards[1]!) - left(cards[0]!)
        : cards[0]!.getBoundingClientRect().width
    if (stride <= 0) return null
    const total = cards.length
    const view = Math.max(1, Math.round((track.clientWidth + 1) / stride))
    const after = track.querySelector("[data-copy] [data-card]")
    const loop =
      copies && total > view && !!after && after.getClientRects().length > 0
    const set = loop && after ? left(after) - left(cards[0]!) : total * stride
    const index = Math.round(track.scrollLeft / stride)
    return { track, stride, view, total, loop, index, set }
  }, [copies])

  /** Where the line between the buttons stands. */
  const mark = useCallback(() => {
    const now = measure()
    const bar = barRef.current
    if (!now || !bar) return
    bar.style.setProperty("--pos", String(wrap(now.index, now.total)))
  }, [measure])

  /** Stopped on a copy: the same card among the real ones, without a slide. */
  const settle = useCallback(() => {
    aimRef.current = null
    const now = measure()
    if (!now?.loop) return
    const { track, index, total, set } = now
    const by = index < total ? set : index >= total * 2 ? -set : 0
    if (by) track.scrollTo({ left: track.scrollLeft + by, behavior: "instant" })
  }, [measure])

  /** One card back or forward. */
  const move = useCallback(
    (by: number) => {
      const now = measure()
      if (!now?.loop) return
      const { track, stride, total, view } = now
      // Pressed again mid-slide: on from where it was going, not from where it is.
      const from = aimRef.current ?? now.index
      const to = Math.min(Math.max(from + by, 0), total * 3 - view)
      aimRef.current = to
      track.scrollTo({
        left: to * stride,
        behavior: window.matchMedia(REDUCED_MOTION).matches
          ? "instant"
          : "smooth",
      })
      // Reduced motion: the jump is the whole move.
      if (window.matchMedia(REDUCED_MOTION).matches) settle()
    },
    [measure, settle],
  )

  useEffect(() => {
    const rail = railRef.current
    const track = trackRef.current
    if (!rail || !track) return
    const wide = window.matchMedia(AUTO_FROM)
    const reduced = window.matchMedia(REDUCED_MOTION)
    let auto = 0
    let still = 0
    let frame = 0
    let first = true
    let visible = false
    let hovering = false
    let touching = false
    let focused = false

    const plan = () => {
      window.clearTimeout(auto)
      const now = measure()
      const able =
        !!now?.loop &&
        wide.matches &&
        !reduced.matches &&
        visible &&
        !document.hidden
      if (!able || hovering || touching || focused) return
      auto = window.setTimeout(
        () => {
          first = false
          move(1)
          plan()
        },
        first ? AUTO_FIRST : AUTO_EVERY,
      )
    }
    /** Not while a finger still holds the row. */
    const stopped = () => {
      window.clearTimeout(still)
      if (!touching) settle()
    }
    const scrolled = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0
          mark()
        })
      window.clearTimeout(still)
      still = window.setTimeout(stopped, SETTLE_AFTER)
    }
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      hovering = true
      plan()
    }
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      hovering = false
      plan()
    }
    // Touch events: pointer events end as soon as the browser takes the
    // swipe over, with the finger still down.
    const touch = () => {
      touching = true
      aimRef.current = null
      plan()
    }
    const lift = (event: TouchEvent) => {
      touching = event.touches.length > 0
      if (!touching) {
        window.clearTimeout(still)
        still = window.setTimeout(stopped, SETTLE_AFTER)
      }
      plan()
    }
    // Keyboard focus only: a button clicked with the mouse keeps the focus
    // but should not stop the row for good.
    const focus = () => {
      focused = rail.querySelector(":focus-visible") !== null
      plan()
    }
    const blur = (event: FocusEvent) => {
      focused =
        event.relatedTarget instanceof Node &&
        rail.contains(event.relatedTarget) &&
        rail.querySelector(":focus-visible") !== null
      plan()
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting
        plan()
      },
      { threshold: 0.5 },
    )
    // A new width: the cards change size, so the row stands on the real ones
    // again (or at the start, when they all fit).
    const resized = new ResizeObserver(() => {
      const now = measure()
      if (now && !now.loop && track.scrollLeft !== 0)
        track.scrollTo({ left: 0, behavior: "instant" })
      settle()
      mark()
      plan()
    })

    settle()
    mark()
    rail.addEventListener("pointerenter", enter)
    rail.addEventListener("pointerleave", leave)
    rail.addEventListener("touchstart", touch, { passive: true })
    rail.addEventListener("touchend", lift, { passive: true })
    rail.addEventListener("touchcancel", lift, { passive: true })
    rail.addEventListener("focusin", focus)
    rail.addEventListener("focusout", blur)
    track.addEventListener("scroll", scrolled, { passive: true })
    track.addEventListener("scrollend", stopped)
    document.addEventListener("visibilitychange", plan)
    wide.addEventListener("change", plan)
    reduced.addEventListener("change", plan)
    seen.observe(rail)
    resized.observe(track)
    return () => {
      window.clearTimeout(auto)
      window.clearTimeout(still)
      cancelAnimationFrame(frame)
      rail.removeEventListener("pointerenter", enter)
      rail.removeEventListener("pointerleave", leave)
      rail.removeEventListener("touchstart", touch)
      rail.removeEventListener("touchend", lift)
      rail.removeEventListener("touchcancel", lift)
      rail.removeEventListener("focusin", focus)
      rail.removeEventListener("focusout", blur)
      track.removeEventListener("scroll", scrolled)
      track.removeEventListener("scrollend", stopped)
      document.removeEventListener("visibilitychange", plan)
      wide.removeEventListener("change", plan)
      reduced.removeEventListener("change", plan)
      seen.disconnect()
      resized.disconnect()
    }
  }, [mark, measure, move, settle])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    // Not from a card: the row would slide away under the focused link.
    if ((event.target as HTMLElement).closest("a")) return
    event.preventDefault()
    move(event.key === "ArrowRight" ? 1 : -1)
  }

  return (
    <div
      ref={railRef}
      className={styles.rail}
      data-count={count}
      onKeyDown={onKeyDown}
    >
      <div
        ref={trackRef}
        className={styles.track}
        role="group"
        aria-label={label}
      >
        <div className={styles.strip}>
          <div className={styles.set} data-real="">
            {children}
          </div>
          {copies && (
            <>
              <div
                className={`${styles.set} ${styles.copy}`}
                data-copy=""
                aria-hidden
                inert
              >
                {children}
              </div>
              <div
                className={`${styles.set} ${styles.copy} ${styles.before}`}
                aria-hidden
                inert
              >
                {children}
              </div>
            </>
          )}
        </div>
      </div>

      {copies && (
        <div className={styles.nav}>
          <button
            type="button"
            className={styles.navBtn}
            aria-label="Previous articles"
            onClick={() => move(-1)}
          >
            <Arrow back />
          </button>
          <div
            ref={barRef}
            className={styles.bar}
            aria-hidden="true"
            style={{ "--n": count } as CSSProperties}
          >
            <span className={styles.thumb} />
          </div>
          <button
            type="button"
            className={styles.navBtn}
            aria-label="Next articles"
            onClick={() => move(1)}
          >
            <Arrow />
          </button>
        </div>
      )}
    </div>
  )
}
