import { defaultIconName, lucideIconName } from "@/components/ui/iconNames"
import { pages, paths } from "@/config/routes"
import type { ServiceMenuCategory } from "@/schemas/serviceCategory.schema"
import type { MegaMenuCategory, ServicePillar, Tone } from "@/types/api.types"
import { serviceMenuIcons } from "./menuIcons"

/**
 * Turns the API's Services menu (categories with their services) into the
 * mega-menu columns the header draws. The API sends names, slugs and icon
 * names; this file decides each column's icon, tone and links.
 */

const tones: readonly Tone[] = ["p", "s", "t"]

export function toServiceMenuCategories(
  menu: readonly ServiceMenuCategory[],
  {
    servicePages,
    catalog,
  }: {
    /**
     * Mock mode only: slugs of the mock service pages. A service then opens
     * its page only when it is listed. Leave it out when service pages are
     * live: the menu's `hasPage` (the page is published) decides, and the
     * page renders on its first visit.
     */
    servicePages?: ReadonlySet<string>
    /** The service categories the site has pages for, for links and tone. */
    catalog: readonly ServicePillar[]
  },
): MegaMenuCategory[] {
  const catalogTones = new Map(catalog.map(({ id, tone }) => [id, tone]))
  return menu.map((category, index) => {
    const id = `services-${index + 1}`
    // Link only to routes that exist: the category's own page, or /services
    // itself for a category the catalog doesn't have yet.
    const categoryHref = catalogTones.has(category.slug)
      ? paths.serviceCategory(category.slug)
      : pages.services

    return {
      id,
      menu: "services",
      category_title: category.name,
      icon:
        lucideIconName(category.icon) ??
        serviceMenuIcons[category.slug] ??
        defaultIconName,
      tone: catalogTones.get(category.slug) ?? tones[index % tones.length],
      href: categoryHref,
      view_all: { label: "View all", href: categoryHref },
      items: category.services.map((service, item) => ({
        id: `${id}-${item + 1}`,
        label: service.name,
        // A service opens its own page when the backend says it has one
        // (and, in mock mode, the site has that mock page); otherwise its
        // category page.
        href:
          service.hasPage && (servicePages?.has(service.slug) ?? true)
            ? paths.service(service.slug)
            : categoryHref,
      })),
    }
  })
}
