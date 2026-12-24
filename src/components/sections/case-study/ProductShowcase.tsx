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

const pad = (n: number) => String(n).padStart(2, "0")

/**
 * Product screens: the heading in the middle on top, then the open screen,
 * whole in a 16:10 frame, with the screens before and after it at the sides,
 * smaller and paler, where there is room. Under it the screen's number, name
 * and caption, and a mark for each screen that fills while it is open.
 * Screens crossfade. It advances only while on screen and holds the first
 * screen for reduced motion. Choosing a screen (its mark, or a screen at the
 * side) shows it and pauses the slideshow for a while.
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
  const before = (active - 1 + count) % count
  const after = (active + 1) % count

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
      className={styles.showcase}
      aria-labelledby="showcase-title"
      style={{ "--slide-duration": `${interval}ms` } as CSSProperties}
    >
      <div className={`wrap ${styles.copy}`}>
        <p className={legacy.eyebrow}>{eyebrow}</p>
        <h2 id="showcase-title">{title}</h2>
        {intro && <p className={styles.intro}>{intro}</p>}
      </div>

      <div className={styles.stage}>
        {/* The screens before and after the open one: for looking, and a
            click opens them. The marks below are the buttons. */}
        {count > 2 && (
          <Peek
            src={slides[before]!.src}
            side="before"
            onChoose={() => choose(before)}
          />
        )}
        <div className={styles.frame}>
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
                  sizes="(max-width: 900px) 92vw, 1060px"
                  unoptimized={isRemote(src)}
                />
              </div>
            ))}
          </figure>
        </div>
        {count > 1 && (
          <Peek
            src={slides[after]!.src}
            side="after"
            onChoose={() => choose(after)}
          />
        )}
      </div>

      <div className={`wrap ${styles.foot}`}>
        {/* Every caption in the same cell, so the tallest sets the height
            and nothing moves. */}
        <div className={styles.captions}>
          {slides.map(({ src, title, caption }, index) => (
            <div
              key={src}
              className={styles.caption}
              data-active={index === active || undefined}
              aria-current={index === active ? "step" : undefined}
              aria-hidden={index !== active || undefined}
            >
              <span className={styles.count}>
                {pad(index + 1)}
                <i> / {pad(count)}</i>
              </span>
              <div>
                <h3>{title}</h3>
                {caption && <p>{caption}</p>}
              </div>
            </div>
          ))}
        </div>
        {count > 1 && (
          <ol
            className={styles.marks}
            aria-label="Screens"
            data-playing={playing || undefined}
          >
            {slides.map(({ src, title }, index) => (
              <li key={src}>
                <button
                  type="button"
                  aria-label={`Show screen ${index + 1}: ${title}`}
                  aria-pressed={index === active && held}
                  data-active={index === active || undefined}
                  onClick={() => choose(index)}
                >
                  {index === active && (
                    <span
                      key={run}
                      className={styles.progress}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}

/** A screen at the side of the open one, smaller and paler. */
function Peek({
  src,
  side,
  onChoose,
}: {
  src: string
  side: "before" | "after"
  onChoose: () => void
}) {
  return (
    <div
      className={styles.peek}
      data-side={side}
      aria-hidden="true"
      onClick={onChoose}
    >
      <Image
        src={sizedImage(src, 900)}
        alt=""
        fill
        sizes="320px"
        unoptimized={isRemote(src)}
      />
    </div>
  )
}
