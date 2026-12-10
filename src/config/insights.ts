/**
 * Insight topics come from the API (GET /insight-categories). These helpers
 * only cover a topic id the API does not label (for example while the
 * categories request fails): "ai-search" → "Ai search".
 */
export function topicLabel(id: string): string {
  const words = id.replace(/-/g, " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}
