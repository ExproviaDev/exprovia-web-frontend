import { lucideIconName } from "@/components/ui/iconNames"
import { pages, paths } from "@/config/routes"
import { serviceCatalog } from "@/mocks/serviceCatalog.mock"
import type { ServiceCategory } from "@/schemas/serviceCategory.schema"
import type { FeaturedService, Tone } from "@/types/api.types"

/**
 * Turns a service category from the API into a "What we build" card on the
 * homepage. The API sends content (name, text, tags, icon, colour); this
 * file decides how it looks on the site (accent tone, illustration, link).
 */

type Visual = NonNullable<FeaturedService["visual"]>

/** The site's three accent tones, matched from the API's hex colours. */
export const toneByColor: Record<string, Tone> = {
  "#5b3df5": "p", // brand purple
  "#e85f2a": "s", // brand orange
  "#0b8f6e": "t", // brand teal
  "#0fa37f": "t",
}

/** Illustrations drawn for the six built-in categories. */
const visualBySlug: Record<string, Visual> = {
  "ai-agents": "agents",
  "ai-web-product": "web",
  "ai-commerce": "commerce",
  "ai-integration-data": "integration",
  "ai-growth-search": "growth",
  "ai-strategy-ops": "operations",
}

/** For a new category, the illustration closest to its icon. */
const visualByIcon: Record<string, Visual> = {
  LuBot: "agents",
  LuMessageCircle: "agents",
  LuUsers: "agents",
  LuCode: "web",
  LuGlobe: "web",
  LuShoppingCart: "commerce",
  LuPlug: "integration",
  LuDatabase: "integration",
  LuChartLine: "growth",
  LuSearch: "growth",
}

const tones: readonly Tone[] = ["p", "s", "t"]

/** A category's accent tone: from its colour, else rotating by position. */
export const categoryTone = (category: ServiceCategory, index: number): Tone =>
  toneByColor[category.color?.toLowerCase() ?? ""] ??
  tones[index % tones.length] ??
  "p"

/** A category's illustration: drawn for its slug, else closest to its icon. */
export const categoryVisual = (category: ServiceCategory): Visual =>
  visualBySlug[category.slug] ??
  visualByIcon[lucideIconName(category.icon) ?? ""] ??
  "operations"

export function toServiceCard(
  category: ServiceCategory,
  index: number,
  /** Categories with a page (/services/category/{slug}) to link to. */
  catalogIds: ReadonlySet<string> = new Set(serviceCatalog.map(({ id }) => id)),
): FeaturedService {
  return {
    id: category.slug,
    title: category.name,
    description:
      category.cardDescription ??
      category.description ??
      category.tagline ??
      "",
    features: category.tags.slice(0, 3),
    // Link only to routes that exist: the category's own page, or the
    // services page itself for a category the catalog doesn't have yet.
    href: catalogIds.has(category.slug)
      ? paths.serviceCategory(category.slug)
      : pages.services,
    // An unknown colour falls back to rotating tones, so cards still vary.
    tone: categoryTone(category, index),
    visual: categoryVisual(category),
  }
}
