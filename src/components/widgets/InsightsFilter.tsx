"use client"

import { useEffect, useRef, useState } from "react"
import { InsightCard } from "@/components/sections/InsightCard"
import type { CursorPage, Insight, InsightCategory } from "@/types/api.types"
import styles from "./WorkGallery.module.css"
import more from "./InsightsFilter.module.css"

type Filter = InsightCategory | "all"
type List = { items: Insight[]; nextCursor: string | null }

/** GET /api/insights: the next page of one filter, from the server. */
async function loadPage(
  filter: Filter,
  cursor?: string,
): Promise<CursorPage<Insight>> {
  const query = new URLSearchParams()
  if (cursor) query.set("cursor", cursor)
  if (filter !== "all") query.set("category", filter)
  const response = await fetch(`/api/insights?${query}`)
  const body = (await response.json().catch(() => undefined)) as
    { success?: boolean; data?: CursorPage<Insight> } | undefined
  if (!response.ok || !body?.success || !body.data)
    throw new Error(`GET /api/insights failed (HTTP ${response.status})`)
  return body.data
}

/**
 * The articles on /insights, a page at a time. The first page of "All
 * articles" comes from the server; a topic, or "Load more", fetches its next
 * page through /api/insights (the site key stays on the server). Each topic
 * keeps its own list and cursor, so switching back costs nothing.
 */
export function InsightsFilter({
  filters,
  total,
  initial,
  cardClassName,
}: {
  /** Topics with their article counts, in admin order. */
  filters: readonly { id: InsightCategory; label: string; count: number }[]
  /** Every published article. */
  total: number
  /** The first page of all articles. */
  initial: List
  cardClassName?: string
}) {
  const [active, setActive] = useState<Filter>("all")
  const [lists, setLists] = useState<Partial<Record<Filter, List>>>({
    all: initial,
  })
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  // The first card a "Load more" added, to move focus to it.
  const [firstNew, setFirstNew] = useState<string | null>(null)
  const grid = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!firstNew) return
    grid.current
      ?.querySelector<HTMLElement>(`[data-slug="${CSS.escape(firstNew)}"]`)
      ?.focus({ preventScroll: true })
  }, [firstNew])

  const options = [
    { id: "all" as const, label: "All articles", count: total },
    ...filters.filter(({ count }) => count > 0),
  ]
  const current = options.find(({ id }) => id === active) ?? options[0]
  const list = lists[active]
  const items = list?.items ?? []

  async function fetchInto(filter: Filter, cursor?: string) {
    setLoading(true)
    setFailed(false)
    try {
      const page = await loadPage(filter, cursor)
      // One request at a time (the button waits), so this list is current.
      const appending = Boolean(cursor) && !page.reset
      const kept = appending ? (lists[filter]?.items ?? []) : []
      const seen = new Set(kept.map(({ slug }) => slug))
      const added = page.items.filter(({ slug }) => !seen.has(slug))
      setLists((previous) => ({
        ...previous,
        [filter]: { items: [...kept, ...added], nextCursor: page.nextCursor },
      }))
      if (appending) setFirstNew(added[0]?.slug ?? null)
    } catch (error) {
      console.error("[insights] Could not load more articles.", error)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  function choose(filter: Filter) {
    setActive(filter)
    setFirstNew(null)
    setFailed(false)
    // A topic not opened yet starts at its first page.
    if (!lists[filter]) void fetchInto(filter)
  }

  return (
    <div className={styles.gallery}>
      <div className={styles.toolbar}>
        <div
          className={styles.chips}
          role="group"
          aria-label="Filter articles by topic"
        >
          {options.map(({ id, label, count }) => (
            <button
              key={id}
              type="button"
              aria-pressed={active === id}
              onClick={() => choose(id)}
            >
              {label} <span>{count}</span>
            </button>
          ))}
        </div>
      </div>
      <p className={styles.result} aria-live="polite">
        {list ? (
          <>
            Showing <b>{items.length}</b> of <b>{current.count}</b>{" "}
            {current.count === 1 ? "article" : "articles"}
            {active !== "all" && (
              <>
                {" "}
                in <b>{current.label}</b>
              </>
            )}
          </>
        ) : failed ? (
          <>The articles could not be loaded.</>
        ) : (
          <>Loading {current.label.toLowerCase()}…</>
        )}
      </p>
      <ul
        ref={grid}
        className={`g3 ${styles.grid}`}
        aria-busy={loading || undefined}
      >
        {items.map((insight) => (
          <li
            key={insight.slug}
            data-slug={insight.slug}
            tabIndex={insight.slug === firstNew ? -1 : undefined}
            className={more.item}
          >
            <InsightCard insight={insight} className={cardClassName} />
          </li>
        ))}
      </ul>
      {(list?.nextCursor || failed) && (
        <div className={more.footer}>
          {failed && (
            <p className={more.error} role="alert">
              The next articles could not be loaded. Please try again.
            </p>
          )}
          <button
            type="button"
            className="btn ghost lg"
            disabled={loading}
            onClick={() =>
              void fetchInto(active, list?.nextCursor ?? undefined)
            }
          >
            {loading ? "Loading…" : failed ? "Try again" : "Load more articles"}
          </button>
        </div>
      )}
    </div>
  )
}
