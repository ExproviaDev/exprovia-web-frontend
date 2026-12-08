import { pages, paths } from "@/config/routes"
import { serviceCatalog } from "@/mocks/serviceCatalog.mock"
import type { ServiceMenuCategory } from "@/schemas/serviceCategory.schema"
import type { MegaMenuCategory, Tone } from "@/types/api.types"
import { menuIcons, serviceMenuIcons } from "./menuIcons"

/**
 * Turns the API's Services menu (categories with their services) into the
 * mega-menu columns the header draws. The API sends names and slugs; this
 * file decides each column's icon, tone and links.
 */

const tones: readonly Tone[] = ["p", "s", "t"]

/** Categories with a section on /services, with that section's tone. */
const catalogTones = new Map(serviceCatalog.map(({ id, tone }) => [id, tone]))

export function toServiceMenuCategories(
  menu: readonly ServiceMenuCategory[],
  {
    servicePages,
  }: {
    /** Slugs of service pages the site can render at /services/{slug}. */
    servicePages: ReadonlySet<string>
  },
): MegaMenuCategory[] {
  return menu.map((category, index) => {
    const id = `services-${index + 1}`
    // Link only to routes that exist: the category's section on /services,
    // or /services itself for a category it doesn't list yet.
    const categoryHref = catalogTones.has(category.slug)
      ? paths.catalog(category.slug)
      : pages.services

    return {
      id,
      menu: "services",
      category_title: category.name,
      icon: serviceMenuIcons[category.slug] ?? menuIcons.spark,
      tone: catalogTones.get(category.slug) ?? tones[index % tones.length],
      href: categoryHref,
      view_all: { label: "View all", href: categoryHref },
      items: category.services.map((service, item) => ({
        id: `${id}-${item + 1}`,
        label: service.name,
        // A service opens its own page only when the backend says it has
        // one and the site can render it; otherwise its category section.
        href:
          service.hasPage && servicePages.has(service.slug)
            ? paths.service(service.slug)
            : categoryHref,
      })),
    }
  })
}
