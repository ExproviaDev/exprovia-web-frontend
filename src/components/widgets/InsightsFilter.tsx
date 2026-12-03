"use client"

import { type ReactNode, useState } from "react"
import type { InsightCategory } from "@/types/api.types"
import styles from "./WorkGallery.module.css"

type Filter = InsightCategory | "all"

/**
 * Filters the server-rendered article cards on /insights by category. The
 * cards arrive as rendered output, so only the filter state lives here.
 */
export function InsightsFilter({
  filters,
  items,
}: {
  filters: readonly { id: InsightCategory; label: string }[]
  items: readonly { id: string; category: InsightCategory; card: ReactNode }[]
}) {
  const [active, setActive] = useState<Filter>("all")
  const count = (id: Filter) =>
    id === "all"
      ? items.length
      : items.filter(({ category }) => category === id).length
  const shown = count(active)
  const options = [
    { id: "all" as const, label: "All articles" },
    ...filters.filter(({ id }) => count(id) > 0),
  ]
  const activeLabel = options.find(({ id }) => id === active)?.label

  return (
    <div className={styles.gallery}>
      <div className={styles.toolbar}>
        <div
          className={styles.chips}
          role="group"
          aria-label="Filter articles by topic"
        >
          {options.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={active === id}
              onClick={() => setActive(id)}
            >
              {label} <span>{count(id)}</span>
            </button>
          ))}
        </div>
      </div>
      <p className={styles.result} aria-live="polite">
        Showing <b>{shown}</b> {shown === 1 ? "article" : "articles"}
        {active !== "all" && (
          <>
            {" "}
            in <b>{activeLabel}</b>
          </>
        )}
      </p>
      <ul className={`g3 ${styles.grid}`}>
        {items.map(({ id, category, card }) => (
          <li key={id} hidden={active !== "all" && category !== active}>
            {card}
          </li>
        ))}
      </ul>
    </div>
  )
}
