import Link from "next/link"
import type { ReactNode } from "react"

/**
 * Running text from the dashboard: plain text with a few Markdown marks, the
 * same rules as the backend and the dashboard (INLINE_RE there):
 *
 * - `***words***` bold italic, `**words**` bold, `*words*` italic
 * - `~~words~~` struck through, `` `words` `` inline code
 * - `[text](link)`: links may be /path, #anchor or https://…; anything else
 *   is shown as plain text.
 *
 * A mark stays on one line, holds no other mark (except bold italic) and has
 * no space just inside it, so `2 * 3 * 4` stays plain text. No HTML is ever
 * rendered, so the text is always safe.
 */
const INLINE_RE =
  /\*\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*\*|\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*|\*(?!\s)([^*\n]+?)(?<!\s)\*|~~(?!\s)([^~\n]+?)(?<!\s)~~|`([^`\n]+)`|\[([^\]\n]+)\]\(([^)\n]+)\)/g
// groups: 1 bold+italic, 2 bold, 3 italic, 4 struck, 5 code, 6 link text, 7 link address
const SAFE_HREF = /^(\/(?!\/)|#|https:\/\/)\S*$/

function inlinePart(match: RegExpMatchArray, key: number): ReactNode {
  const [, boldItalic, bold, italic, struck, code, label, address] = match
  if (boldItalic !== undefined)
    return (
      <strong key={key}>
        <em>{boldItalic}</em>
      </strong>
    )
  if (bold !== undefined) return <strong key={key}>{bold}</strong>
  if (italic !== undefined) return <em key={key}>{italic}</em>
  if (struck !== undefined) return <del key={key}>{struck}</del>
  if (code !== undefined) return <code key={key}>{code}</code>
  const href = address?.trim()
  if (!href || !SAFE_HREF.test(href)) return label
  return href.startsWith("https://") ? (
    <a key={key} href={href} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  ) : (
    <Link key={key} href={href}>
      {label}
    </Link>
  )
}

export function InlineText({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(INLINE_RE)) {
    const index = match.index
    if (index > last) parts.push(text.slice(last, index))
    parts.push(inlinePart(match, index))
    last = index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

/** The same text without its marks, e.g. for metadata and structured data. */
export const plainText = (text: string) =>
  text.replace(
    INLINE_RE,
    (whole, ...groups: (string | undefined)[]) =>
      groups.slice(0, 6).find((group) => group !== undefined) ?? whole,
  )
