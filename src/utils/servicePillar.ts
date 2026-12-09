import { serviceIconNames } from "@/components/ui/serviceIconPaths"
import type { ServiceCategory } from "@/schemas/serviceCategory.schema"
import type { ServiceIconName } from "@/components/ui/ServiceIcon"
import type { ServiceGoal, ServicePillar } from "@/types/api.types"
import { categoryTone, categoryVisual } from "./serviceCategoryCard"

/**
 * Turns GET /service-categories (every category with its services) into the
 * /services page: one capability per category, one catalog card per
 * service, and one service-finder goal per category.
 */

const iconNames = new Set<string>(serviceIconNames)
const iconFor = (name: string | undefined): ServiceIconName =>
  name && iconNames.has(name) ? (name as ServiceIconName) : "spark"

export function toServicePillars(
  categories: readonly ServiceCategory[],
  {
    servicePages,
  }: {
    /** Slugs of service pages the site can render at /services/{slug}. */
    servicePages: ReadonlySet<string>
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
    tone: categoryTone(category, index),
    icon: iconFor(category.icon),
    visual: categoryVisual(category),
    services: category.services.map((service) => ({
      id: service.slug,
      name: service.title,
      summary: service.shortDescription ?? "",
      includes: service.cardPoints,
      // Its own page only when the backend published it and the site has it;
      // otherwise the card stays on /services.
      slug:
        service.pagePublished && servicePages.has(service.slug)
          ? service.slug
          : undefined,
    })),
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
