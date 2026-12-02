"use client"

import { type ReactNode, useState } from "react"
import type { ProjectCapability } from "@/types/api.types"
import styles from "./WorkGallery.module.css"

type Filter = ProjectCapability | "all"

/**
 * Filters the server-rendered project cards on /work by capability. The
 * cards arrive as rendered output, so only the filter state lives here.
 */
export function WorkGallery({
  filters,
  items,
}: {
  filters: readonly { id: ProjectCapability; label: string }[]
  items: readonly {
    id: string
    capabilities: readonly ProjectCapability[]
    card: ReactNode
  }[]
}) {
  const [active, setActive] = useState<Filter>("all")
  const count = (id: Filter) =>
    id === "all"
      ? items.length
      : items.filter(({ capabilities }) => capabilities.includes(id)).length
  const shown = items.filter(
    ({ capabilities }) => active === "all" || capabilities.includes(active),
  )
  const options = [
    { id: "all" as const, label: "All projects" },
    ...filters.filter(({ id }) => count(id) > 0),
  ]
  const activeLabel = options.find(({ id }) => id === active)?.label

  return (
    <div className={styles.gallery}>
      <div className={styles.toolbar}>
        <div
          className={styles.chips}
          role="group"
          aria-label="Filter projects by capability"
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
        {items.map(({ id, capabilities, card }) => (
          <li
            key={id}
            id={id}
            hidden={active !== "all" && !capabilities.includes(active)}
          >
            {card}
          </li>
        ))}
      </ul>
    </div>
  )
}
