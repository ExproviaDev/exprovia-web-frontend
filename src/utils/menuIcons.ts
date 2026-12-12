/**
 * Mega-menu column icons, as react-icons/lu names. A column draws the icon
 * the menu API sends; until it sends one, the site picks a known column's
 * icon here, and any other column gets the default icon.
 */

/** Services menu: icon for each service category, by its slug. */
export const serviceMenuIcons: Readonly<Record<string, string>> = {
  "ai-agents": "LuBot",
  "ai-web-product": "LuGlobe",
  "ai-commerce": "LuShoppingCart",
  "ai-integration-data": "LuPlug",
  "ai-growth-search": "LuChartLine",
  "ai-strategy-ops": "LuCompass",
}

/** Solutions menu: icon for each solution group, by its id. */
export const solutionMenuIcons: Readonly<Record<string, string>> = {
  industry: "LuBuilding2",
  goal: "LuTarget",
  popular: "LuSparkles",
}
