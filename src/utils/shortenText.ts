/**
 * Text (a review quote, an article excerpt) cut to about `limit` characters
 * at a word boundary, with an ellipsis, or null when it is short enough to
 * show whole. Text only a little over the limit is shown whole: hiding a few
 * words behind "Learn more" or "See more" helps no one.
 */
export function shortenText(value: string, limit: number): string | null {
  const text = value.trim()
  if (text.length <= limit * 1.15) return null
  const cut = text.slice(0, limit + 1)
  const space = cut.lastIndexOf(" ")
  const end = space > limit * 0.6 ? space : limit
  return `${cut.slice(0, end).replace(/[\s,.;:!?…–—-]+$/, "")}…`
}
