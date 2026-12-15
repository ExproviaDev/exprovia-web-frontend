import {
  defaultIconName,
  lucideIconName,
  type IconName,
} from "@/components/ui/iconNames"
import type {
  CategoryService,
  ServiceCategory,
  ServiceMenuCategory,
} from "@/schemas/serviceCategory.schema"
import type {
  CatalogService,
  ServiceGoal,
  ServicePillar,
} from "@/types/api.types"
import { categoryTone } from "./serviceCategoryCard"

/**
 * Turns GET /service-categories (categories with their services) into the
 * /services page: one capability per category, one catalog card per
 * service, and one service-finder goal per category.
 */

const iconFor = (name: string | undefined): IconName =>
  lucideIconName(name) ?? defaultIconName

/**
 * Gives each category every one of its services. A paged list sends only a
 * category's first few services; GET /service-categories/menu names them
 * all, so the missing ones are added from it (name, slug and page only).
 */
export function withMenuServices(
  categories: readonly ServiceCategory[],
  menu: readonly ServiceMenuCategory[],
): ServiceCategory[] {
  const menuBySlug = new Map(menu.map((entry) => [entry.slug, entry]))
  return categories.map((category) => {
    const entry = menuBySlug.get(category.slug)
    if (!entry || entry.services.length <= category.services.length)
      return category
    const sent = new Map(category.services.map((item) => [item.slug, item]))
    return {
      ...category,
      services: entry.services.map(
        (service): CategoryService =>
          sent.get(service.slug) ?? {
            slug: service.slug,
            title: service.name,
            cardPoints: [],
            pagePublished: service.hasPage,
            isFeatured: false,
          },
      ),
    }
  })
}

/** Catalog cards for a category's services, in API order. */
export function toCatalogServices(
  services: readonly CategoryService[],
  /** Slugs of service pages the site can render. */
  servicePages: ReadonlySet<string>,
): CatalogService[] {
  return services.map((service) => ({
    id: service.slug,
    name: service.title,
    summary: service.shortDescription ?? "",
    includes: service.cardPoints,
    // Its own page only when the backend published it and the site has it;
    // otherwise the card stays on its category page.
    slug:
      service.pagePublished && servicePages.has(service.slug)
        ? service.slug
        : undefined,
  }))
}

export function toServicePillars(
  categories: readonly ServiceCategory[],
  {
    servicePages,
    offset = 0,
  }: {
    /** Slugs of service pages the site can render at /services/{category}/{slug}. */
    servicePages: ReadonlySet<string>
    /** How many categories came before (earlier pages), for the tones. */
    offset?: number
  },
): ServicePillar[] {
  return categories.map((category, index) => ({
    id: category.slug,
    title: category.name,
    tagline: category.tagline ?? "",
    description:
      category.description ??
      category.cardDescription ??
      category.tagline ??
      "",
    tone: categoryTone(category, offset + index),
    icon: iconFor(category.icon),
    imageUrl: category.imageUrl,
    tags: category.tags,
    details: category.details,
    services: toCatalogServices(category.services, servicePages),
    // The API's count; a paged answer lists only the first few services.
    serviceCount: Math.max(
      category.serviceCount ?? 0,
      category.services.length,
    ),
  }))
}

/** One finder goal per category that has services, in API order. */
export function toServiceGoals(
  categories: readonly ServiceCategory[],
): ServiceGoal[] {
  return categories
    .filter(({ services }) => services.length > 0)
    .map((category) => ({
      id: `goal-${category.slug}`,
      label: category.tagline ?? category.name,
      icon: iconFor(category.icon),
      hint:
        category.tags.length > 0 ? category.tags.join(" · ") : category.name,
      description:
        category.description ?? category.cardDescription ?? category.name,
      serviceIds: category.services.map(({ slug }) => slug),
    }))
}
