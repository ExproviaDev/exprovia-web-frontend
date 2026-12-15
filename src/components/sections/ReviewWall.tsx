"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  fetchListPage,
  itemProps,
  LoadMoreFooter,
  pauseScrollAnchoring,
  SkeletonItems,
  useArrival,
} from "@/components/ui/LoadMore"
import type { CursorPage, Review } from "@/types/api.types"
import { cn } from "@/utils/cn"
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
function loadPage(cursor: string, offset: number) {
  const query = new URLSearchParams({ cursor, offset: String(offset) })
  return fetchListPage<Review>(`/api/reviews?${query}`)
}

/**
 * The /reviews wall: a grid of review cards that shows five rows at first
 * and three more rows on each "Load more". A row is as many cards as the
 * grid has columns at the current width (three, two or one).
 *
 * The first page of reviews comes from the server (all in the HTML, the ones
 * past five rows hidden). When a "Load more" needs more than are loaded, the
 * next page comes through /api/reviews, so the site key stays on the server;
 * a row of placeholder cards holds its place meanwhile. New cards rise in.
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

  const visible = Math.min(reviews.length, rows * columns)
  // Keyboard and screen reader users continue from the first new review.
  useArrival(list, firstNew, visible)
  const remaining = reviews.length - visible
  const step = moreRows * columns

  async function showMore() {
    const wanted = (rows + moreRows) * columns
    const resume = pauseScrollAnchoring()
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
      if (loaded.length <= visible) {
        resume()
        return
      }
    }
    setFirstNew(visible)
    setRows((current) => current + moreRows)
    resume()
  }

  return (
    <>
      <ul
        ref={list}
        className={styles.wall}
        data-measured={measured ? "" : undefined}
        aria-busy={loading || undefined}
      >
        {reviews.map((review, index) => {
          const arrival = itemProps(index, firstNew)
          return (
            <li
              key={review.id}
              hidden={index >= visible}
              {...arrival}
              className={cn(styles.cell, arrival.className)}
            >
              <ReviewCard
                review={review}
                expandable
                className={
                  review.id === featuredId ? featuredClassName : undefined
                }
              />
            </li>
          )
        })}
        {loading && (
          <SkeletonItems count={columns} itemClassName={styles.cell} />
        )}
      </ul>
      {(reviews.length > firstRows * columns || cursor !== null) && (
        <LoadMoreFooter
          status={
            cursor === null ? (
              <>
                Showing <b>{visible}</b> of <b>{reviews.length}</b> reviews
              </>
            ) : total ? (
              <>
                Showing <b>{visible}</b> of <b>{total}</b> reviews
              </>
            ) : (
              <>
                Showing <b>{visible}</b> reviews
              </>
            )
          }
          hasMore={remaining > 0 || cursor !== null}
          loading={loading}
          failed={failed}
          onLoadMore={() => void showMore()}
          label="Load more reviews"
          more={cursor === null ? Math.min(remaining, step) : step}
        />
      )}
    </>
  )
}
