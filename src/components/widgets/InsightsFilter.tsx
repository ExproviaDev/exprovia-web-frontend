"use client"

import { useRef, useState } from "react"
import { InsightCard } from "@/components/sections/InsightCard"
import {
  fetchListPage,
  itemProps,
  LoadMoreFooter,
  pauseScrollAnchoring,
  SkeletonItems,
  useArrival,
} from "@/components/ui/LoadMore"
import type { Insight, InsightCategory } from "@/types/api.types"
import styles from "./WorkGallery.module.css"

type Filter = InsightCategory | "all"
type List = { items: Insight[]; nextCursor: string | null }

/** GET /api/insights: the next page of one filter, from the server. */
function loadPage(filter: Filter, cursor?: string) {
  const query = new URLSearchParams()
  if (cursor) query.set("cursor", cursor)
  if (filter !== "all") query.set("category", filter)
  return fetchListPage<Insight>(`/api/insights?${query}`)
}

/** Cards per page, and placeholders while a topic's first page loads. */
const PAGE_SIZE = 12
const FIRST_PLACEHOLDERS = 6

/**
 * The articles on /insights, a page at a time. The first page of "All
 * articles" comes from the server; a topic, or "Load more", fetches its next
 * page through /api/insights (the site key stays on the server). Each topic
 * keeps its own list and cursor, so switching back costs nothing. While a
 * page loads, placeholder cards hold its place; new cards rise in. "All
 * articles" leaves out the featured article the hero already shows.
 */
export function InsightsFilter({
  filters,
  total,
  initial,
  featured,
  cardClassName,
}: {
  /** Topics with their article counts, in admin order. */
  filters: readonly { id: InsightCategory; label: string; count: number }[]
  /** Every published article. */
  total: number
  /** The first page of all articles. */
  initial: List
  /** The slug of the article featured above the list, if any. */
  featured?: string
  cardClassName?: string
}) {
  const [active, setActive] = useState<Filter>("all")
  const [lists, setLists] = useState<Partial<Record<Filter, List>>>({
    all: {
      ...initial,
      items: initial.items.filter(({ slug }) => slug !== featured),
    },
  })
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  // Where the last "Load more" started adding, for its entrance and focus.
  const [firstNew, setFirstNew] = useState<number | null>(null)
  const grid = useRef<HTMLUListElement>(null)

  const options = [
    {
      id: "all" as const,
      label: "All articles",
      count: featured ? Math.max(total - 1, 0) : total,
    },
    ...filters.filter(({ count }) => count > 0),
  ]
  const current = options.find(({ id }) => id === active) ?? options[0]
  const list = lists[active]
  const items = list?.items ?? []
  useArrival(grid, firstNew, items.length)

  async function fetchInto(filter: Filter, cursor?: string) {
    const resume = pauseScrollAnchoring()
    setLoading(true)
    setFailed(false)
    try {
      const page = await loadPage(filter, cursor)
      // One request at a time (the button waits), so this list is current.
      const appending = Boolean(cursor) && !page.reset
      const kept = appending ? (lists[filter]?.items ?? []) : []
      const seen = new Set(kept.map(({ slug }) => slug))
      if (filter === "all" && featured) seen.add(featured)
      const added = page.items.filter(({ slug }) => !seen.has(slug))
      setLists((previous) => ({
        ...previous,
        [filter]: { items: [...kept, ...added], nextCursor: page.nextCursor },
      }))
      if (appending) setFirstNew(added.length > 0 ? kept.length : null)
    } catch (error) {
      console.error("[insights] Could not load more articles.", error)
      setFailed(true)
    } finally {
      setLoading(false)
      resume()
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
        className={`g3 ${styles.grid} m-slide`}
        aria-busy={loading || undefined}
      >
        {items.map((insight, index) => (
          <li
            key={insight.slug}
            data-slug={insight.slug}
            {...itemProps(index, firstNew)}
          >
            <InsightCard insight={insight} className={cardClassName} />
          </li>
        ))}
        {loading && (
          <SkeletonItems count={list ? 3 : FIRST_PLACEHOLDERS} media />
        )}
      </ul>
      <LoadMoreFooter
        hasMore={Boolean(list?.nextCursor) || failed}
        loading={loading}
        failed={failed}
        onLoadMore={() => void fetchInto(active, list?.nextCursor ?? undefined)}
        label="Load more articles"
        more={
          list?.nextCursor
            ? Math.min(current.count - items.length, PAGE_SIZE) || undefined
            : undefined
        }
      />
    </div>
  )
}
