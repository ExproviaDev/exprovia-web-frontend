"use client"

import Link from "next/link"
import { useState, type ReactNode } from "react"
import { anchors, paths } from "@/config/routes"
import type {
  CatalogService,
  ServiceGoal,
  ServicePillar,
} from "@/types/api.types"
import styles from "./ServiceFinder.module.css"

const tones = { p: "c-p", s: "c-s", t: "c-t" } as const

/**
 * "What do you want to improve?" Picking a goal recommends catalog services,
 * each linking to its card further down the page.
 */
export function ServiceFinder({
  goals,
  pillars,
  icons,
}: {
  goals: readonly [ServiceGoal, ...ServiceGoal[]]
  pillars: readonly ServicePillar[]
  /** Each goal's icon, drawn on the server, by goal id. */
  icons: Readonly<Record<string, ReactNode>>
}) {
  const [goalId, setGoalId] = useState(goals[0].id)
  const goal = goals.find(({ id }) => id === goalId) ?? goals[0]

  const lookup = new Map<
    string,
    { service: CatalogService; pillar: ServicePillar }
  >()
  for (const pillar of pillars)
    for (const service of pillar.services)
      lookup.set(service.id, { service, pillar })
  const picksFor = (option: ServiceGoal) =>
    option.serviceIds.flatMap((id) => {
      const match = lookup.get(id)
      return match ? [match] : []
    })

  return (
    <div className={styles.finder}>
      <div
        className={styles.goals}
        role="group"
        aria-label="Choose what you want to improve"
      >
        {goals.map(({ id, label, hint, serviceIds }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === goalId}
            onClick={() => setGoalId(id)}
          >
            <span className={styles.goalTop}>
              <span className={styles.goalIcon}>{icons[id]}</span>
              <span className={styles.goalCheck} aria-hidden="true">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12l5 5L20 7" />
                </svg>
              </span>
            </span>
            <span className={styles.goalLabel}>{label}</span>
            <span className={styles.goalHint}>{hint}</span>
            <span className={styles.goalCount}>
              {serviceIds.length} recommended services
            </span>
          </button>
        ))}
      </div>

      {/* Every goal's recommendations share one grid cell and only the
          selected one is shown, so the panel keeps the height of the tallest
          and the goal cards never resize when the selection changes. */}
      <div className={styles.result}>
        <p className="sr-only" aria-live="polite">
          Showing recommendations for {goal.label}
        </p>
        <div className={styles.stack}>
          {goals.map((option) => (
            <div
              key={option.id}
              className={styles.option}
              data-active={option.id === goal.id ? "true" : undefined}
              aria-hidden={option.id !== goal.id}
              inert={option.id !== goal.id}
            >
              <div className={styles.resultHead}>
                <small>Recommended for you</small>
                <h3>{option.label}</h3>
                <p>{option.description}</p>
              </div>
              <ol className={styles.picks}>
                {picksFor(option).map(({ service, pillar }, index) => (
                  <li key={service.id} className={tones[pillar.tone]}>
                    <Link
                      href={
                        service.slug
                          ? paths.service(pillar.id, service.slug)
                          : `${paths.serviceCategory(pillar.id)}#${service.id}`
                      }
                    >
                      <span className={styles.rank}>{index + 1}</span>
                      <span className={styles.pickText}>
                        <small>{pillar.title}</small>
                        <b>{service.name}</b>
                        <span>{service.summary}</span>
                      </span>
                      <svg
                        className={styles.pickArrow}
                        aria-hidden="true"
                        width="18"
                        height="18"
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
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className={styles.note}>
          Not sure yet? <a href={anchors.contact}>Book a free consultation</a>{" "}
          and we&rsquo;ll recommend a starting point.
        </p>
      </div>
    </div>
  )
}
