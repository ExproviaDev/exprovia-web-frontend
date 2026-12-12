"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ComponentProps } from "react"
import { glideTo } from "@/components/ui/SmoothScroll"

/**
 * Links to the top of the homepage. From another page it opens "/", which
 * starts at the top, so the URL stays clean (no "#top"). On the homepage it
 * glides up itself.
 */
export function ScrollTopLink(
  props: Omit<ComponentProps<typeof Link>, "href">,
) {
  const pathname = usePathname()
  return (
    <Link
      {...props}
      href="/"
      onClick={(event) => {
        props.onClick?.(event)
        if (event.defaultPrevented || pathname !== "/") return
        // Modified clicks open a new tab or window as usual.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
          return
        event.preventDefault()
        glideTo(0)
        if (location.hash || location.search)
          history.replaceState(null, "", "/")
        document.getElementById("main")?.focus({ preventScroll: true })
      }}
    />
  )
}
