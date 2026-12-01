"use client"

import { useState } from "react"
import styles from "@/components/sections/CaseStudyPage.module.css"

const scenarios = [
  {
    name: "Track an order",
    title: "Verified lookup",
    source: "WooCommerce",
    question: "Has my order shipped yet?",
    answer:
      "Your verified sample order V-1042 has shipped. The carrier expects delivery on Thursday.",
    steps: [
      "Verify the shopper",
      "Check order ownership",
      "Read permitted tracking fields",
    ],
  },
  {
    name: "Ask about returns",
    title: "Grounded policy answer",
    source: "Approved returns policy",
    question: "How long do I have to request a return?",
    answer:
      "In this sample policy, returns can be requested within 30 days of delivery.",
    steps: [
      "Classify the question",
      "Retrieve the approved policy",
      "Validate the answer against its source",
    ],
  },
  {
    name: "Talk to support",
    title: "Human handoff",
    source: "Freshdesk",
    question: "My package arrived damaged. Can someone help?",
    answer:
      "I’ve prepared a sample ticket for the support team. Your demo reference is VC-312.",
    steps: [
      "Detect an exception",
      "Summarize the conversation",
      "Route the ticket for review",
    ],
  },
] as const

export function SupportDemo() {
  const [selected, setSelected] = useState(0)
  return (
    <div className={styles.demo}>
      <div className={styles.demoHeader}>
        <strong>Velora support preview</strong>
        <span>Sample data</span>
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
                <strong>Velora assistant</strong>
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
