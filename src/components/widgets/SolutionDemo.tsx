"use client"

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react"
import type { SolutionPage } from "@/schemas/solutionPage.schema"
import { cn } from "@/utils/cn"
import styles from "./SolutionWidgets.module.css"

type Scenario = NonNullable<SolutionPage["demo"]>["scenarios"][number]

/** Pause before each kind of message while the demo plays. */
const DELAY = { customer: 750, system: 550, agent: 1150 } as const

/**
 * The solution page's live demo: one tab per example conversation, played
 * back message by message in a chat window, with a "typing" pause before the
 * AI's replies. It starts when it scrolls into view, can be replayed, and
 * shows each conversation at once for visitors who prefer reduced motion.
 */
export function SolutionDemo({
  name,
  scenarios,
  heading,
}: {
  name: string
  scenarios: readonly Scenario[]
  /** The section heading, shown above the tabs. */
  heading?: ReactNode
}) {
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(0)
  const [typing, setTyping] = useState(false)
  const [started, setStarted] = useState(false)
  const [run, setRun] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLOListElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()
  const scenario = scenarios[active] ?? scenarios[0]
  const messages = useMemo(() => scenario?.messages ?? [], [scenario])
  const done = shown >= messages.length

  // Start playing the first time the demo is on screen.
  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setStarted(true)
          observer.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Play the active conversation.
  useEffect(() => {
    if (!started) return
    const timers: number[] = []
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches
    const later = (callback: () => void, ms: number) =>
      timers.push(window.setTimeout(callback, ms))

    if (reduced) {
      later(() => {
        setTyping(false)
        setShown(messages.length)
      }, 0)
    } else {
      let step = 0
      const next = () => {
        const message = messages[step]
        if (!message) {
          setTyping(false)
          return
        }
        setTyping(message.from === "agent")
        later(() => {
          step += 1
          setTyping(false)
          setShown(step)
          later(next, 350)
        }, DELAY[message.from])
      }
      later(() => {
        setShown(0)
        next()
      }, 0)
    }
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [started, active, run, messages])

  // Keep the newest message in view inside the chat window only.
  useEffect(() => {
    const element = body.current
    if (!element) return
    element.scrollTo({ top: element.scrollHeight, behavior: "smooth" })
  }, [shown, typing])

  function select(index: number, moveFocus = false) {
    const next = (index + scenarios.length) % scenarios.length
    setShown(0)
    setActive(next)
    setStarted(true)
    setRun((value) => value + 1)
    if (moveFocus) tabs.current[next]?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, number> = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: scenarios.length - 1,
    }
    const target = moves[event.key]
    if (target === undefined) return
    event.preventDefault()
    select(target, true)
  }

  if (!scenario) return null

  return (
    <div ref={root} className={styles.demo}>
      <div className={styles.demoSide}>
        {heading && <div className={styles.demoHead}>{heading}</div>}
        <div
          className={styles.demoTabs}
          role="tablist"
          aria-label="Example conversations"
          aria-orientation="vertical"
        >
          {scenarios.map((item, index) => {
            const selected = index === active
            return (
              <button
                key={item.label}
                ref={(element) => {
                  tabs.current[index] = element
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${index}`}
                aria-selected={selected}
                aria-controls={`${id}-panel`}
                tabIndex={selected ? 0 : -1}
                className={styles.demoTab}
                onClick={() => select(index)}
                onKeyDown={onKeyDown}
              >
                <span className={styles.demoTabNo} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.demoTabText}>
                  <b>{item.label}</b>
                  {item.channel && <small>{item.channel}</small>}
                </span>
                <span
                  className={styles.demoTabBar}
                  aria-hidden="true"
                  style={{
                    transform: `scaleX(${
                      selected && messages.length > 0
                        ? shown / messages.length
                        : 0
                    })`,
                  }}
                />
              </button>
            )
          })}
        </div>
        <button
          type="button"
          className={cn("btn ghost", styles.replay)}
          onClick={() => select(active)}
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Replay conversation
        </button>
      </div>

      <div
        className={styles.chat}
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
      >
        <div className={styles.chatHead}>
          <span className={styles.chatAvatar} aria-hidden="true">
            AI
          </span>
          <span className={styles.chatWho}>
            <b>{name} assistant</b>
            <small>
              <i aria-hidden="true" /> Online
              {scenario.channel ? ` · ${scenario.channel}` : ""}
            </small>
          </span>
        </div>
        <ol
          ref={body}
          className={styles.chatBody}
          role="log"
          aria-live="polite"
          aria-label={`${scenario.label} conversation`}
        >
          {messages.slice(0, shown).map((message, index) => (
            <li
              key={`${run}-${active}-${index}`}
              className={cn(styles.msg, styles[message.from])}
            >
              {message.from === "system" && (
                <svg
                  aria-hidden="true"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              )}
              <span className={styles.srOnly}>
                {message.from === "customer"
                  ? "Customer: "
                  : message.from === "agent"
                    ? "Assistant: "
                    : "Status: "}
              </span>
              {message.text}
            </li>
          ))}
          {typing && (
            <li className={cn(styles.msg, styles.agent, styles.typing)}>
              <span className={styles.srOnly}>Assistant is typing</span>
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
            </li>
          )}
        </ol>
        <div
          className={styles.outcome}
          data-on={(done && Boolean(scenario.outcome)) || undefined}
          aria-hidden={!done || !scenario.outcome}
        >
          <span className={styles.outcomeIcon} aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <span>
            <small>Outcome</small>
            <b>{scenario.outcome}</b>
          </span>
        </div>
      </div>
    </div>
  )
}
