/**
 * Mega-menu column icons (SVG path data). The menu APIs send names and
 * slugs only, so the site picks each known column's icon here; a column the
 * site doesn't know yet gets `spark`.
 */
export const menuIcons = {
  bot: "M12 8V4H8M4 12a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM9 13v1M15 13v1M2 14h2M20 14h2",
  globe:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  cart: "M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2M10 21h.01M17 21h.01",
  plug: "M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5",
  chart: "M3 3v18h18M7 15l4-4 3 3 6-6M15 8h5v5",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z",
  building:
    "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4",
  target:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  spark:
    "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
} as const

/** Services menu: icon for each service category, by its slug. */
export const serviceMenuIcons: Readonly<Record<string, string>> = {
  "ai-agents": menuIcons.bot,
  "ai-web-product": menuIcons.globe,
  "ai-commerce": menuIcons.cart,
  "ai-integration-data": menuIcons.plug,
  "ai-growth-search": menuIcons.chart,
  "ai-strategy-ops": menuIcons.compass,
}

/** Solutions menu: icon for each solution group, by its id. */
export const solutionMenuIcons: Readonly<Record<string, string>> = {
  industry: menuIcons.building,
  goal: menuIcons.target,
  popular: menuIcons.spark,
}
