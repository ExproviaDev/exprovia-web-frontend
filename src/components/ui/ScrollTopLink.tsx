"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ComponentProps } from "react"
import { anchors } from "@/config/routes"

/**
 * Links to the top of the homepage. On the homepage it scrolls up itself:
 * following `/#top` again when the URL already ends in `#top` changes nothing,
 * so the browser would not scroll.
 */
export function ScrollTopLink(
  props: Omit<ComponentProps<typeof Link>, "href">,
) {
  const pathname = usePathname()
  return (
    <Link
      {...props}
      href={anchors.top}
      onClick={(event) => {
        props.onClick?.(event)
        if (event.defaultPrevented || pathname !== "/") return
        event.preventDefault()
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
        history.replaceState(null, "", "/")
        document.getElementById("main")?.focus({ preventScroll: true })
      }}
    />
  )
}
