"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react"
import styles from "@/components/sections/ServicesGrid.module.css"

/** The deck stacks only from this width, and never with reduced motion. */
const WIDE = "(min-width: 1024px)"
const CALM = "(prefers-reduced-motion: reduce)"
/** Scroll for one card, as a share of the screen's height (70vh a card in the CSS). */
const STEP = 0.7
/** Of each card's scroll, the share in which it rises; for the rest it rests on top. */
const RISE = 0.72
/** Room the stage keeps under the header, at the bottom, and for the cards peeking above the top one. */
const ROOM = { underHeader: 28, bottom: 20, peek: 42 }
/** The deck may be scaled down this far to fit a short screen; on a shorter one it stays a column. */
const MIN_FIT = 0.78
/** How quickly the deck follows the scroll, in seconds: evens out the steps of a wheel or trackpad. */
const FOLLOW = 0.085
/** A card with cards on top: up this many px and this much smaller for each (to three deep), dimmed, its text faded. */
const BACK = { rise: 14, shrink: 0.045, dim: 0.35, fade: 0.6 }

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value))
const pad = (n: number) => String(n).padStart(2, "0")

function subscribeWide(change: () => void) {
  const query = window.matchMedia(WIDE)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}
const isRow = () => !window.matchMedia(WIDE).matches
/** The server renders the wide layout. */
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
 * The homepage Services deck. The cards are server-rendered children (see
 * ServicesGrid); this adds how they move.
 *
 * Laptops and desktops (data-pinned on the root): the stage holds still
 * while the page scrolls along a track. The scroll gives a place in the deck
 * (0 at the first card, one more for each card after it, eased so each card
 * rises and then rests); the deck follows that place smoothly and every card
 * is placed from it: rising from below, on top, or one to three steps back in
 * the stack. Only each card's transform and opacity are written, once a
 * frame. The column on the left shows the number and name of the card on
 * top. A short screen scales the deck down a little (--fit), or leaves it a
 * column when it would have to shrink too far.
 *
 * Phones and tablets: the cards are a swipeable row with dots and arrows.
 */
export function ServiceStack({
  intro,
  names,
  children,
}: {
  /** The heading and links of the left column. */
  intro: ReactNode
  /** The categories' names, in order, for the progress and the dots. */
  names: readonly string[]
  /** One <article data-card> per category, then the closing card. */
  children: ReactNode
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const layoutRef = useRef<HTMLDivElement>(null)
  const sideRef = useRef<HTMLDivElement>(null)
  const deckRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLElement>(null)
  const count = names.length
  const [active, setActive] = useState(0)
  const row = useSyncExternalStore(subscribeWide, isRow, isRowOnServer)

  const cards = useCallback(
    () =>
      Array.from(
        deckRef.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [],
      ),
    [],
  )

  // laptops and desktops: the pinned deck
  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const stage = stageRef.current
    const layout = layoutRef.current
    const deck = deckRef.current
    if (!root || !track || !stage || !layout || !deck) return
    const wide = window.matchMedia(WIDE)
    const calm = window.matchMedia(CALM)
    // The closing card is the last step.
    const steps = cards().length - 1
    let pinned = false
    let frame = 0
    let last = 0
    /** Where the scroll says the deck is, and where it is drawn (it follows). */
    let target = 0
    let p = 0
    let shown = -1
    /** How far below its place a card starts: just under the screen. */
    let travel = window.innerHeight

    const parts = cards().map((card) => ({
      card,
      inner: card.querySelector<HTMLElement>("[data-inner]"),
      shade: card.querySelector<HTMLElement>("[data-shade]"),
      was: { transform: "", opacity: "", inner: "", shade: "" },
    }))

    const draw = () => {
      parts.forEach(({ card, inner, shade, was }, index) => {
        const rise = clamp(p - index + 1)
        const depth = clamp(p - index, 4)
        const back = Math.min(depth, 3)
        const covered = Math.min(depth, 1)
        const y = (1 - rise) * travel - back * BACK.rise
        const transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${(1 - back * BACK.shrink).toFixed(4)})`
        const opacity = clamp(4 - depth).toFixed(3)
        const text = (1 - covered * BACK.fade).toFixed(3)
        const dim = (covered * BACK.dim).toFixed(3)
        if (transform !== was.transform)
          card.style.transform = was.transform = transform
        if (opacity !== was.opacity) card.style.opacity = was.opacity = opacity
        if (inner && text !== was.inner) inner.style.opacity = was.inner = text
        if (shade && dim !== was.shade) shade.style.opacity = was.shade = dim
      })
      if (thumbRef.current && count) {
        thumbRef.current.style.transform = `scaleX(${((Math.min(p, count - 1) + 1) / count).toFixed(4)})`
      }
      const now = Math.min(count - 1, Math.round(p))
      if (now !== shown) {
        shown = now
        sideRef.current?.style.setProperty("--at", String(now))
      }
    }
    /** Back to a column: nothing of the stack is left on the cards. */
    const clear = () => {
      for (const { card, inner, shade, was } of parts) {
        card.style.transform = card.style.opacity = ""
        if (inner) inner.style.opacity = ""
        if (shade) shade.style.opacity = ""
        was.transform = was.opacity = was.inner = was.shade = ""
      }
      if (thumbRef.current) thumbRef.current.style.transform = ""
      sideRef.current?.style.removeProperty("--at")
      shown = -1
    }

    const read = () => {
      const raw = clamp(
        -track.getBoundingClientRect().top / (window.innerHeight * STEP),
        steps,
      )
      const whole = Math.floor(raw)
      target =
        whole >= steps ? steps : whole + ease(Math.min(1, (raw - whole) / RISE))
    }
    const tick = (now: number) => {
      frame = 0
      if (!pinned) return
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const gap = target - p
      if (Math.abs(gap) < 0.0006) {
        p = target
      } else {
        p += gap * (1 - Math.exp(-dt / FOLLOW))
        frame = requestAnimationFrame(tick)
      }
      draw()
    }
    const scrolled = () => {
      if (!pinned) return
      read()
      if (!frame && target !== p) {
        last = performance.now() - 16
        frame = requestAnimationFrame(tick)
      }
    }

    // Stack, or a column? Measured with the cards at their column width,
    // which is the same either way.
    const fit = () => {
      let next = false
      let scale = 1
      const screen = window.innerHeight
      const header =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--header-height",
          ),
        ) || 77
      const top = header + ROOM.underHeader
      const tallest = Math.max(0, ...parts.map(({ card }) => card.offsetHeight))
      if (wide.matches && !calm.matches) {
        const room = screen - top - ROOM.bottom - ROOM.peek
        scale = tallest ? Math.min(1, room / tallest) : 1
        next = scale >= MIN_FIT
      }
      // The left column must fit the stage too: on a short screen without
      // its big number, and if even then it would not, the deck stays a
      // column. Measured as it shows in the stack.
      const side = sideRef.current
      root.removeAttribute("data-compact")
      if (next && side) {
        const available = screen - top - ROOM.bottom
        const had = root.hasAttribute("data-pinned")
        root.setAttribute("data-pinned", "")
        if (side.offsetHeight > available) {
          root.setAttribute("data-compact", "")
          if (side.offsetHeight > available) {
            root.removeAttribute("data-compact")
            next = false
          }
        }
        if (!had) root.removeAttribute("data-pinned")
      }
      root.style.setProperty("--fit", scale.toFixed(4))
      root.style.setProperty("--stage-top", `${top}px`)
      if (next !== pinned) {
        pinned = next
        root.toggleAttribute("data-pinned", pinned)
        if (!pinned) {
          cancelAnimationFrame(frame)
          frame = 0
          clear()
          root.style.removeProperty("--lift")
          root.style.removeProperty("--drop")
        }
      }
      if (pinned) {
        // The stage is a screen tall and centres its content: the room left
        // above and below it is pulled out of the section, so the gap to the
        // sections around stays the section's own padding.
        // Measured as drawn: the deck is scaled, so its box is not its size.
        const stageBox = stage.getBoundingClientRect()
        const deckBox = deck.getBoundingClientRect()
        const sideBox = side?.getBoundingClientRect() ?? deckBox
        const above = Math.max(
          0,
          Math.min(deckBox.top, sideBox.top) - stageBox.top,
        )
        const below = Math.max(
          0,
          stageBox.bottom - Math.max(deckBox.bottom, sideBox.bottom),
        )
        root.style.setProperty("--lift", `${above.toFixed(1)}px`)
        root.style.setProperty("--drop", `${below.toFixed(1)}px`)
        // Where the top card sits in the stage (the deck is scaled), so a
        // rising card starts just under the screen.
        const cardTop =
          deck.getBoundingClientRect().top - stageBox.top + ROOM.peek * scale
        travel = (screen - cardTop + 24) / scale
        // No catching up on load or after a resize: straight to its place.
        read()
        p = target
        draw()
      }
    }

    // Tab onto a link in a card below or behind the top one: bring it up.
    const focus = (event: FocusEvent) => {
      if (!pinned) return
      const card = (event.target as Element).closest<HTMLElement>("[data-card]")
      const index = card ? parts.findIndex((part) => part.card === card) : -1
      if (index < 0 || Math.abs(target - index) < 0.01) return
      const start = track.getBoundingClientRect().top + window.scrollY
      window.scrollTo({
        top: start + index * window.innerHeight * STEP + 1,
        behavior: "instant",
      })
    }

    const resized = new ResizeObserver(fit)
    resized.observe(deck)
    window.addEventListener("resize", fit)
    window.addEventListener("scroll", scrolled, { passive: true })
    wide.addEventListener("change", fit)
    calm.addEventListener("change", fit)
    deck.addEventListener("focusin", focus)
    void document.fonts?.ready.then(fit)
    fit()
    return () => {
      cancelAnimationFrame(frame)
      resized.disconnect()
      window.removeEventListener("resize", fit)
      window.removeEventListener("scroll", scrolled)
      wide.removeEventListener("change", fit)
      calm.removeEventListener("change", fit)
      deck.removeEventListener("focusin", focus)
      root.removeAttribute("data-pinned")
      clear()
    }
  }, [cards, count])

  // phones and tablets: which card is centred in the row
  const marking = useRef(0)
  const findActive = useCallback(() => {
    marking.current = 0
    const el = deckRef.current
    if (!el || window.matchMedia(WIDE).matches) return
    const middle = el.scrollLeft + el.clientWidth / 2
    let best = 0
    let distance = Infinity
    cards().forEach((card, i) => {
      const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle)
      if (d < distance) {
        distance = d
        best = i
      }
    })
    setActive(best)
  }, [cards])
  const mark = useCallback(() => {
    if (!marking.current) marking.current = requestAnimationFrame(findActive)
  }, [findActive])
  useEffect(() => () => cancelAnimationFrame(marking.current), [])

  const all = count + 1
  const go = useCallback(
    (index: number) => {
      const el = deckRef.current
      const list = cards()
      const card = list[Math.max(0, Math.min(list.length - 1, index))]
      if (!el || !card) return
      el.scrollTo({
        left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2,
        behavior: window.matchMedia(CALM).matches ? "auto" : "smooth",
      })
    },
    [cards],
  )

  const numbers = (
    <span className={styles.roll}>
      {names.map((name, index) => (
        <span key={name}>{pad(index + 1)}</span>
      ))}
    </span>
  )

  return (
    <div
      ref={rootRef}
      className={styles.deckRoot}
      style={{ "--n": count, "--steps": count } as CSSProperties}
    >
      <div ref={trackRef} className={styles.track}>
        <div ref={stageRef} className={styles.stage}>
          <div ref={layoutRef} className={styles.layout}>
            <div ref={sideRef} className={styles.side}>
              {/* The number of the card on top; it rolls to the next (--at). */}
              <span
                className={`${styles.big} ${styles.window}`}
                aria-hidden="true"
              >
                {numbers}
              </span>
              {intro}
              {count > 0 && (
                <div className={styles.progress} aria-hidden="true">
                  <div className={styles.progressCount}>
                    <b className={styles.window}>{numbers}</b>
                    <span>/ {pad(count)}</span>
                    <i className={styles.bar}>
                      <i ref={thumbRef} className={styles.thumb} />
                    </i>
                  </div>
                  <p className={`${styles.name} ${styles.window}`}>
                    <span className={styles.roll}>
                      {names.map((name) => (
                        <span key={name}>{name}</span>
                      ))}
                    </span>
                  </p>
                </div>
              )}
            </div>
            <div className={styles.deckWrap}>
              <div
                ref={deckRef}
                className={styles.deck}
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
                  aria-label="Previous card"
                  disabled={active === 0}
                  onClick={() => go(active - 1)}
                >
                  <Chevron back />
                </button>
                <div className={styles.dots}>
                  {[...names, "Have a project in mind?"].map((name, i) => (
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
                  aria-label="Next card"
                  disabled={active === all - 1}
                  onClick={() => go(active + 1)}
                >
                  <Chevron />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
