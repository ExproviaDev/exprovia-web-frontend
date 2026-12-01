"use client"

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { ServiceIcon, type ServiceIconName } from "@/components/ui/ServiceIcon"
import { cn } from "@/utils/cn"
import styles from "./ProcessExplorer.module.css"

export type ProcessStep = {
  title: string
  icon: ServiceIconName
  timing: string
  summary: string
  description: string
  deliverables: readonly string[]
  /** What the client contributes at this step. */
  yourPart: string
}

/** Delivery process as tabs: a connected track and a detail panel. */
export function ProcessExplorer({
  steps,
}: {
  steps: readonly [ProcessStep, ...ProcessStep[]]
}) {
  const [index, setIndex] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const step = steps[index] ?? steps[0]
  const last = steps.length - 1

  const select = (next: number, focus = false) => {
    const clamped = (next + steps.length) % steps.length
    setIndex(clamped)
    if (focus) tabs.current[clamped]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: last,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    select(moves[event.key], true)
  }

  return (
    <div className={styles.explorer}>
      <div
        className={styles.track}
        role="tablist"
        aria-label="Delivery steps"
        style={{ "--progress": index / Math.max(1, last) } as CSSProperties}
        onKeyDown={onKeyDown}
      >
        {steps.map(({ title, icon, timing }, position) => (
          <button
            key={title}
            ref={(node) => {
              tabs.current[position] = node
            }}
            type="button"
            role="tab"
            // Titles are hidden on narrow screens, so name the tab explicitly.
            aria-label={`Step ${position + 1}: ${title}, ${timing}`}
            id={`process-tab-${position}`}
            aria-selected={position === index}
            aria-controls="process-panel"
            tabIndex={position === index ? 0 : -1}
            className={cn(styles.tab, position < index && styles.done)}
            onClick={() => select(position)}
          >
            <span className={styles.dot}>
              <ServiceIcon name={icon} size={18} />
            </span>
            <span className={styles.tabText}>
              <small>{String(position + 1).padStart(2, "0")}</small>
              <b>{title}</b>
              <span>{timing}</span>
            </span>
          </button>
        ))}
      </div>

      <div
        id="process-panel"
        role="tabpanel"
        aria-labelledby={`process-tab-${index}`}
        className={styles.panel}
      >
        <div className={styles.main}>
          <span className={styles.stepCount}>
            Step {index + 1} of {steps.length}
            <i />
            {step.timing}
          </span>
          <h3>{step.title}</h3>
          <p className={styles.summary}>{step.summary}</p>
          <p className={styles.description}>{step.description}</p>
          <div className={styles.nav}>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => select(index - 1)}
              disabled={index === 0}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn pri sm"
              onClick={() => select(index + 1)}
              disabled={index === last}
            >
              Next: {steps[Math.min(index + 1, last)].title}
            </button>
          </div>
        </div>
        <div className={styles.side}>
          <div className={styles.box}>
            <small>What you get</small>
            <ul>
              {step.deliverables.map((item) => (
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
          </div>
          <div className={cn(styles.box, styles.yours)}>
            <small>Your part</small>
            <p>{step.yourPart}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
