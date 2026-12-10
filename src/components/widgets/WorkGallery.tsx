"use client"

import { type ReactNode, useState } from "react"
import type { WorkCategory } from "@/types/api.types"
import styles from "./WorkGallery.module.css"

/**
 * Filters the server-rendered project cards on /work by Work category. The
 * cards arrive as rendered output, so only the filter state lives here.
 * Categories without projects are not offered.
 */
export function WorkGallery({
  filters,
  items,
}: {
  filters: readonly WorkCategory[]
  items: readonly {
    id: string
    categories: readonly string[]
    card: ReactNode
  }[]
}) {
  const [active, setActive] = useState("all")
  const count = (id: string) =>
    id === "all"
      ? items.length
      : items.filter(({ categories }) => categories.includes(id)).length
  const shown = items.filter(
    ({ categories }) => active === "all" || categories.includes(active),
  )
  const options = [
    { id: "all", label: "All projects" },
    ...filters
      .map(({ slug, name }) => ({ id: slug, label: name }))
      .filter(({ id }) => count(id) > 0),
  ]
  const activeLabel = options.find(({ id }) => id === active)?.label

  return (
    <div className={styles.gallery}>
      <div className={styles.toolbar}>
        <div
          className={styles.chips}
          role="group"
          aria-label="Filter projects by category"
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
        Showing <b>{shown.length}</b>{" "}
        {shown.length === 1 ? "project" : "projects"}
        {active !== "all" && (
          <>
            {" "}
            in <b>{activeLabel}</b>
          </>
        )}
      </p>
      <ul className={`g3 ${styles.grid}`}>
        {items.map(({ id, categories, card }) => (
          <li
            key={id}
            id={id}
            hidden={active !== "all" && !categories.includes(active)}
          >
            {card}
          </li>
        ))}
      </ul>
    </div>
  )
}
