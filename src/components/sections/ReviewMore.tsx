"use client"

import { useEffect, useId, useRef, type ReactNode } from "react"
import styles from "./ReviewMore.module.css"

/**
 * "Learn more" on a shortened review card: opens the full review in a modal
 * dialog. The native <dialog> keeps focus inside, closes on Escape and gives
 * focus back to the button; a click on the backdrop closes it too. The page
 * behind does not scroll while it is open.
 */
export function ReviewMore({
  name,
  children,
}: {
  /** The reviewer, for the dialog's and the button's accessible names. */
  name: string
  /** The full review, as the dialog shows it. */
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const unlock = useRef<(() => void) | null>(null)
  const titleId = useId()

  // Hold the page still (without a jump where the scrollbar was) while the
  // dialog is open. SmoothScroll leaves the page alone while it is hidden.
  function lockPage() {
    const root = document.documentElement
    const { overflow, paddingRight } = root.style
    const scrollbar = window.innerWidth - root.clientWidth
    root.style.overflow = "hidden"
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`
    unlock.current = () => {
      root.style.overflow = overflow
      root.style.paddingRight = paddingRight
      unlock.current = null
    }
  }

  function open() {
    const element = dialog.current
    if (!element || element.open) return
    lockPage()
    element.showModal()
  }

  // Leaving the page with the dialog open must not leave it locked.
  useEffect(() => () => unlock.current?.(), [])

  return (
    <>
      <button
        type="button"
        className={styles.more}
        aria-haspopup="dialog"
        aria-label={`Learn more: the full review from ${name}`}
        onClick={open}
      >
        Learn more
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={titleId}
        onClose={() => unlock.current?.()}
        onClick={(event) => {
          // The dialog itself is only hit outside its panel: the backdrop.
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className={styles.panel}>
          <div className={styles.head}>
            <span id={titleId} className={styles.title}>
              Review from {name}
            </span>
            <button
              type="button"
              className={styles.close}
              aria-label="Close the review"
              onClick={() => dialog.current?.close()}
              autoFocus
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
          <div className={styles.body}>{children}</div>
        </div>
      </dialog>
    </>
  )
}
