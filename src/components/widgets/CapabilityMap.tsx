"use client"

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react"
import Link from "next/link"
import { paths } from "@/config/routes"
import type { ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./CapabilityMap.module.css"

/** Short labels for the map nodes, keyed by capability id. */
const shortLabels: Record<string, string> = {
  "ai-agents": "AI agents",
  "ai-web-product": "Web & product",
  "ai-commerce": "AI commerce",
  "ai-integration-data": "Integrations",
  "ai-growth-search": "Growth & search",
  "ai-strategy-ops": "Strategy & ops",
}

/** The most capabilities the map places around its hub. */
const MAX_NODES = 12

/**
 * Node positions for `count` capabilities, in two columns around the hub
 * (row by row, left then right), and where each link meets its node.
 */
function slotsFor(count: number) {
  const rows = Math.max(1, Math.ceil(count / 2))
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / 2) + 1
    const left = index % 2 === 0
    return {
      area: `${row} / ${left ? 1 : 3}`,
      x: left ? 33 : 67,
      y: ((row - 0.5) / rows) * 100,
    }
  })
}

const tones = { p: "c-p", s: "c-s", t: "c-t" } as const
const CYCLE_MS = 3200

const motionQuery = "(prefers-reduced-motion: reduce)"
function subscribe(onChange: () => void) {
  const query = matchMedia(motionQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}
function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(motionQuery).matches,
    () => true,
  )
}

/**
 * Hero map of every capability (up to MAX_NODES). Hovering, focusing or tapping a node shows
 * that capability's services; until then it cycles through them on its own.
 */
export function CapabilityMap({
  pillars,
  icons,
  hubIcons,
}: {
  pillars: readonly ServicePillar[]
  /** Each capability's node icon, drawn on the server, by capability id. */
  icons: Readonly<Record<string, ReactNode>>
  /** The large icon in the hub, by capability id. */
  hubIcons: Readonly<Record<string, ReactNode>>
}) {
  const nodes = pillars.slice(0, MAX_NODES)
  const slots = slotsFor(nodes.length)
  const [activeId, setActiveId] = useState(nodes[0]?.id)
  const [interacted, setInteracted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)

  const activeIndex = Math.max(
    0,
    nodes.findIndex(({ id }) => id === activeId),
  )
  const active = nodes[activeIndex]

  useEffect(() => {
    const root = rootRef.current
    if (!root || !("IntersectionObserver" in window)) return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (reduced || interacted || paused || !visible || nodes.length < 2) return
    const timer = setTimeout(
      () => setActiveId(nodes[(activeIndex + 1) % nodes.length].id),
      CYCLE_MS,
    )
    return () => clearTimeout(timer)
  }, [reduced, interacted, paused, visible, activeIndex, nodes])

  if (!active) return null

  const choose = (id: string) => {
    setInteracted(true)
    setActiveId(id)
  }
  const shown = active.services.slice(0, 3)
  const more = active.services.length - shown.length

  return (
    <div
      ref={rootRef}
      className={cn(styles.map, tones[active.tone])}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className={styles.top}>
        <span>EXPROVIA / CAPABILITY MAP</span>
        <span className={styles.status}>
          <i aria-hidden="true" /> {pillars.length} capabilities ·{" "}
          {pillars.reduce((sum, { services }) => sum + services.length, 0)}{" "}
          services
        </span>
      </div>

      <div
        className={styles.network}
        style={{ "--rows": Math.ceil(nodes.length / 2) } as CSSProperties}
      >
        <svg
          className={styles.links}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {nodes.map(({ id }, index) => (
            <line
              key={id}
              x1="50"
              y1="50"
              x2={slots[index].x}
              y2={slots[index].y}
              data-active={id === active.id ? "true" : undefined}
            />
          ))}
        </svg>

        <div className={styles.hub} aria-hidden="true">
          <span key={active.id} className={styles.hubIcon}>
            {hubIcons[active.id]}
          </span>
        </div>

        <div
          className={styles.nodes}
          role="group"
          aria-label="Choose a capability"
        >
          {nodes.map((pillar, index) => (
            <button
              key={pillar.id}
              type="button"
              className={cn(styles.node, tones[pillar.tone])}
              style={{ gridArea: slots[index].area }}
              aria-pressed={pillar.id === active.id}
              onClick={() => choose(pillar.id)}
              onMouseEnter={() => choose(pillar.id)}
              onFocus={() => choose(pillar.id)}
            >
              <span>{icons[pillar.id]}</span>
              <b>{shortLabels[pillar.id] ?? pillar.title}</b>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.detail} aria-live={interacted ? "polite" : "off"}>
        <div className={styles.detailHead}>
          <div>
            <b>{active.title}</b>
            <span>{active.tagline}</span>
          </div>
          <Link
            className={styles.explore}
            href={paths.serviceCategory(active.id)}
          >
            Explore
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 12h15m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
        <ul aria-label={`${active.title} services`}>
          {shown.map((service) => (
            <li key={service.id}>
              <Link
                href={
                  service.slug
                    ? paths.service(active.id, service.slug)
                    : `${paths.serviceCategory(active.id)}#${service.id}`
                }
              >
                {service.name}
              </Link>
            </li>
          ))}
          {more > 0 && (
            <li className={styles.more}>
              <Link href={paths.serviceCategory(active.id)}>+{more} more</Link>
            </li>
          )}
        </ul>
        {!reduced && !interacted && (
          <span
            key={active.id}
            className={cn(
              styles.timer,
              (paused || !visible) && styles.timerPaused,
            )}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  )
}
