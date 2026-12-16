"use client"

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import { LuCheck, LuChevronDown } from "react-icons/lu"
import { cn } from "@/utils/cn"
import styles from "./Dropdown.module.css"

export type DropdownOption = { value: string; label: string }

/**
 * A select drawn in the site's style: a button that opens a list of options
 * (the ARIA select-only combobox). The arrow keys, Home and End move through
 * the options, Enter or Space picks one, Escape closes the list, and typing
 * a letter jumps to the next option starting with it.
 *
 * `name` adds a hidden input, so a form sends the value like a <select>.
 * `children` is the button's content before the chevron; it gets the chosen
 * option's label.
 */
export function Dropdown({
  label,
  name,
  value,
  onChange,
  options,
  className,
  buttonClassName,
  children,
}: {
  /** The accessible name, e.g. "Team". */
  label: string
  name?: string
  value: string
  onChange: (value: string) => void
  options: readonly DropdownOption[]
  /** On the wrapper, which the list is placed against. */
  className?: string
  buttonClassName?: string
  children: (selected: DropdownOption | undefined) => ReactNode
}) {
  const id = useId()
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const wrapper = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const chosen = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )
  const selected = options.find((option) => option.value === value)

  // A click anywhere else closes the list.
  useEffect(() => {
    if (!open) return
    const close = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", close)
    return () => document.removeEventListener("pointerdown", close)
  }, [open])

  // Keep the active option in view in a long list.
  useEffect(() => {
    if (!open) return
    list.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" })
  }, [open, active])

  function show(index = chosen) {
    setActive(index)
    setOpen(true)
  }

  function pick(index: number) {
    const option = options[index]
    if (option && option.value !== value) onChange(option.value)
    setOpen(false)
    button.current?.focus()
  }

  function keys(event: KeyboardEvent<HTMLButtonElement>) {
    const last = options.length - 1
    const move = (index: number) => {
      event.preventDefault()
      if (open) setActive(Math.min(last, Math.max(0, index)))
      else show(Math.min(last, Math.max(0, index)))
    }
    switch (event.key) {
      case "ArrowDown":
        return move(open ? active + 1 : chosen)
      case "ArrowUp":
        return move(open ? active - 1 : chosen)
      case "Home":
        return move(0)
      case "End":
        return move(last)
      case "Enter":
      case " ":
        event.preventDefault()
        if (open) pick(active)
        else show()
        return
      case "Escape":
        if (open) {
          event.preventDefault()
          setOpen(false)
        }
        return
      case "Tab":
        if (open) setOpen(false)
        return
    }
    // Typing a letter goes to the next option that starts with it.
    if (event.key.length === 1 && /\S/.test(event.key)) {
      const letter = event.key.toLowerCase()
      const from = open ? active : chosen
      for (let step = 1; step <= options.length; step++) {
        const index = (from + step) % options.length
        if (options[index].label.toLowerCase().startsWith(letter)) {
          event.preventDefault()
          if (open) setActive(index)
          else pick(index)
          return
        }
      }
    }
  }

  return (
    <div ref={wrapper} className={cn(styles.dropdown, className)}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        ref={button}
        type="button"
        role="combobox"
        className={cn(styles.button, buttonClassName)}
        aria-label={`${label}: ${selected?.label ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        data-open={open ? "" : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={keys}
      >
        {children(selected)}
        <LuChevronDown
          className={styles.chevron}
          size={18}
          aria-hidden="true"
        />
      </button>
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        className={styles.list}
        hidden={!open}
        tabIndex={-1}
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            id={`${id}-${index}`}
            role="option"
            aria-selected={option.value === value}
            data-index={index}
            data-active={index === active ? "" : undefined}
            className={styles.option}
            // Keep the focus on the button while choosing.
            onPointerDown={(event) => event.preventDefault()}
            onPointerEnter={() => setActive(index)}
            onClick={() => pick(index)}
          >
            {option.label}
            <LuCheck className={styles.check} size={16} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </div>
  )
}
