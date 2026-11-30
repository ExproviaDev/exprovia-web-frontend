"use client"

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react"

type Menu = "Services" | "Solutions"
const HeaderContext = createContext<{
  active: Menu | null
  mobile: boolean
  setActive: Dispatch<SetStateAction<Menu | null>>
  toggleMobile: () => void
} | null>(null)
const MenuContext = createContext<Menu>("Services")

function useHeader() {
  const state = useContext(HeaderContext)
  if (!state) throw new Error("Header controls require HeaderState")
  return state
}

export function HeaderState({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<Menu | null>(null)
  const [mobile, setMobile] = useState(false)
  // Moving straight from one open menu to another crossfades the panels
  // instead of replaying the open animation.
  const [previous, setPrevious] = useState<Menu | null>(null)
  const [switching, setSwitching] = useState(false)
  if (previous !== active) {
    setPrevious(active)
    setSwitching(previous !== null && active !== null)
  }
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 901px)")
    function closeMenus() {
      setActive(null)
      setMobile(false)
    }
    function closeOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) closeMenus()
    }
    document.addEventListener("pointerdown", closeOutside)
    desktop.addEventListener("change", closeMenus)
    return () => {
      document.removeEventListener("pointerdown", closeOutside)
      desktop.removeEventListener("change", closeMenus)
    }
  }, [])

  return (
    <HeaderContext.Provider
      value={{
        active,
        mobile,
        setActive,
        toggleMobile: () => {
          setMobile(!mobile)
          setActive(null)
        },
      }}
    >
      <header
        ref={root}
        className="hdr"
        data-switch={switching || undefined}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return
          if (active) {
            event.preventDefault()
            root.current
              ?.querySelector<HTMLButtonElement>(
                `#menu-${active.toLowerCase()}`,
              )
              ?.focus()
            setActive(null)
          } else if (mobile) {
            setMobile(false)
            root.current?.querySelector<HTMLButtonElement>(".menu-t")?.focus()
          }
        }}
        onClick={(event) => {
          if ((event.target as Element).closest("a")) {
            setActive(null)
            setMobile(false)
          }
        }}
      >
        {children}
      </header>
    </HeaderContext.Provider>
  )
}

export function Nav({ children }: { children: ReactNode }) {
  const { mobile, active } = useHeader()
  const nav = useRef<HTMLElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const [hovered, setHovered] = useState<HTMLElement | null>(null)

  // A single highlight that slides between the top-level items.
  useEffect(() => {
    const root = nav.current
    const marker = pill.current
    if (!root || !marker) return
    const header = root.closest("header")
    function place() {
      if (!root || !marker || !header) return
      const open = active
        ? root.querySelector<HTMLElement>(`#menu-${active.toLowerCase()}`)
            ?.parentElement
        : null
      const target = hovered ?? open ?? null
      root
        .querySelectorAll<HTMLElement>(":scope > ul > li")
        .forEach((item) => item.toggleAttribute("data-on", item === target))
      if (!target) {
        marker.style.opacity = "0"
        return
      }
      const control = target.firstElementChild!.getBoundingClientRect()
      const frame = header.getBoundingClientRect()
      const appearing = marker.style.opacity !== "1"
      if (appearing) marker.style.transition = "opacity 0.2s ease"
      marker.style.transform = `translate(${control.left - frame.left}px, ${control.top - frame.top}px)`
      marker.style.width = `${control.width}px`
      marker.style.height = `${control.height}px`
      marker.style.opacity = "1"
      if (appearing)
        requestAnimationFrame(() => marker.style.removeProperty("transition"))
    }
    place()
    window.addEventListener("resize", place)
    return () => window.removeEventListener("resize", place)
  }, [active, hovered])

  return (
    <nav
      ref={nav}
      className={mobile ? "nav open" : "nav"}
      id="nav"
      aria-label="Main"
      onPointerOver={(event) => {
        if (event.pointerType !== "mouse") return
        const target = event.target as Element
        const item = target.closest<HTMLElement>("#nav > ul > li")
        setHovered(item && !target.closest(".drop") ? item : null)
      }}
      onPointerLeave={() => setHovered(null)}
    >
      <span ref={pill} className="nav-pill" aria-hidden="true" />
      {children}
    </nav>
  )
}

export function Dropdown({
  name,
  children,
}: {
  name: Menu
  children: ReactNode
}) {
  const { active, mobile, setActive } = useHeader()
  const hovered = useRef(false)
  const openedByClick = useRef(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  )
  useEffect(() => () => clearTimeout(closeTimer.current), [])
  return (
    <MenuContext.Provider value={name}>
      <li
        className={active === name ? "dd open" : "dd"}
        onPointerEnter={(event) => {
          if (
            event.pointerType !== "mouse" ||
            !window.matchMedia("(min-width: 901px)").matches
          )
            return
          clearTimeout(closeTimer.current)
          hovered.current = true
          if (active !== name) openedByClick.current = false
          setActive(name)
        }}
        onPointerLeave={(event) => {
          if (
            event.pointerType !== "mouse" ||
            !window.matchMedia("(min-width: 901px)").matches
          )
            return
          hovered.current = false
          const dropdown = event.currentTarget
          clearTimeout(closeTimer.current)
          closeTimer.current = setTimeout(() => {
            if (
              !openedByClick.current &&
              !dropdown.contains(document.activeElement)
            )
              setActive((current) => (current === name ? null : current))
          }, 180)
        }}
        onBlur={(event) => {
          if (
            active === name &&
            (mobile || !hovered.current) &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            setActive(null)
        }}
        onClick={(event) => {
          if (
            (event.target as Element).closest("button")?.id ===
            `menu-${name.toLowerCase()}`
          ) {
            clearTimeout(closeTimer.current)
            const open =
              active !== name ||
              (!mobile &&
                event.detail > 0 &&
                hovered.current &&
                !openedByClick.current)
            openedByClick.current = open
            setActive(open ? name : null)
          }
        }}
      >
        {children}
      </li>
    </MenuContext.Provider>
  )
}

export function MenuTrigger({ name }: { name: Menu }) {
  const { active } = useHeader()
  return (
    <button
      id={`menu-${name.toLowerCase()}`}
      type="button"
      aria-expanded={active === name}
      aria-controls={`panel-${name.toLowerCase()}`}
    >
      {name}
    </button>
  )
}

export function MenuPanel({ children }: { children: ReactNode }) {
  const name = useContext(MenuContext)
  const { active } = useHeader()
  return (
    <div
      className="drop"
      id={`panel-${name.toLowerCase()}`}
      inert={active !== name}
    >
      {children}
    </div>
  )
}

export function MobileToggle() {
  const { mobile, toggleMobile } = useHeader()
  return (
    <button
      className="menu-t"
      type="button"
      aria-expanded={mobile}
      aria-controls="nav"
      onClick={toggleMobile}
    >
      {mobile ? "Close" : "Menu"}
    </button>
  )
}
