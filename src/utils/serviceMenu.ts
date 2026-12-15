import { defaultIconName, lucideIconName } from "@/components/ui/iconNames"
import { pages, paths } from "@/config/routes"
import type { ServiceMenuCategory } from "@/schemas/serviceCategory.schema"
import type { MegaMenuCategory, ServicePillar, Tone } from "@/types/api.types"

/**
 * Turns the API's Services menu (categories with their services) into the
 * mega-menu columns the header draws. A column's icon is the one set in the
 * dashboard: the menu's own, else its category's (GET /service-categories),
 * else the default icon. This file decides each column's tone and links.
 */

const tones: readonly Tone[] = ["p", "s", "t"]

export function toServiceMenuCategories(
  menu: readonly ServiceMenuCategory[],
  {
    catalog,
  }: {
    /** The service categories the site has pages for: links, icon, tone. */
    catalog: readonly Pick<ServicePillar, "id" | "tone" | "icon">[]
  },
): MegaMenuCategory[] {
  const catalogTones = new Map(catalog.map(({ id, tone }) => [id, tone]))
  const catalogIcons = new Map(catalog.map(({ id, icon }) => [id, icon]))
  return menu.map((category, index) => {
    const id = `services-${index + 1}`
    // Link only to routes that exist: the category's own page, or /services
    // itself for a category the catalog doesn't have yet.
    const listed = catalogTones.has(category.slug)
    const categoryHref = listed
      ? paths.serviceCategory(category.slug)
      : pages.services

    return {
      id,
      menu: "services",
      category_title: category.name,
      icon:
        lucideIconName(category.icon) ??
        catalogIcons.get(category.slug) ??
        defaultIconName,
      tone: catalogTones.get(category.slug) ?? tones[index % tones.length],
      href: categoryHref,
      view_all: { label: "View all", href: categoryHref },
      items: category.services.map((service, item) => ({
        id: `${id}-${item + 1}`,
        label: service.name,
        // A service opens its own page, under its category, when the backend
        // says it has one (the page is published and renders on its first
        // visit); otherwise its category page.
        href:
          listed && service.hasPage
            ? paths.service(category.slug, service.slug)
            : categoryHref,
      })),
    }
  })
}
