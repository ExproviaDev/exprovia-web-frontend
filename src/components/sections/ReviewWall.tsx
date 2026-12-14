"use client"

import {
  Children,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import styles from "./ReviewWall.module.css"

/** Rows shown at first, and rows each "Load more" adds. */
const firstRows = 5
const moreRows = 3

// useLayoutEffect warns during server rendering; the server needs neither.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect

/**
 * The /reviews wall: a grid of review cards that shows five rows at first
 * and three more rows on each "Load more". A row is as many cards as the
 * grid has columns at the current width (three, two or one). Every card is
 * in the page from the start, the rest hidden, so all reviews stay in the
 * HTML for search engines.
 */
export function ReviewWall({ children }: { children: ReactNode }) {
  const cards = Children.toArray(children)
  const list = useRef<HTMLUListElement>(null)
  // Three columns until the grid is measured: the desktop layout.
  const [columns, setColumns] = useState(3)
  // Until then, CSS shows five rows of the layout the width has.
  const [measured, setMeasured] = useState(false)
  const [rows, setRows] = useState(firstRows)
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

  const visible = Math.min(cards.length, rows * columns)
  const remaining = cards.length - visible

  return (
    <>
      <ul
        ref={list}
        className={styles.wall}
        data-measured={measured ? "" : undefined}
      >
        {cards.map((card, index) => (
          <li
            key={index}
            hidden={index >= visible}
            tabIndex={index === firstNew ? -1 : undefined}
            data-new={firstNew !== null && index >= firstNew ? "" : undefined}
            className={styles.cell}
          >
            {card}
          </li>
        ))}
      </ul>
      {cards.length > firstRows * columns && (
        <div className={styles.footer}>
          <p className={styles.status} aria-live="polite">
            Showing {visible} of {cards.length} reviews
          </p>
          {remaining > 0 && (
            <button
              type="button"
              className="btn ghost lg"
              onClick={() => {
                setFirstNew(visible)
                setRows((current) => current + moreRows)
              }}
            >
              Load more reviews
              <span className={styles.count}>
                +{Math.min(remaining, moreRows * columns)}
              </span>
            </button>
          )}
        </div>
      )}
    </>
  )
}
