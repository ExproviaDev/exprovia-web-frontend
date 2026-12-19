"use client"

import { useId, useState, type CSSProperties, type ReactNode } from "react"
import styles from "@/components/sections/ServicesGrid.module.css"

/** One service of the explorer, rendered on the server. */
export type ExplorerItem = {
  id: string
  title: string
  /** The service's colour (CSS). */
  color: string
  /** The picture (or icon) on its tinted stage. */
  art: ReactNode
  /** Over the picture: the count, icon and expertise. */
  overlay: ReactNode
  /** Under the title when open: text, points and the link. */
  content: ReactNode
}

const pad = (n: number) => String(n).padStart(2, "0")

/**
 * Homepage "Our services" as an explorer: the services listed down the left,
 * one open at a time with its text and link, and its picture large on the
 * right (inside the open service on narrow screens). Every service's text is
 * in the page; the closed ones are inert.
 */
export function ServiceExplorer({ items }: { items: readonly ExplorerItem[] }) {
  const [active, setActive] = useState(0)
  const base = useId()
  const total = pad(items.length)

  return (
    <div
      className={styles.explorer}
      style={{ "--a": items[active]?.color } as CSSProperties}
    >
      <ol className={styles.list}>
        {items.map((item, i) => {
          const open = i === active
          const button = `${base}-b${i}`
          const panel = `${base}-p${i}`
          return (
            <li
              key={item.id}
              className={styles.item}
              data-open={open || undefined}
              style={{ "--a": item.color } as CSSProperties}
            >
              <article>
                <h3 className={styles.head}>
                  <button
                    type="button"
                    id={button}
                    className={styles.toggle}
                    aria-expanded={open}
                    aria-controls={panel}
                    onClick={() => setActive(i)}
                  >
                    <span className={styles.num}>
                      {pad(i + 1)}
                      <span className="sr-only"> of {total}: </span>
                    </span>
                    <span className={styles.title}>{item.title}</span>
                    <span className={styles.chev} aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div
                  id={panel}
                  role="region"
                  aria-labelledby={button}
                  className={styles.body}
                  inert={!open}
                >
                  <div className={styles.bodyInner}>
                    <div className={styles.itemArt}>
                      <div className={styles.slide} data-active>
                        {item.art}
                      </div>
                    </div>
                    {item.content}
                  </div>
                </div>
              </article>
            </li>
          )
        })}
      </ol>

      <div className={styles.stage} aria-hidden="true" data-stage>
        {items.map((item, i) => (
          <div
            key={item.id}
            className={styles.slide}
            data-active={i === active || undefined}
            style={{ "--a": item.color } as CSSProperties}
          >
            {item.art}
            {item.overlay}
          </div>
        ))}
      </div>
    </div>
  )
}
