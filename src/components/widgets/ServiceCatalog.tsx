"use client"

import Link from "next/link"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { ServiceVisual } from "@/components/sections/ServiceVisual"
import { anchors, paths } from "@/config/routes"
import type { CatalogService, ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./ServiceCatalog.module.css"

const tones = { p: "c-p", s: "c-s", t: "c-t" } as const

function matches(
  query: string,
  pillar: ServicePillar,
  service: CatalogService,
) {
  if (!query) return true
  return [pillar.title, service.name, service.summary, ...service.includes]
    .join(" ")
    .toLowerCase()
    .includes(query)
}

function Arrow() {
  return (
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
  )
}

/**
 * Every capability and service, always rendered so links such as
 * /services#custom-ai-agents land on their card. Filters and search only hide
 * cards; following any link into the catalog clears them and highlights the
 * target.
 */
export function ServiceCatalog({
  pillars,
  icons,
}: {
  pillars: readonly ServicePillar[]
  /** Each capability's icon, drawn on the server, by capability id. */
  icons: Readonly<Record<string, ReactNode>>
}) {
  const [pillarId, setPillarId] = useState("all")
  const [query, setQuery] = useState("")
  const [highlight, setHighlight] = useState<string>()
  const search = query.trim().toLowerCase()

  const ids = useMemo(
    () =>
      new Set(
        pillars.flatMap(({ id, services }) => [
          id,
          ...services.map((service) => service.id),
        ]),
      ),
    [pillars],
  )

  // Hash links (the finder, the hero map, the mega menu) clear the filters so
  // their target is visible, then highlight it.
  useEffect(() => {
    const show = (hash: string) => {
      const id = decodeURIComponent(hash.replace(/^#/, ""))
      if (!ids.has(id)) return
      setPillarId("all")
      setQuery("")
      setHighlight(id)
      // Scroll after the filters clear, in case the target was hidden.
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({ block: "start" }),
      )
    }
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href*='#']")
      if (!(link instanceof HTMLAnchorElement)) return
      const url = new URL(link.href)
      if (url.pathname === window.location.pathname) show(url.hash)
    }
    const onHash = () => show(window.location.hash)
    // Handle a hash in the URL the page was opened with.
    const initial = requestAnimationFrame(onHash)
    document.addEventListener("click", onClick, true)
    window.addEventListener("hashchange", onHash)
    return () => {
      cancelAnimationFrame(initial)
      document.removeEventListener("click", onClick, true)
      window.removeEventListener("hashchange", onHash)
    }
  }, [ids])

  const visible = pillars.map((pillar) => ({
    pillar,
    shown:
      pillarId === "all" || pillarId === pillar.id
        ? pillar.services.filter((service) => matches(search, pillar, service))
        : [],
  }))
  const serviceCount = visible.reduce((sum, { shown }) => sum + shown.length, 0)
  const pillarCount = visible.filter(({ shown }) => shown.length).length
  const total = pillars.reduce((sum, { services }) => sum + services.length, 0)

  return (
    <div className={styles.catalog}>
      <div className={styles.toolbar}>
        <div
          className={styles.chips}
          role="group"
          aria-label="Filter by capability"
        >
          <button
            type="button"
            aria-pressed={pillarId === "all"}
            onClick={() => setPillarId("all")}
          >
            All services <span>{total}</span>
          </button>
          {pillars.map(({ id, title, services }) => (
            <button
              key={id}
              type="button"
              aria-pressed={pillarId === id}
              onClick={() => setPillarId(id)}
            >
              {title} <span>{services.length}</span>
            </button>
          ))}
        </div>
        <label className={styles.search}>
          <svg
            aria-hidden="true"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm9 16-4-4" />
          </svg>
          <span className="sr-only">Search services</span>
          <input
            type="search"
            value={query}
            placeholder={`Search ${total} services`}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      <p className={styles.result} aria-live="polite">
        Showing <b>{serviceCount}</b>{" "}
        {serviceCount === 1 ? "service" : "services"} in <b>{pillarCount}</b>{" "}
        {pillarCount === 1 ? "capability" : "capabilities"}
      </p>

      {visible.map(({ pillar, shown }, index) => {
        const shownIds = new Set(shown.map(({ id }) => id))
        return (
          <section
            key={pillar.id}
            id={pillar.id}
            hidden={!shown.length}
            aria-labelledby={`${pillar.id}-title`}
            className={cn(
              styles.pillar,
              tones[pillar.tone],
              highlight === pillar.id && styles.highlight,
            )}
          >
            <div className={styles.intro}>
              <div className={styles.introHead}>
                <span className={styles.icon}>{icons[pillar.id]}</span>
                <span className={styles.count}>
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {String(pillars.length).padStart(2, "0")}
                </span>
              </div>
              <h3 id={`${pillar.id}-title`}>{pillar.title}</h3>
              <p className={styles.tagline}>{pillar.tagline}</p>
              <p className={styles.description}>{pillar.description}</p>
              <div className={styles.visual}>
                <ServiceVisual kind={pillar.visual} />
              </div>
            </div>
            <ul className={styles.services}>
              {pillar.services.map((service) => (
                <li
                  key={service.id}
                  id={service.id}
                  hidden={!shownIds.has(service.id)}
                  className={cn(
                    styles.service,
                    highlight === service.id && styles.highlight,
                  )}
                >
                  <div className={styles.serviceHead}>
                    <h4>{service.name}</h4>
                    {service.slug && (
                      <span className={styles.badge}>Full guide</span>
                    )}
                  </div>
                  <p>{service.summary}</p>
                  <ul
                    className={styles.includes}
                    aria-label={`${service.name} includes`}
                  >
                    {service.includes.map((item) => (
                      <li key={item}>
                        <svg
                          aria-hidden="true"
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12l5 5L20 7" />
                        </svg>
                        {item}
                      </li>
                    ))}
                  </ul>
                  {service.slug ? (
                    <Link
                      className={cn(styles.action, styles.primary)}
                      href={paths.service(service.slug)}
                    >
                      Explore {service.name} <Arrow />
                    </Link>
                  ) : (
                    <Link className={styles.action} href={anchors.contact}>
                      Discuss this service <Arrow />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}

      {serviceCount === 0 && (
        <div className={styles.empty}>
          <h3>No services match &ldquo;{query.trim()}&rdquo;</h3>
          <p>
            Try another word, or tell us what you need and we&rsquo;ll point you
            to the right service.
          </p>
          <div>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                setQuery("")
                setPillarId("all")
              }}
            >
              Clear search
            </button>
            <Link className="btn pri sm" href={anchors.contact}>
              Ask our team
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
