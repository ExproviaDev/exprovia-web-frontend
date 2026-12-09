import Link from "next/link"
import type { ReactNode } from "react"

/**
 * Running text from the dashboard: plain text with only **bold** and
 * [text](link). Links may be /path, #anchor or https://…; anything else is
 * shown as plain text. No HTML is ever rendered, so the text is always safe.
 */
const TOKEN = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g
const SAFE_HREF = /^(\/(?!\/)|#|https:\/\/)/

export function InlineText({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(TOKEN)) {
    const [whole, bold, label, href] = match
    const index = match.index
    if (index > last) parts.push(text.slice(last, index))
    if (bold !== undefined) parts.push(<strong key={index}>{bold}</strong>)
    else if (label !== undefined && href && SAFE_HREF.test(href))
      parts.push(
        href.startsWith("https://") ? (
          <a key={index} href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>
        ) : (
          <Link key={index} href={href}>
            {label}
          </Link>
        ),
      )
    else parts.push(label ?? whole)
    last = index + whole.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

/** The same text without its markup, e.g. for metadata and structured data. */
export const plainText = (text: string) =>
  text
    .replace(/\[([^\]\n]*)\]\([^)\n]*\)/g, "$1")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
