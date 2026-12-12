import "server-only"

import { z } from "zod"
import {
  apiEnvelope,
  serviceCategorySchema,
  serviceMenuCategorySchema,
  type ServiceCategory,
  type ServiceMenuCategory,
} from "@/schemas/serviceCategory.schema"
import type { BootstrapResponse, FeaturedService } from "@/types/api.types"
import { toServiceCard } from "@/utils/serviceCategoryCard"
import { toServiceMenuCategories } from "@/utils/serviceMenu"
import { apiClient } from "./apiClient"
import {
  getFeaturedServices,
  getServiceCatalog,
  getServicePageIndex,
} from "./contentService"
import { isLive } from "./contentSource"

/** Cache tag: POST { "tags": ["service-categories"] } to /api/revalidate. */
export const SERVICE_CATEGORIES_TAG = "service-categories"
/** Cache tag the backend sends for a main service or service change (#7). */
export const SERVICE_MENU_TAG = "service-categories"
/** Seconds between refreshes: the backend caches these for 5 minutes too. */
export const SERVICE_REVALIDATE = 300

/**
 * Featured service categories from the live API, in API order.
 * Malformed records are skipped with a warning; a failed request throws.
 */
export async function getFeaturedServiceCategories(): Promise<
  ServiceCategory[]
> {
  const response = await apiClient<unknown>(
    "/service-categories?featured=true",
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
 * Cards for the homepage "What we build" section.
 *
 * - Live (LIVE_CONTENT includes "service-categories"): from the API.
 * - Otherwise: from the mock bootstrap data, as before.
 *
 * If the API fails, the section is hidden and the reason is logged on the
 * server, rather than showing mock content that may not match the backend.
 */
export async function getHomeServiceCards(
  homepage: BootstrapResponse["homepage"],
): Promise<FeaturedService[]> {
  if (!isLive("service-categories")) return getFeaturedServices(homepage)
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
 * The Services mega menu from the live API, in API order. Malformed
 * categories are skipped with a warning; a failed request throws.
 */
export async function getServiceMenu(): Promise<ServiceMenuCategory[]> {
  const response = await apiClient<unknown>("/service-categories/menu", {
    tags: [SERVICE_MENU_TAG],
    revalidate: SERVICE_REVALIDATE,
  })
  const envelope = apiEnvelope(z.array(z.unknown())).safeParse(response)
  if (!envelope.success)
    throw new Error("Invalid service menu response", {
      cause: envelope.error,
    })

  return envelope.data.data.flatMap((record, index) => {
    const parsed = serviceMenuCategorySchema.safeParse(record)
    if (parsed.success) return [parsed.data]
    console.warn(
      `[service-menu] Skipped category ${index}:\n${z.prettifyError(parsed.error)}`,
    )
    return []
  })
}

/**
 * The header navigation with the Services mega menu from the API.
 *
 * The Services columns always come from the API (there is no mock menu);
 * the Solutions menu, the menu's feature card and footer stay as they are.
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

  try {
    // With live service pages the menu's own hasPage decides the links, so
    // a newly published page appears without waiting for another list.
    const [menu, servicePages, catalog] = await Promise.all([
      getServiceMenu(),
      isLive("service-pages") ? undefined : getServicePageIndex(),
      getServiceCatalog(),
    ])
    const services = toServiceMenuCategories(menu, {
      servicePages:
        servicePages && new Set(servicePages.map(({ slug }) => slug)),
      catalog,
    })
    return { ...navigation, mega_menu: [...services, ...others] }
  } catch (error) {
    console.error(
      "[service-menu] Could not load the Services menu; it is hidden.",
      error,
    )
    return { ...navigation, mega_menu: others }
  }
}
