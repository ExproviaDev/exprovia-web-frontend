"use client"

import { useEffect, useRef, useState } from "react"
import styles from "@/components/sections/CaseStudyPage.module.css"

type SectionLink = { id: string; label: string }

export function CaseStudyNavigation({
  links,
}: {
  links: readonly SectionLink[]
}) {
  const [current, setCurrent] = useState(links[0]?.id)
  const navigation = useRef<HTMLElement>(null)
  const destination = useRef<{ id: string; expires: number } | null>(null)

  useEffect(() => {
    const sections = links
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null)
    let frame: number | null = null

    function update() {
      frame = null
      const scrollPadding =
        Number.parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop,
        ) || 0
      const readingLine = scrollPadding + 36
      const pending = destination.current
      if (pending && performance.now() < pending.expires) {
        const target = document.getElementById(pending.id)
        if (
          target &&
          Math.abs(target.getBoundingClientRect().top - scrollPadding) > 3
        )
          return
      }
      destination.current = null
      let visible = sections[0]

      for (const section of sections) {
        if (section.getBoundingClientRect().top > readingLine) break
        visible = section
      }

      setCurrent(visible?.id)
    }

    function scheduleUpdate() {
      if (frame === null) frame = requestAnimationFrame(update)
    }

    function finishScroll() {
      destination.current = null
      scheduleUpdate()
    }

    scheduleUpdate()
    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("scrollend", finishScroll)
    window.addEventListener("resize", scheduleUpdate)
    window.addEventListener("hashchange", scheduleUpdate)
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("scrollend", finishScroll)
      window.removeEventListener("resize", scheduleUpdate)
      window.removeEventListener("hashchange", scheduleUpdate)
    }
  }, [links])

  useEffect(() => {
    const nav = navigation.current
    if (!nav || nav.scrollHeight <= nav.clientHeight) return
    const activeLink = nav.querySelector('[aria-current="location"]')
    if (!activeLink) return
    const link = activeLink.getBoundingClientRect()
    const bounds = nav.getBoundingClientRect()
    if (link.top < bounds.top) nav.scrollTop -= bounds.top - link.top + 10
    else if (link.bottom > bounds.bottom)
      nav.scrollTop += link.bottom - bounds.bottom + 10
  }, [current])

  return (
    <nav
      ref={navigation}
      className={styles.toc}
      aria-labelledby="case-study-navigation-title"
    >
      <h2 id="case-study-navigation-title">Case Study Roadmap</h2>
      <ol>
        {links.map(({ id, label }, index) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === current ? "location" : undefined}
              onClick={(event) => {
                if (
                  event.ctrlKey ||
                  event.metaKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return
                destination.current = { id, expires: performance.now() + 850 }
                setCurrent(id)
              }}
            >
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
