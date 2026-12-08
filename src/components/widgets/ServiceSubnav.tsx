"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import type { ServiceLink } from "@/types/api.types"
import styles from "@/components/sections/ServiceDetailPage.module.css"

/**
 * Sticky on-page navigation that highlights the section in view. A section
 * becomes active once its top passes a line a third of the way down the
 * viewport (below the sticky header), so the highlight follows reading.
 */
export function ServiceSubnav({
  sections,
  cta,
}: {
  sections: readonly { id: string; label: string }[]
  cta: ServiceLink
}) {
  const [activeId, setActiveId] = useState<string>()
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight / 3
      let current: string | undefined
      for (const { id } of sections) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= line) current = id
      }
      // At the very bottom the last section may never reach the line.
      const bottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      const last = sections.at(-1)?.id
      const lastTop = last
        ? document.getElementById(last)?.getBoundingClientRect().top
        : undefined
      if (bottom && lastTop !== undefined && lastTop < window.innerHeight)
        current = last
      setActiveId(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [sections])

  // On narrow screens keep the active link visible in the scrolling list,
  // without moving the page itself.
  useEffect(() => {
    const list = listRef.current
    const link = list?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!list || !link || list.scrollWidth <= list.clientWidth) return
    const target = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2
    list.scrollTo({ left: target, behavior: "smooth" })
  }, [activeId])

  return (
    <nav aria-label="On this page" className={styles.subnav}>
      <div className="wrap">
        <ul ref={listRef}>
          {sections.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={id === activeId ? "true" : undefined}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <Link className="btn pri sm" href={cta.href}>
          {cta.label}
        </Link>
      </div>
    </nav>
  )
}
