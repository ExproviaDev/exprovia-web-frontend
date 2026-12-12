"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
// Named imports, so the bundle gets these three icons only. ServiceIcon
// draws any icon by name, but only on the server.
import { LuBookOpen, LuPlug, LuSparkles } from "react-icons/lu"
import type { ChatScenario } from "@/types/api.types"
import styles from "./ChatbotPreview.module.css"

/** Pause before a visitor message appears. */
const USER_DELAY = 750
/** How long the typing indicator shows before a bot reply. */
const TYPING_DELAY = 1150
/** Pause on a finished conversation before autoplay moves on. */
const NEXT_SCENARIO_DELAY = 4500

const motionQuery = "(prefers-reduced-motion: reduce)"

function subscribeToMotion(onChange: () => void) {
  const query = matchMedia(motionQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotion,
    () => matchMedia(motionQuery).matches,
    () => false,
  )
}

function Check({ size = 12 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12l5 5L20 7" />
    </svg>
  )
}

/** The site's line weight for icons (Lucide's own is 2), as in ServiceIcon. */
const iconStroke = 1.7

function BotAvatar({ large = false }: { large?: boolean }) {
  return (
    <span
      className={large ? styles.avatar : styles.botAvatar}
      aria-hidden="true"
    >
      <LuSparkles
        aria-hidden="true"
        size={large ? 20 : 14}
        strokeWidth={iconStroke}
      />
      {large && <i className={styles.online} />}
    </span>
  )
}

export function ChatbotPreview({
  scenarios,
}: {
  scenarios: readonly [ChatScenario, ...ChatScenario[]]
}) {
  const reduced = useReducedMotion()
  const [activeId, setActiveId] = useState(scenarios[0].id)
  // The first question is server-rendered; the rest of the chat plays in.
  const [shown, setShown] = useState(1)
  const [interacted, setInteracted] = useState(false)
  const [visible, setVisible] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const logRef = useRef<HTMLDivElement>(null)

  const active = scenarios.find(({ id }) => id === activeId) ?? scenarios[0]
  const { messages } = active
  const count = reduced ? messages.length : Math.min(shown, messages.length)
  const done = count >= messages.length
  const typing = !done && messages[count]?.from === "bot"

  // Reveal the next message.
  useEffect(() => {
    if (reduced || shown >= messages.length) return
    const delay = messages[shown].from === "bot" ? TYPING_DELAY : USER_DELAY
    const timer = setTimeout(() => setShown((value) => value + 1), delay)
    return () => clearTimeout(timer)
  }, [reduced, shown, messages])

  // Only autoplay while the preview is on screen.
  useEffect(() => {
    const root = rootRef.current
    if (!root || !("IntersectionObserver" in window)) return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  // Move to the next scenario until the visitor picks one.
  useEffect(() => {
    if (reduced || interacted || !visible || !done) return
    const timer = setTimeout(() => {
      const index = scenarios.findIndex(({ id }) => id === activeId)
      setActiveId(scenarios[(index + 1) % scenarios.length].id)
      setShown(0)
    }, NEXT_SCENARIO_DELAY)
    return () => clearTimeout(timer)
  }, [reduced, interacted, visible, done, scenarios, activeId])

  // Keep the newest message in view inside the chat window only.
  useEffect(() => {
    const log = logRef.current
    if (log)
      log.scrollTo({
        top: log.scrollHeight,
        behavior: reduced ? "auto" : "smooth",
      })
  }, [count, typing, activeId, reduced])

  function choose(id: string) {
    setInteracted(true)
    setActiveId(id)
    setShown(0)
  }

  return (
    <div className={styles.shell} ref={rootRef}>
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.window}>
        <div className={styles.head}>
          <BotAvatar large />
          <div className={styles.identity}>
            <strong>Exprovia Assistant</strong>
            <span>{typing ? "Typing…" : "Online · replies instantly"}</span>
          </div>
          <span className={styles.live}>
            <i aria-hidden="true" />
            Live demo
          </span>
        </div>

        <div
          ref={logRef}
          className={styles.log}
          role="log"
          aria-label="Sample conversation"
          aria-live={interacted ? "polite" : "off"}
        >
          <p className={styles.day}>
            <span>{active.label}</span>
          </p>
          {messages.slice(0, count).map((message, index) => {
            const key = `${active.id}-${index}`
            if (message.from === "user")
              return (
                <div key={key} className={`${styles.row} ${styles.userRow}`}>
                  <p className={styles.user}>
                    <span className="sr-only">Customer: </span>
                    {message.text}
                  </p>
                </div>
              )
            const reply = messages[index + 1]
            const picked =
              reply?.from === "user" && index + 1 < count ? reply.text : ""
            return (
              <div key={key} className={`${styles.row} ${styles.botRow}`}>
                <BotAvatar />
                <div className={styles.stack}>
                  <p className={styles.bot}>
                    <span className="sr-only">Assistant: </span>
                    {message.text}
                  </p>
                  {message.card && (
                    <div className={styles.card}>
                      <span className={styles.cardIcon}>
                        <Check size={14} />
                      </span>
                      <div>
                        <small>{message.card.label}</small>
                        <b>{message.card.title}</b>
                        <span>{message.card.meta}</span>
                      </div>
                    </div>
                  )}
                  {message.chips && (
                    <ul className={styles.chips} aria-label="Quick replies">
                      {message.chips.map((chip) => (
                        <li
                          key={chip}
                          data-picked={
                            picked.startsWith(chip) ? "true" : undefined
                          }
                        >
                          {chip}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )
          })}
          {typing && (
            <div
              className={`${styles.row} ${styles.botRow}`}
              aria-hidden="true"
            >
              <BotAvatar />
              <span className={styles.typing}>
                <i />
                <i />
                <i />
              </span>
            </div>
          )}
          {done && (
            <p className={styles.outcome}>
              <Check />
              {active.outcome}
            </p>
          )}
        </div>

        <div className={styles.foot}>
          <p className={styles.tryLabel}>Try a conversation</p>
          <div
            role="group"
            aria-label="Choose a chatbot scenario"
            className={styles.scenarios}
          >
            {scenarios.map(({ id, label }) => (
              <button
                type="button"
                key={id}
                aria-pressed={id === activeId}
                onClick={() => choose(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={styles.composer} aria-hidden="true">
            <span>Ask about orders, bookings or pricing…</span>
            <span className={styles.send}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <div className={`${styles.float} ${styles.floatTop}`} aria-hidden="true">
        <LuBookOpen aria-hidden="true" size={16} strokeWidth={iconStroke} />
        Grounded in your knowledge base
      </div>
      <div
        className={`${styles.float} ${styles.floatBottom}`}
        aria-hidden="true"
      >
        <LuPlug aria-hidden="true" size={16} strokeWidth={iconStroke} />
        CRM · Helpdesk · Calendar
      </div>
    </div>
  )
}
