"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import type { CursorPage, Review } from "@/types/api.types"
import { ReviewCard } from "./ReviewCard"
import styles from "./ReviewWall.module.css"

/** Rows shown at first, and rows each "Load more" adds. */
const firstRows = 5
const moreRows = 3

// useLayoutEffect warns during server rendering; the server needs neither.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

/**
 * GET /api/reviews: the next page of reviews, from the server. `offset` is
 * how many are loaded, so the reviewers' colours keep their turn.
 */
async function loadPage(
  cursor: string,
  offset: number,
): Promise<CursorPage<Review>> {
  const query = new URLSearchParams({ cursor, offset: String(offset) })
  const response = await fetch(`/api/reviews?${query}`)
  const body = (await response.json().catch(() => undefined)) as
    { success?: boolean; data?: CursorPage<Review> } | undefined
  if (!response.ok || !body?.success || !body.data)
    throw new Error(`GET /api/reviews failed (HTTP ${response.status})`)
  return body.data
}

/**
 * The /reviews wall: a grid of review cards that shows five rows at first
 * and three more rows on each "Load more". A row is as many cards as the
 * grid has columns at the current width (three, two or one).
 *
 * The first page of reviews comes from the server (all in the HTML, the ones
 * past five rows hidden). When a "Load more" needs more than are loaded, the
 * next page comes through /api/reviews, so the site key stays on the server.
 */
export function ReviewWall({
  initial,
  total,
  featuredId,
  featuredClassName,
}: {
  /** The first page of reviews. */
  initial: CursorPage<Review>
  /** How many reviews there are, when known. */
  total?: number
  /** The review shown larger, with this class. */
  featuredId?: string
  featuredClassName?: string
}) {
  const list = useRef<HTMLUListElement>(null)
  const [reviews, setReviews] = useState(initial.items)
  const [cursor, setCursor] = useState(initial.nextCursor)
  // Three columns until the grid is measured: the desktop layout.
  const [columns, setColumns] = useState(3)
  // Until then, CSS shows five rows of the layout the width has.
  const [measured, setMeasured] = useState(false)
  const [rows, setRows] = useState(firstRows)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  // The first card a "Load more" revealed, to move focus to it.
  const [firstNew, setFirstNew] = useState<number | null>(null)

  useIsomorphicLayoutEffect(() => {
    const grid = list.current
    if (!grid) return
    const measure = () =>
      setColumns(
        getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean)
          .length || 1,
      )
    measure()
    setMeasured(true)
    const observer = new ResizeObserver(measure)
    observer.observe(grid)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (firstNew === null) return
    // Keyboard and screen reader users continue from the first new review.
    list.current
      ?.querySelector<HTMLElement>(`:scope > li:nth-child(${firstNew + 1})`)
      ?.focus({ preventScroll: true })
  }, [firstNew])

  const visible = Math.min(reviews.length, rows * columns)
  const remaining = reviews.length - visible
  const step = moreRows * columns

  async function showMore() {
    const wanted = (rows + moreRows) * columns
    setFailed(false)
    if (reviews.length < wanted && cursor) {
      let loaded = reviews
      let next: string | null = cursor
      setLoading(true)
      try {
        // Usually one page covers the next three rows.
        while (loaded.length < wanted && next) {
          const page = await loadPage(next, loaded.length)
          const kept = page.reset ? [] : loaded
          const seen = new Set(kept.map(({ id }) => id))
          loaded = [...kept, ...page.items.filter(({ id }) => !seen.has(id))]
          next = page.nextCursor
          if (page.reset) break
        }
      } catch (error) {
        console.error("[reviews] Could not load more reviews.", error)
        setFailed(true)
      }
      setLoading(false)
      setReviews(loaded)
      setCursor(next)
      if (loaded.length <= visible) return
    }
    setFirstNew(visible)
    setRows((current) => current + moreRows)
  }

  return (
    <>
      <ul
        ref={list}
        className={styles.wall}
        data-measured={measured ? "" : undefined}
        aria-busy={loading || undefined}
      >
        {reviews.map((review, index) => (
          <li
            key={review.id}
            hidden={index >= visible}
            tabIndex={index === firstNew ? -1 : undefined}
            data-new={firstNew !== null && index >= firstNew ? "" : undefined}
            className={styles.cell}
          >
            <ReviewCard
              review={review}
              expandable
              className={
                review.id === featuredId ? featuredClassName : undefined
              }
            />
          </li>
        ))}
      </ul>
      {(reviews.length > firstRows * columns || cursor !== null) && (
        <div className={styles.footer}>
          <p className={styles.status} aria-live="polite">
            {cursor === null
              ? `Showing ${visible} of ${reviews.length} reviews`
              : total
                ? `Showing ${visible} of ${total} reviews`
                : `Showing ${visible} reviews`}
          </p>
          {failed && (
            <p className={styles.status} role="alert">
              More reviews could not be loaded. Please try again.
            </p>
          )}
          {(remaining > 0 || cursor !== null) && (
            <button
              type="button"
              className="btn ghost lg"
              disabled={loading}
              onClick={() => void showMore()}
            >
              {loading ? "Loading…" : "Load more reviews"}
              {!loading && (
                <span className={styles.count}>
                  +{cursor === null ? Math.min(remaining, step) : step}
                </span>
              )}
            </button>
          )}
        </div>
      )}
    </>
  )
}
