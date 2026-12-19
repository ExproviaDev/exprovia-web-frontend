"use client"

import { useEffect, useState, type CSSProperties } from "react"
import styles from "@/components/sections/InsightsPage.module.css"

/** Where a heading counts as being read: just below the sticky header. */
const READING_LINE = 140

/**
 * An article's "On this page" list. The section being read is marked as it
 * scrolls past (aria-current), and the line beside the list fills as the
 * article is read.
 */
export function ArticleToc({
  items,
}: {
  items: readonly { id: string; text: string }[]
}) {
  const [active, setActive] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const headings = items
      .map(({ id }) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    const article = headings[0]?.closest("article")
    if (!headings.length || !article) return

    let frame = 0
    const update = () => {
      frame = 0
      // The last heading above the reading line is the section being read.
      let current: string | null = null
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top - READING_LINE <= 0)
          current = heading.id
        else break
      }
      setActive(current)
      const box = article.getBoundingClientRect()
      const read = (READING_LINE - box.top) / Math.max(1, box.height)
      setProgress(Math.min(1, Math.max(0, read)))
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [items])

  return (
    <nav
      aria-label="On this page"
      className={styles.toc}
      style={{ "--read": progress } as CSSProperties}
    >
      <b>On this page</b>
      <ol>
        {items.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
            >
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
