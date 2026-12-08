"use client"

import { useState } from "react"
import styles from "../CaseStudyPage.module.css"
import type { BlockOf } from "./types"

/** Switches between sample conversations and the steps behind each answer. */
export function ChatDemo({
  title,
  badge,
  assistantName,
  scenarios,
}: BlockOf<"chatDemo">) {
  const [selected, setSelected] = useState(0)
  return (
    <div className={styles.demo}>
      <div className={styles.demoHeader}>
        <strong>{title}</strong>
        <span>{badge}</span>
      </div>
      <div
        className={styles.scenarios}
        role="group"
        aria-label="Preview a support workflow"
      >
        {scenarios.map(({ name }, index) => (
          <button
            type="button"
            key={name}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className={styles.demoPanels} aria-live="polite">
        {scenarios.map((scenario, index) => (
          <div
            key={scenario.name}
            className={styles.demoBody}
            data-active={selected === index ? "" : undefined}
            aria-hidden={selected !== index}
            inert={selected !== index}
          >
            <div className={styles.conversation}>
              <p className={styles.question}>{scenario.question}</p>
              <div className={styles.answer}>
                <strong>{assistantName}</strong>
                <p>{scenario.answer}</p>
                <small>Sample source · {scenario.source}</small>
              </div>
            </div>
            <div className={styles.trace}>
              <strong>{scenario.title}</strong>
              <ol>
                {scenario.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
