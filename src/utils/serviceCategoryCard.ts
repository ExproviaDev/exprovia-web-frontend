import { pages, paths } from "@/config/routes"
import type { ServiceCategory } from "@/schemas/serviceCategory.schema"
import type { FeaturedService, Tone } from "@/types/api.types"

/**
 * Turns a service category from the API into a "What we build" card on the
 * homepage. The API sends content (name, text, tags, icon, colour); this
 * file decides how it looks on the site (accent tone, link). The picture is
 * the one uploaded in the dashboard.
 */

/** The site's three accent tones, matched from the API's hex colours. */
export const toneByColor: Record<string, Tone> = {
  "#5b3df5": "p", // brand purple
  "#e85f2a": "s", // brand orange
  "#0b8f6e": "t", // brand teal
  "#0fa37f": "t",
}

const tones: readonly Tone[] = ["p", "s", "t"]

/** A category's accent tone: from its colour, else rotating by position. */
export const categoryTone = (category: ServiceCategory, index: number): Tone =>
  toneByColor[category.color?.toLowerCase() ?? ""] ??
  tones[index % tones.length] ??
  "p"

export function toServiceCard(
  category: ServiceCategory,
  index: number,
  /** Categories with a page (/services/{slug}) to link to. */
  catalogIds: ReadonlySet<string>,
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
    imageUrl: category.imageUrl,
    // Only a plain hex colour; anything else falls back to the tone.
    color: /^#[0-9a-f]{6}$/i.test(category.color ?? "")
      ? category.color
      : undefined,
    icon: category.icon,
    tags: category.tags,
    services: category.services.map(({ title }) => title),
  }
}
