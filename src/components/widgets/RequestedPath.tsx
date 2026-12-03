"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/**
 * The path that was not found, shown in the 404 illustration. The 404 page is
 * prerendered once for every missing URL, so the path is read in the browser
 * after hydration, with a neutral placeholder in the static HTML.
 */
export function RequestedPath() {
  const pathname = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => null,
  )
  return <>{pathname ?? "/…"}</>
}
