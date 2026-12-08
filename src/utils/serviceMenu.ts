import { serviceIconPaths } from "@/components/ui/serviceIconPaths"
import { pages, paths } from "@/config/routes"
import { serviceCatalog } from "@/mocks/serviceCatalog.mock"
import type { ServiceMenuCategory } from "@/schemas/serviceCategory.schema"
import type { MegaMenuCategory, Tone } from "@/types/api.types"

/**
 * Turns the API's Services menu (categories with their services) into the
 * mega-menu columns the header draws. The API sends names and slugs; this
 * file decides each column's icon, tone and links.
 */

const tones: readonly Tone[] = ["p", "s", "t"]

/** Categories with a section on /services, so "View all" can link to it. */
const catalogIds = new Set(serviceCatalog.map(({ id }) => id))

export function toServiceMenuCategories(
  menu: readonly ServiceMenuCategory[],
  {
    current,
    servicePages,
  }: {
    /** The columns shown today, to keep each known category's icon and tone. */
    current: readonly MegaMenuCategory[]
    /** Slugs of service pages the site can render at /services/{slug}. */
    servicePages: ReadonlySet<string>
  },
): MegaMenuCategory[] {
  const byHref = new Map(current.map((column) => [column.href, column]))

  return menu.map((category, index) => {
    const id = `services-${index + 1}`
    // Link only to routes that exist: the category's section on /services,
    // or /services itself for a category it doesn't list yet.
    const categoryHref = catalogIds.has(category.slug)
      ? paths.catalog(category.slug)
      : pages.services
    const known = byHref.get(paths.catalog(category.slug))

    return {
      id,
      menu: "services",
      category_title: category.name,
      icon: known?.icon ?? serviceIconPaths.spark,
      tone: known?.tone ?? tones[index % tones.length],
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
