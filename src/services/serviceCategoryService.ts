import "server-only"

import { z } from "zod"
import {
  apiEnvelope,
  serviceCategorySchema,
  type ServiceCategory,
} from "@/schemas/serviceCategory.schema"
import type { BootstrapResponse, FeaturedService } from "@/types/api.types"
import { toServiceCard } from "@/utils/serviceCategoryCard"
import { toServiceMenuCategories } from "@/utils/serviceMenu"
import { apiClient, isApiConfigured } from "./apiClient"
import { getServiceCatalog, getServiceMenu } from "./contentService"

/**
 * Cache tag for the categories and the Services menu: the backend sends it
 * when a main service or a service changes.
 */
export const SERVICE_CATEGORIES_TAG = "service-categories"
/** Seconds between refreshes: the backend caches these for 5 minutes too. */
export const SERVICE_REVALIDATE = 300

/** The most featured categories a site has, and the homepage shows. */
const HOME_CATEGORIES_LIMIT = 6

/**
 * Featured service categories from the live API, in API order: one page
 * of six, each with its first services only (the cards show none).
 * Malformed records are skipped with a warning; a failed request throws.
 */
export async function getFeaturedServiceCategories(): Promise<
  ServiceCategory[]
> {
  const response = await apiClient<unknown>(
    `/service-categories?featured=true&limit=${HOME_CATEGORIES_LIMIT}`,
    { tags: [SERVICE_CATEGORIES_TAG], revalidate: SERVICE_REVALIDATE },
  )
  const envelope = apiEnvelope(z.array(z.unknown())).safeParse(response)
  if (!envelope.success)
    throw new Error("Invalid service categories response", {
      cause: envelope.error,
    })

  return envelope.data.data.flatMap((record, index) => {
    const parsed = serviceCategorySchema.safeParse(record)
    if (parsed.success) return [parsed.data]
    console.warn(
      `[service-categories] Skipped record ${index}:\n${z.prettifyError(parsed.error)}`,
    )
    return []
  })
}

/**
 * Cards for the homepage "What we build" section: the featured service
 * categories from the API. If the API fails, the section is hidden and the
 * reason is logged on the server; without a site key it is simply hidden.
 */
export async function getHomeServiceCards(): Promise<FeaturedService[]> {
  if (!isApiConfigured()) return []
  try {
    const [categories, catalog] = await Promise.all([
      getFeaturedServiceCategories(),
      getServiceCatalog(),
    ])
    // Cards link to their capability on /services when it is listed there.
    const catalogIds = new Set(catalog.map(({ id }) => id))
    return categories.map((category, index) =>
      toServiceCard(category, index, catalogIds),
    )
  } catch (error) {
    console.error(
      "[service-categories] Could not load the homepage services; the section is hidden.",
      error,
    )
    return []
  }
}

/**
 * The header navigation with the Services mega menu from the API.
 *
 * The Services columns come from the API; the Solutions menu, the menu's
 * feature card and footer stay as they are.
 *
 * If the API fails, the header shows no Services menu and the reason is
 * logged on the server.
 */
export async function withServiceMenu(
  navigation: BootstrapResponse["navigation"],
): Promise<BootstrapResponse["navigation"]> {
  const isServices = (column: { menu?: string }) =>
    (column.menu ?? "services") === "services"
  const others = navigation.mega_menu.filter((column) => !isServices(column))
  if (!isApiConfigured()) return { ...navigation, mega_menu: others }

  try {
    // The menu's own hasPage decides the links, so a newly published page
    // appears without waiting for another list.
    const [menu, catalog] = await Promise.all([
      getServiceMenu(),
      getServiceCatalog(),
    ])
    const services = toServiceMenuCategories(menu, { catalog })
    return { ...navigation, mega_menu: [...services, ...others] }
  } catch (error) {
    console.error(
      "[service-menu] Could not load the Services menu; it is hidden.",
      error,
    )
    return { ...navigation, mega_menu: others }
  }
}
