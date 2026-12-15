"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { glideTo } from "@/components/ui/SmoothScroll"
import type { CursorPage } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./LoadMore.module.css"

/**
 * GET one page from one of the site's own list routes (/api/…), which read
 * the backend on the server, so the site key never reaches the browser.
 */
export async function fetchListPage<T>(url: string): Promise<CursorPage<T>> {
  const response = await fetch(url)
  const body = (await response.json().catch(() => undefined)) as
    { success?: boolean; data?: CursorPage<T> } | undefined
  if (!response.ok || !body?.success || !body.data)
    throw new Error(`GET ${url} failed (HTTP ${response.status})`)
  return body.data
}

/**
 * Keeps the page still while a list grows. Browsers "anchor" the scroll to
 * something in view, such as the focused button or the next section, and
 * move the page so it stays put; new cards would then land above the view.
 * Returns the function that turns anchoring back on, once the new cards are
 * in place.
 */
export function pauseScrollAnchoring() {
  const root = document.documentElement
  const previous = root.style.overflowAnchor
  root.style.overflowAnchor = "none"
  return () =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        root.style.overflowAnchor = previous
      }),
    )
}

/**
 * A list that grows a page at a time. `load(cursor, loaded)` fetches the
 * page after `cursor`; `loaded` is how many items are already shown. A page
 * marked `reset` (the cursor was refused) replaces the list. Items already
 * shown are never added twice.
 */
export function useCursorList<T>(
  initial: CursorPage<T>,
  load: (cursor: string, loaded: number) => Promise<CursorPage<T>>,
  keyOf: (item: T) => string,
) {
  const [items, setItems] = useState(initial.items)
  const [cursor, setCursor] = useState(initial.nextCursor)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  // Where the last "Load more" started adding, for its entrance and focus.
  const [firstNew, setFirstNew] = useState<number | null>(null)
  const busy = useRef(false)

  const loadMore = useCallback(async () => {
    if (!cursor || busy.current) return
    busy.current = true
    const resume = pauseScrollAnchoring()
    setLoading(true)
    setFailed(false)
    try {
      const page = await load(cursor, items.length)
      const kept = page.reset ? [] : items
      const seen = new Set(kept.map(keyOf))
      const added = page.items.filter((item) => !seen.has(keyOf(item)))
      setItems([...kept, ...added])
      setCursor(page.nextCursor)
      setFirstNew(added.length > 0 ? kept.length : null)
    } catch (error) {
      console.error("[load-more] Could not load the next page.", error)
      setFailed(true)
    } finally {
      busy.current = false
      setLoading(false)
      resume()
    }
  }, [cursor, items, load, keyOf])

  return { items, cursor, loading, failed, firstNew, loadMore }
}

/**
 * Props for one item of the list: the items a "Load more" added rise in
 * one after another, and the first of them takes focus (see useArrival).
 */
export function itemProps(index: number, firstNew: number | null) {
  if (firstNew === null || index < firstNew) return {}
  return {
    className: styles.new,
    style: { "--i": index - firstNew } as CSSProperties,
    tabIndex: index === firstNew ? -1 : undefined,
    "data-new": "",
  }
}

/**
 * After a "Load more", moves focus to the first new item, so keyboard and
 * screen reader users carry on from there, and glides it into view when it
 * is not in view (below the fold, or above it if the page moved).
 */
export function useArrival(
  list: React.RefObject<HTMLElement | null>,
  firstNew: number | null,
  items: number,
) {
  useEffect(() => {
    if (firstNew === null) return
    const item = list.current?.children[firstNew]
    if (!(item instanceof HTMLElement)) return
    item.focus({ preventScroll: true })
    const { top } = item.getBoundingClientRect()
    if (top < 0 || top > window.innerHeight * 0.75) glideTo(item)
  }, [list, firstNew, items])
}

/** Placeholder cards, shaped like the cards that are loading. */
export function SkeletonItems({
  count,
  media = false,
  itemClassName,
}: {
  count: number
  /** The cards have a picture on top. */
  media?: boolean
  itemClassName?: string
}) {
  return Array.from({ length: count }, (_, index) => (
    <li key={`skeleton-${index}`} className={itemClassName} aria-hidden="true">
      <div
        className={styles.skeleton}
        style={{ animationDelay: `${index * 60}ms` }}
      >
        {media && <span className={styles.media} />}
        <span className={styles.chip} />
        <span className={styles.title} />
        <span className={styles.line} />
        <span className={styles.short} />
        <span className={styles.foot} />
      </div>
    </li>
  ))
}

/**
 * Under a list: how much is shown, and the "Load more" button while there
 * is more. While a page loads the button shows a spinner; if it fails, a
 * message and "Try again".
 */
export function LoadMoreFooter({
  status,
  hasMore,
  loading,
  failed,
  onLoadMore,
  label,
  more,
}: {
  /** "Showing 12 of 30 …", read out when it changes. */
  status?: ReactNode
  hasMore: boolean
  loading: boolean
  failed: boolean
  onLoadMore: () => void
  /** The button's text, e.g. "Load more case studies". */
  label: string
  /** How many the next page adds, when known. */
  more?: number
}) {
  if (!hasMore && !status) return null
  return (
    <div className={styles.footer}>
      {status && (
        <p className={styles.status} aria-live="polite">
          {status}
        </p>
      )}
      {failed && (
        <p className={styles.error} role="alert">
          The next page could not be loaded. Please try again.
        </p>
      )}
      {hasMore && (
        <button
          type="button"
          className={cn("btn ghost lg", styles.button)}
          aria-busy={loading || undefined}
          disabled={loading}
          onClick={onLoadMore}
        >
          {loading ? (
            <>
              <span className={styles.spinner} aria-hidden="true" />
              Loading…
            </>
          ) : (
            <>
              {failed ? "Try again" : label}
              {!failed && more !== undefined && more > 0 && (
                <span className={styles.plus}>+{more}</span>
              )}
            </>
          )}
        </button>
      )}
    </div>
  )
}
