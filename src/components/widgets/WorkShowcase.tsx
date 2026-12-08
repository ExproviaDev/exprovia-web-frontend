"use client"

import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react"
import type { Tone } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./WorkShowcase.module.css"

export type ShowcaseProject = {
  id: string
  client: string
  sector: string
  tone: Tone
  results: readonly { value: string; label: string }[]
}

/** How long each project stays on screen while the explorer plays. */
const SLIDE_MS = 5200

/**
 * The /work hero's project explorer: one tab per featured project, each
 * showing its visual and results. It advances on its own while on screen,
 * pauses on hover or focus, and stays still for visitors who prefer reduced
 * motion. The visuals are server-rendered and passed in as `stages`.
 */
export function WorkShowcase({
  projects,
  stages,
}: {
  projects: readonly ShowcaseProject[]
  stages: readonly ReactNode[]
}) {
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const [motion, setMotion] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setMotion(!query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry?.isIntersecting ?? false),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const autoplay = motion && projects.length > 1
  const playing = autoplay && onScreen && !hovered && !focused

  function select(index: number, moveFocus = false) {
    const next = (index + projects.length) % projects.length
    setActive(next)
    if (moveFocus) tabs.current[next]?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, number> = {
      ArrowRight: active + 1,
      ArrowDown: active + 1,
      ArrowLeft: active - 1,
      ArrowUp: active - 1,
      Home: 0,
      End: projects.length - 1,
    }
    const target = moves[event.key]
    if (target === undefined) return
    event.preventDefault()
    select(target, true)
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
  }

  return (
    <div
      ref={root}
      className={styles.showcase}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
    >
      <div className={styles.halo} aria-hidden="true" />
      <div className={styles.panel}>
        <div className={styles.bar} aria-hidden="true">
          <span className={styles.dots}>
            <i />
            <i />
            <i />
          </span>
          <span className={styles.address}>exprovia / work</span>
          <span className={styles.live}>
            <i /> In production
          </span>
        </div>

        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Featured projects"
        >
          {projects.map((project, index) => {
            const selected = index === active
            return (
              <button
                key={project.id}
                ref={(node) => {
                  tabs.current[index] = node
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${index}`}
                aria-selected={selected}
                aria-controls={`${id}-panel-${index}`}
                tabIndex={selected ? 0 : -1}
                className={cn(styles.tab, `c-${project.tone}`)}
                onClick={() => select(index)}
                onKeyDown={onKeyDown}
              >
                <i aria-hidden="true" />
                {project.client}
                {selected && autoplay && (
                  // The bar's own animation sets the pace: when it ends, the
                  // next project opens, so the two never drift apart.
                  <span
                    key={active}
                    className={styles.progress}
                    style={{
                      animationDuration: `${SLIDE_MS}ms`,
                      animationPlayState: playing ? "running" : "paused",
                    }}
                    onAnimationEnd={() => select(active + 1)}
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className={styles.panels}>
          {projects.map((project, index) => {
            const selected = index === active
            return (
              <div
                key={project.id}
                role="tabpanel"
                id={`${id}-panel-${index}`}
                aria-labelledby={`${id}-tab-${index}`}
                aria-hidden={!selected}
                inert={!selected}
                data-active={selected || undefined}
                className={cn(styles.slide, `c-${project.tone}`)}
              >
                <div className={styles.stage}>{stages[index]}</div>
                <div className={styles.info}>
                  <span className={styles.sector}>{project.sector}</span>
                  <dl className={styles.results}>
                    {project.results.slice(0, 3).map((result, order) => (
                      <div
                        key={result.label}
                        style={{ "--order": order } as CSSProperties}
                      >
                        <dt>{result.value}</dt>
                        <dd>{result.label}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
