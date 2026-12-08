/**
 * Insight topics: filter labels on /insights and card tags. The articles
 * themselves come from the API (see src/services/contentService.ts). A topic
 * the API sends that is not listed here still works: its id is shown as a
 * label ("ai-search" → "Ai search"), and adding it here gives it a nicer one.
 */
export const insightCategories: readonly {
  id: string
  /** Filter label. */
  label: string
  /** Card tag. */
  tag: string
}[] = [
  { id: "guides", label: "Guides", tag: "Guide" },
  { id: "automation", label: "Automation", tag: "Automation" },
  { id: "ecommerce", label: "E-commerce", tag: "E-commerce" },
  { id: "ai-search", label: "AI search", tag: "AI search" },
  { id: "security", label: "Security", tag: "Security" },
  { id: "case-study", label: "Case studies", tag: "Case study" },
]

const fromId = (id: string) => {
  const words = id.replace(/-/g, " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** The card tag for a topic. */
export const insightTag = (category: string) =>
  insightCategories.find(({ id }) => id === category)?.tag ?? fromId(category)

/** Filters for /insights: the known topics, then any new ones in use. */
export function insightFilters(
  used: Iterable<string>,
): { id: string; label: string }[] {
  const known = new Set(insightCategories.map(({ id }) => id))
  const extra = [...new Set(used)]
    .filter((id) => !known.has(id))
    .map((id) => ({ id, label: fromId(id) }))
  return [...insightCategories, ...extra]
}
