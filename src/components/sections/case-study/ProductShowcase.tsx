"use client"

import Image from "next/image"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import type { CaseStudy } from "@/schemas/caseStudyPage.schema"
import { isRemote, sizedImage } from "@/utils/image"
import legacy from "../CaseStudyPage.module.css"
import styles from "./ProductShowcase.module.css"

type Showcase = NonNullable<CaseStudy["showcase"]>

/** How long a chosen screen stays before the slideshow plays on. */
const HOLD_MS = 12000

/**
 * Product screens that crossfade with a slow zoom, beside a list of the
 * screens. It advances only while on screen and holds the first screen for
 * reduced motion. Choosing a screen in the list shows it in full and pauses
 * the slideshow for a while.
 */
export function ProductShowcase({
  showcase: { eyebrow, title, intro, slides },
  interval = 5600,
}: {
  showcase: Showcase
  interval?: number
}) {
  const section = useRef<HTMLElement>(null)
  const [{ active, previous }, setSlide] = useState({ active: 0, previous: -1 })
  // Counts each time playback starts, so the progress bar restarts with it.
  const [run, setRun] = useState(0)
  const [playing, setPlaying] = useState(false)
  // Non-zero while a chosen screen is held; each choice gets a new value.
  const [hold, setHold] = useState(0)
  const held = hold > 0
  const count = slides.length

  useEffect(() => {
    if (!hold) return
    const timer = window.setTimeout(() => setHold(0), HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [hold])

  function choose(index: number) {
    if (index !== active) setSlide({ active: index, previous: active })
    setHold((value) => value + 1)
  }

  useEffect(() => {
    const element = section.current
    if (!element || count < 2) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    let timer = 0

    function sync() {
      const play = visible && !document.hidden && !motion.matches && !held
      setPlaying(play)
      if (play === Boolean(timer)) return
      window.clearInterval(timer)
      timer = 0
      if (!play) return
      setRun((value) => value + 1)
      timer = window.setInterval(() => {
        setSlide(({ active }) => ({
          active: (active + 1) % count,
          previous: active,
        }))
      }, interval)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting)
        sync()
      },
      { threshold: 0.25 },
    )
    observer.observe(element)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    return () => {
      window.clearInterval(timer)
      observer.disconnect()
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
    }
  }, [count, interval, held])

  return (
    <section
      ref={section}
      className={`wrap ${styles.showcase}`}
      aria-labelledby="showcase-title"
      style={{ "--slide-duration": `${interval}ms` } as CSSProperties}
    >
      <div className={styles.copy}>
        <p className={legacy.eyebrow}>{eyebrow}</p>
        <h2 id="showcase-title">{title}</h2>
        {intro && <p className={styles.intro}>{intro}</p>}
      </div>

      <ol
        className={styles.steps}
        aria-label="Screens"
        data-playing={playing || undefined}
      >
        {slides.map(({ src, title, caption }, index) => (
          <li
            key={src}
            data-active={index === active || undefined}
            aria-current={index === active ? "step" : undefined}
          >
            <button
              type="button"
              aria-pressed={index === active && held}
              onClick={() => choose(index)}
            >
              <span className={styles.stepNumber} aria-hidden="true">
                {index + 1}
              </span>
              <strong>{title}</strong>
            </button>
            {caption && (
              <div className={styles.stepCaption}>
                <p>{caption}</p>
              </div>
            )}
            {index === active && count > 1 && (
              <span key={run} className={styles.progress} aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      <div className={styles.frame} data-held={held || undefined}>
        <figure className={styles.screen}>
          {slides.map(({ src, alt }, index) => (
            <div
              key={src}
              className={styles.slide}
              data-state={
                index === active
                  ? "active"
                  : index === previous
                    ? "leaving"
                    : undefined
              }
              aria-hidden={index !== active || undefined}
            >
              <Image
                src={sizedImage(src, 1600)}
                alt={alt}
                fill
                sizes="(max-width: 900px) 92vw, 62vw"
                unoptimized={isRemote(src)}
              />
            </div>
          ))}
        </figure>
      </div>
    </section>
  )
}
