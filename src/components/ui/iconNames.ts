/**
 * Icon names. The API sends the export names of react-icons' Lucide set,
 * such as "LuShoppingCart". The backend and the dashboard use the same
 * react-icons version (5.7.0), so they accept the same names this site can
 * draw: upgrade it in all three together.
 *
 * The 22 names used before Lucide (`chat`, `cart` …) still work. They come
 * from content saved before the backend migration and from the site's own
 * code, and map to the icons the migration gives them.
 *
 * This module loads every Lucide icon, because names come from data. Import
 * it only from server code: schemas, mappers and Server Components. A Client
 * Component gets its icons drawn on the server and passed in as props.
 */
import * as lucide from "react-icons/lu"
import type { IconType } from "react-icons"

/** A react-icons/lu export name, e.g. "LuShoppingCart", or a legacy name. */
export type IconName = string

/** Drawn for a missing or unknown name. */
export const defaultIconName = "LuSparkles"

/** The names used before Lucide, and the icon each became. */
export const legacyIconNames: Readonly<Record<string, string>> = {
  chat: "LuMessageCircle",
  shield: "LuShield",
  target: "LuTarget",
  chart: "LuChartLine",
  connect: "LuPlug",
  spark: "LuSparkles",
  calendar: "LuCalendar",
  form: "LuClipboardList",
  cart: "LuShoppingCart",
  lock: "LuLock",
  book: "LuBookOpen",
  eye: "LuEye",
  users: "LuUsers",
  refresh: "LuRefreshCw",
  globe: "LuGlobe",
  mail: "LuMail",
  handoff: "LuHandshake",
  search: "LuSearch",
  pen: "LuPenLine",
  code: "LuCode",
  launch: "LuRocket",
  database: "LuDatabase",
}

const icons = lucide as unknown as Readonly<
  Record<string, IconType | undefined>
>

/**
 * The react-icons/lu export name `name` stands for, or undefined when it is
 * missing or names no icon in the installed version.
 */
export function lucideIconName(
  name: string | null | undefined,
): string | undefined {
  const key = name?.trim()
  if (!key) return undefined
  const lucideName = Object.hasOwn(legacyIconNames, key)
    ? legacyIconNames[key]
    : key
  return lucideName.startsWith("Lu") && typeof icons[lucideName] === "function"
    ? lucideName
    : undefined
}

/** Whether the site can draw `name` (a Lucide or a legacy name). */
export const isIconName = (name: string): boolean =>
  lucideIconName(name) !== undefined

/** The icon for `name`; the default icon when it is missing or unknown. */
export const iconFor = (name: string | null | undefined): IconType =>
  icons[lucideIconName(name) ?? defaultIconName] ?? lucide.LuSparkles
