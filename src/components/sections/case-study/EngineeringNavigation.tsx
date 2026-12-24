"use client"

import { useEffect, useRef, useState } from "react"
import legacy from "../CaseStudyPage.module.css"
import styles from "./EngineeringCaseStudy.module.css"

/** A roadmap phase: its title and the sections it links to. */
export type RoadmapPhase = {
  title: string
  sections: readonly { id: string; label: string }[]
}

export function EngineeringNavigation({
  phases,
}: {
  phases: readonly RoadmapPhase[]
}) {
  const [current, setCurrent] = useState(phases[0]?.sections[0]?.id)
  const [menuOpen, setMenuOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const progress = useRef<HTMLProgressElement>(null)
  const mobileToggle = useRef<HTMLButtonElement>(null)
  const phaseIndex = phases.findIndex(({ sections }) =>
    sections.some(({ id }) => id === current),
  )
  const currentLabel = phases[phaseIndex]?.sections.find(
    ({ id }) => id === current,
  )?.label

  useEffect(() => {
    // The compact roadmap sticks directly below the site header.
    const header = document.querySelector<HTMLElement>(".hdr")
    const container = nav.current
    if (!header || !container) return
    const observer = new ResizeObserver(() => {
      container.style.setProperty(
        "--roadmap-top",
        `${Math.round(header.getBoundingClientRect().height)}px`,
      )
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    function close(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setMenuOpen(false)
      mobileToggle.current?.focus()
    }
    document.addEventListener("keydown", close)
    return () => document.removeEventListener("keydown", close)
  }, [menuOpen])

  useEffect(() => {
    const sections = phases
      .flatMap(({ sections }) =>
        sections.map(({ id }) => document.getElementById(id)),
      )
      .filter((section): section is HTMLElement => section !== null)
    const article = sections[0]?.closest("article")
    if (!article) return
    let frame = 0
    let offset = 0
    let lastId: string | undefined
    let lastProgress = -1

    function measure() {
      // Reading computed style forces a style pass, so do it on resize only.
      offset =
        Number.parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop,
        ) || 0
    }

    function update() {
      frame = 0
      const line = offset + 36
      let active = sections[0]
      for (const section of sections) {
        if (section.getBoundingClientRect().top > line) break
        active = section
      }
      if (active?.id !== lastId) {
        lastId = active?.id
        setCurrent(lastId)
      }
      const bounds = article!.getBoundingClientRect()
      const value = Math.round(
        100 *
          Math.max(
            0,
            Math.min(
              1,
              (line - bounds.top) /
                Math.max(1, bounds.height + line - innerHeight),
            ),
          ),
      )
      if (progress.current && value !== lastProgress) {
        lastProgress = value
        progress.current.value = value
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    function resize() {
      measure()
      schedule()
    }

    measure()
    const observer = new ResizeObserver(resize)
    observer.observe(article)
    schedule()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", resize)
    window.addEventListener("hashchange", schedule)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", resize)
      window.removeEventListener("hashchange", schedule)
    }
  }, [phases])

  useEffect(() => {
    const group = nav.current?.querySelector<HTMLDetailsElement>(
      `[data-phase="${phaseIndex}"]`,
    )
    if (group) group.open = true
  }, [phaseIndex])

  useEffect(() => {
    const container = nav.current
    const link = container?.querySelector('[aria-current="location"]')
    if (!link || !container || container.scrollHeight <= container.clientHeight)
      return
    const item = link.getBoundingClientRect()
    const bounds = container.getBoundingClientRect()
    if (item.top < bounds.top) container.scrollTop -= bounds.top - item.top + 10
    if (item.bottom > bounds.bottom)
      container.scrollTop += item.bottom - bounds.bottom + 10
  }, [current, menuOpen])

  return (
    <nav
      ref={nav}
      className={`${legacy.toc} ${styles.roadmap}`}
      aria-label="Case Study Roadmap"
    >
      <p className={styles.navTitle}>Case Study Roadmap</p>
      <button
        ref={mobileToggle}
        type="button"
        className={styles.navToggle}
        aria-expanded={menuOpen}
        aria-controls="engineering-roadmap"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span className={styles.navToggleText}>
          Case Study Roadmap
          {currentLabel && (
            <span className={styles.navCurrent}>
              <span className={styles.srOnly}>, current section: </span>
              {currentLabel}
            </span>
          )}
        </span>
        <span aria-hidden="true" className={styles.navToggleIcon}>
          {menuOpen ? "−" : "+"}
        </span>
      </button>
      <progress
        ref={progress}
        max={100}
        value={0}
        aria-label="Case study reading progress"
      />
      <div
        id="engineering-roadmap"
        className={styles.navGroups}
        data-expanded={menuOpen}
      >
        {phases.map(({ title, sections }, index) => (
          <details
            key={title}
            data-phase={index}
            data-current={index === phaseIndex || undefined}
          >
            <summary>
              <span className={styles.navNumber} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={styles.navTitle}>{title}</span>
            </summary>
            {/* These links scroll the page themselves (see onClick). */}
            <ol data-scroll-self>
              {sections.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={current === id ? "location" : undefined}
                    onClick={(event) => {
                      if (
                        event.ctrlKey ||
                        event.metaKey ||
                        event.altKey ||
                        event.shiftKey
                      )
                        return
                      if (!mobileToggle.current?.getClientRects().length) return
                      event.preventDefault()
                      setMenuOpen(false)
                      // Let the disclosure collapse before resolving the fragment position.
                      requestAnimationFrame(() => {
                        const target = document.getElementById(id)
                        if (!target) return
                        history.pushState(null, "", `#${id}`)
                        target.scrollIntoView()
                        target
                          .querySelector("h3")
                          ?.focus({ preventScroll: true })
                      })
                    }}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ol>
          </details>
        ))}
      </div>
    </nav>
  )
}
