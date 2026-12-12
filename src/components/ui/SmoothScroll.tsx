"use client"

import { useEffect } from "react"

/** Higher is snappier: about 10% of the remaining distance per 60 Hz frame. */
const EASE = 6.3
const LINE_HEIGHT = 40
/** Longer trips start this close to the destination (in viewports). */
const GLIDE_VIEWPORTS = 0.75

type Engine = {
  glideTo: (top: number | Element) => void
}

let engine: Engine | null = null

const prefersReducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Scrolls the page to a position or an element with the same eased glide as
 * the wheel. A long trip starts near the destination, so the page arrives
 * calmly instead of racing past every section on the way.
 */
export function glideTo(top: number | Element) {
  if (engine && !prefersReducedMotion()) return engine.glideTo(top)
  if (typeof top === "number") window.scrollTo({ top, behavior: "instant" })
  else top.scrollIntoView()
}

/** Where the browser would put an element for its fragment link. */
function elementTop(element: Element) {
  const root = getComputedStyle(document.documentElement)
  const own = getComputedStyle(element)
  return (
    element.getBoundingClientRect().top +
    window.scrollY -
    (parseFloat(root.scrollPaddingTop) || 0) -
    (parseFloat(own.scrollMarginTop) || 0)
  )
}

/**
 * True when an element under the pointer should take this wheel turn itself:
 * a scrollable panel (menu, chat, list) that can still move that way, or one
 * that keeps its scroll to itself (`overscroll-behavior`).
 */
function nestedScroller(target: EventTarget | null, deltaY: number) {
  let node = target instanceof Element ? target : null
  while (node && node !== document.body && node !== document.documentElement) {
    const style = getComputedStyle(node)
    if (/auto|scroll|overlay/.test(style.overflowY)) {
      // Like the browser: such a panel never hands its wheel to the page,
      // even when it is too short to scroll (an open mega menu).
      if (style.overscrollBehaviorY !== "auto") return true
      if (node.scrollHeight <= node.clientHeight) {
        node = node.parentElement
        continue
      }
      const canMove =
        deltaY < 0
          ? node.scrollTop > 0
          : node.scrollTop + node.clientHeight < node.scrollHeight - 1
      if (canMove) return true
    }
    node = node.parentElement
  }
  return false
}

/** A plain click on a link to a fragment of this page, and its target. */
function inPageTarget(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return null
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return null
  const link =
    event.target instanceof Element ? event.target.closest("a[href]") : null
  if (!(link instanceof HTMLAnchorElement)) return null
  if (link.target && link.target !== "_self") return null
  if (link.hasAttribute("download") || link.closest("[data-scroll-self]"))
    return null
  const url = new URL(link.href)
  if (url.origin !== location.origin || url.pathname !== location.pathname)
    return null
  if (!url.hash) return null
  const id = decodeURIComponent(url.hash.slice(1))
  if (id === "top") return { url, element: null }
  const element = document.getElementById(id)
  return element ? { url, element } : null
}

/**
 * Moves focus to a link's target, as following a fragment would for the next
 * Tab press, so keyboard and screen reader users continue from there. An
 * element that can't take focus gets tabindex="-1" until it loses it.
 */
function focusTarget(element: Element) {
  if (!(element instanceof HTMLElement)) return
  const added = !element.matches(
    "a[href], button, input, select, textarea, [tabindex]",
  )
  if (added) element.setAttribute("tabindex", "-1")
  // A section gets no focus ring, as with the browser's own fragment links.
  element.setAttribute("data-scroll-focus", "")
  element.addEventListener(
    "blur",
    () => {
      element.removeAttribute("data-scroll-focus")
      if (added) element.removeAttribute("tabindex")
    },
    { once: true },
  )
  element.focus({ preventScroll: true })
}

/**
 * Eases mouse-wheel and trackpad scrolling of the page, and links to a part
 * of the same page, for a calm, even glide. Touch, keyboard and the
 * scrollbar keep the browser's own scrolling, and nothing changes for
 * visitors who prefer reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const root = document.documentElement
    let target = window.scrollY
    let current = target
    let destination: Element | null = null
    let frame = 0
    let last = 0

    const maxScroll = () => root.scrollHeight - window.innerHeight
    const clamp = (value: number) => Math.min(Math.max(value, 0), maxScroll())

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      destination = null
    }

    const step = (now: number) => {
      // Something else moved the page (scrollbar, keys, a link): let it.
      if (Math.abs(window.scrollY - current) > 2) return stop()
      // Follow the element if images above it load and move it.
      if (destination) target = clamp(elementTop(destination))
      // A frame's timestamp can predate the event that started it.
      const elapsed = Math.min(Math.max(now - last, 0) / 1000, 0.1)
      last = now
      current += (target - current) * (1 - Math.exp(-EASE * elapsed))
      if (Math.abs(target - current) < 0.5) current = target
      window.scrollTo({ top: current, behavior: "instant" })
      if (current === target) stop()
      else frame = requestAnimationFrame(step)
    }

    const start = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(step)
    }

    engine = {
      glideTo(to) {
        stop()
        destination = typeof to === "number" ? null : to
        const goal = clamp(typeof to === "number" ? to : elementTop(to))
        const reach = window.innerHeight * GLIDE_VIEWPORTS
        const distance = goal - window.scrollY
        if (Math.abs(distance) > reach) {
          window.scrollTo({
            top: goal - Math.sign(distance) * reach,
            behavior: "instant",
          })
        }
        current = window.scrollY
        target = goal
        start()
      },
    }

    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || motion.matches) return
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      if (getComputedStyle(root).overflowY === "hidden") return
      if (getComputedStyle(document.body).overflowY === "hidden") return
      if (nestedScroller(event.target, event.deltaY)) return

      event.preventDefault()
      destination = null
      if (!frame) current = target = window.scrollY
      const delta =
        event.deltaMode === 1
          ? event.deltaY * LINE_HEIGHT
          : event.deltaMode === 2
            ? event.deltaY * window.innerHeight
            : event.deltaY
      target = clamp(target + delta)
      start()
    }

    // Runs before React's handlers, so Next's Link leaves these links to us.
    const onClick = (event: MouseEvent) => {
      if (motion.matches) return
      const found = inPageTarget(event)
      if (!found) return
      event.preventDefault()
      const { url, element } = found
      if (element) {
        if (location.hash !== url.hash) history.pushState(null, "", url.hash)
        engine?.glideTo(element)
        focusTarget(element)
      } else {
        // "#top": back to the start, with a clean URL.
        history.replaceState(null, "", location.pathname + location.search)
        engine?.glideTo(0)
        document.getElementById("main")?.focus({ preventScroll: true })
      }
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    window.addEventListener("pointerdown", stop)
    window.addEventListener("keydown", stop)
    document.addEventListener("click", onClick, { capture: true })
    return () => {
      stop()
      engine = null
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("pointerdown", stop)
      window.removeEventListener("keydown", stop)
      document.removeEventListener("click", onClick, { capture: true })
    }
  }, [])

  return null
}
