"use client"

import Link from "next/link"
import { anchors } from "@/config/routes"
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"
import {
  getReply,
  openChatEvent,
  suggestedQuestions,
  type Reply,
} from "@/services/chatService"
import styles from "./ChatWidget.module.css"

type Turn = { question: string; reply?: Reply }

function ChatIcon({ close = false }: { close?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {close ? (
        <path d="m6 6 12 12M18 6 6 18" />
      ) : (
        <path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.8-.8L4 20.5l1.2-4.1A8.5 8.5 0 1 1 20.5 11.5ZM8 11.5h.01m4 0h.01m4 0h.01" />
      )}
    </svg>
  )
}

function Spark() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2.5c.5 4.6 2.9 7 7.5 7.5v.1c-4.6.5-7 2.9-7.5 7.5h-.1c-.5-4.6-2.9-7-7.5-7.5V10c4.6-.5 7-2.9 7.5-7.5Z" />
    </svg>
  )
}

function BotRow({ children }: { children: ReactNode }) {
  return (
    <div className={styles.botRow}>
      <span className={styles.botMark}>
        <Spark />
      </span>
      {children}
    </div>
  )
}

export function AiChatbotWidget() {
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<Turn[]>([])
  const [draft, setDraft] = useState("")
  const transcript = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const typing = Boolean(turns.length && !turns[turns.length - 1].reply)

  useEffect(() => {
    function receiveOpen() {
      opener.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null
      setOpen(true)
    }

    window.addEventListener(openChatEvent, receiveOpen)
    return () => {
      window.removeEventListener(openChatEvent, receiveOpen)
      if (timer.current !== null) clearTimeout(timer.current)
    }
  }, [])

  useEffect(() => {
    if (open) closeButton.current?.focus({ preventScroll: true })
  }, [open])

  useEffect(() => {
    const log = transcript.current
    if (!open || !log) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    log.scrollTo({ top: log.scrollHeight, behavior: calm ? "auto" : "smooth" })
  }, [open, turns])

  function close(restoreFocus = true) {
    setOpen(false)
    if (restoreFocus) opener.current?.focus({ preventScroll: true })
  }

  function ask(value: string) {
    const question = value.trim()
    if (!question || timer.current !== null) return
    setDraft("")
    setTurns((previous) => [...previous, { question }])

    timer.current = setTimeout(() => {
      timer.current = null
      setTurns((previous) => [
        ...previous.slice(0, -1),
        { question, reply: getReply(question) },
      ])
    }, 720)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    ask(draft)
    event.currentTarget.querySelector("input")?.focus({ preventScroll: true })
  }

  return (
    <div className={styles.widget}>
      {open && (
        <section
          className={styles.panel}
          id="exprovia-chat"
          role="dialog"
          aria-labelledby="exprovia-chat-title"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation()
              close()
            }
          }}
        >
          <header className={styles.header}>
            <span className={styles.avatar}>
              <ChatIcon />
            </span>
            <div>
              <strong id="exprovia-chat-title">Exprovia Assistant</strong>
              <p className={styles.status}>
                <span className={styles.dot} /> Online · Instant replies
              </p>
            </div>
            <button
              ref={closeButton}
              type="button"
              onClick={() => close()}
              className={styles.close}
              aria-label="Close chat"
            >
              <ChatIcon close />
            </button>
          </header>

          <div className={styles.transcript} ref={transcript} tabIndex={-1}>
            <p className={styles.dayLabel}>Today</p>
            <BotRow>
              <p className={styles.answer}>
                Hi, welcome to Exprovia. Ask me about our services, automating
                work, or planning your project.
              </p>
            </BotRow>
            {/* Until the live assistant ships, replies are pre-written. */}
            <BotRow>
              <p className={styles.answer}>
                Our AI assistant is under construction and will be live very
                soon. Until then, you&rsquo;ll get quick pre-written answers.
              </p>
            </BotRow>
            {turns.length === 0 && (
              <div
                className={styles.suggestions}
                role="group"
                aria-label="Suggested questions"
              >
                {suggestedQuestions.map((question) => (
                  <button
                    type="button"
                    key={question}
                    onClick={() => {
                      transcript.current?.focus({ preventScroll: true })
                      ask(question)
                    }}
                  >
                    {question} <span aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>
            )}
            <div
              className={styles.log}
              role="log"
              aria-label="Conversation"
              aria-relevant="additions text"
            >
              {turns.map(({ question, reply }, index) => (
                <div className={styles.turn} key={index}>
                  <p className={styles.question}>{question}</p>
                  {reply && (
                    <BotRow>
                      <div className={styles.answer}>
                        <p>{reply.text}</p>
                        {reply.link && (
                          <Link
                            href={reply.link.href}
                            onClick={() => close(false)}
                          >
                            {reply.link.label} <span aria-hidden="true">↗</span>
                          </Link>
                        )}
                      </div>
                    </BotRow>
                  )}
                </div>
              ))}
              {typing && (
                <BotRow>
                  <div
                    className={styles.typing}
                    role="status"
                    aria-label="Exprovia Assistant is typing"
                  >
                    <i />
                    <i />
                    <i />
                  </div>
                </BotRow>
              )}
            </div>
          </div>

          <form className={styles.form} onSubmit={submit}>
            <label className={styles.srOnly} htmlFor="exprovia-chat-message">
              Your message
            </label>
            <div className={styles.field}>
              <input
                id="exprovia-chat-message"
                value={draft}
                maxLength={280}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask about your project…"
                autoComplete="off"
              />
              <button
                type="submit"
                aria-label="Send message"
                disabled={!draft.trim() || typing}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 19V5m-6 6 6-6 6 6" />
                </svg>
              </button>
            </div>
            <p className={styles.note}>
              Automated assistant · For detailed help,{" "}
              <Link href={anchors.contact} onClick={() => close(false)}>
                book a consultation
              </Link>
            </p>
          </form>
        </section>
      )}
      <button
        className={styles.launcher}
        type="button"
        aria-label={open ? "Close Exprovia chat" : "Open Exprovia chat"}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? "exprovia-chat" : undefined}
        onClick={(event) => {
          if (open) {
            close()
          } else {
            opener.current = event.currentTarget
            setOpen(true)
          }
        }}
      >
        <span className={styles.launcherIcon}>
          <ChatIcon close={open} />
        </span>
      </button>
    </div>
  )
}
