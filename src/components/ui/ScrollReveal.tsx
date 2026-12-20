"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

/** Cards that get a soft cursor-following highlight on hover. */
const SPOTLIGHT =
  ".card, .svc, .goal, .ind, .model, .rev, .case, .post, .why-pts > div, .steps li, [data-spotlight]"

/**
 * Site-wide scroll reveal. Elements marked `data-reveal="rise" | "fade"` that
 * start below the fold ease in as they enter the viewport; children of a
 * `data-reveal-group` are staggered. Respects reduced motion.
 */
export function ScrollReveal() {
  const pathname = usePathname()

  useEffect(() => {
    if (!("IntersectionObserver" in window) || !Element.prototype.animate)
      return

    const preference = matchMedia("(prefers-reduced-motion: reduce)")
    const animations = new Set<Animation>()
    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]")
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          observer.unobserve(target)
          target.removeAttribute("data-reveal-pending")
          if (preference.matches || target.contains(document.activeElement))
            continue

          const element = target as HTMLElement
          const group = element.parentElement
          const index = group?.hasAttribute("data-reveal-group")
            ? Array.from(group.children).indexOf(element)
            : 0
          const columns = group
            ? getComputedStyle(group)
                .gridTemplateColumns.split(" ")
                .filter(Boolean).length || 1
            : 1
          const rise = element.dataset.reveal === "rise"
          // "rise" slides headings up; "fade" brings cards in place so their
          // layout boxes never move. Only opacity and translate animate:
          // both stay on the compositor, so glass cards (backdrop-filter)
          // are not re-rasterised every frame the way a blur filter was.
          const animation = element.animate(
            rise
              ? [
                  { opacity: 0, translate: "0 24px" },
                  { opacity: 1, translate: "none" },
                ]
              : [{ opacity: 0 }, { opacity: 1 }],
            {
              duration: rise ? 1000 : 900,
              delay: (index % columns) * 80,
              easing: "cubic-bezier(.22,1,.36,1)",
              fill: "backwards",
            },
          )
          animations.add(animation)
          animation.onfinish = animation.oncancel = () =>
            animations.delete(animation)
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    )

    function stopAnimations() {
      for (const animation of animations) animation.cancel()
      animations.clear()
      targets.forEach((target) => target.removeAttribute("data-reveal-pending"))
    }

    targets.forEach((target) => {
      if (
        !preference.matches &&
        target.getBoundingClientRect().top >= window.innerHeight
      ) {
        target.setAttribute("data-reveal-pending", "")
        observer.observe(target)
      }
    })

    // Cursor spotlight: one delegated, frame-throttled listener.
    let frame = 0
    function track(event: PointerEvent) {
      if (event.pointerType !== "mouse" || frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const card = (event.target as Element | null)?.closest<HTMLElement>(
          SPOTLIGHT,
        )
        if (!card) return
        const box = card.getBoundingClientRect()
        card.style.setProperty("--mx", `${event.clientX - box.left}px`)
        card.style.setProperty("--my", `${event.clientY - box.top}px`)
      })
    }
    document.addEventListener("pointermove", track, { passive: true })

    preference.addEventListener("change", stopAnimations)
    return () => {
      observer.disconnect()
      preference.removeEventListener("change", stopAnimations)
      document.removeEventListener("pointermove", track)
      cancelAnimationFrame(frame)
      stopAnimations()
    }
  }, [pathname])

  return null
}
