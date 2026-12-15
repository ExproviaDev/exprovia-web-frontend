import "server-only"

import { z } from "zod"
import { apiEnvelope } from "@/schemas/apiEnvelope"
import {
  solutionMenuGroupSchema,
  type SolutionMenuGroup,
} from "@/schemas/solutionMenu.schema"
import type { BootstrapResponse } from "@/types/api.types"
import { toSolutionMenuCategories } from "@/utils/solutionMenu"
import { apiClient, isApiConfigured } from "./apiClient"
import {
  getSolutionGroups,
  getSolutionPageIndex,
  SOLUTION_LIST_TAGS,
} from "./contentService"


/**
 * The Solutions mega menu from the live API, in API order. Malformed
 * columns are skipped with a warning; a failed request throws.
 */
export async function getSolutionMenu(): Promise<SolutionMenuGroup[]> {
  const response = await apiClient<unknown>("/solutions/menu", {
    // The backend sends these when a solution group or page changes.
    tags: SOLUTION_LIST_TAGS,
  })
  const envelope = apiEnvelope(z.array(z.unknown())).safeParse(response)
  if (!envelope.success)
    throw new Error("Invalid solution menu response", {
      cause: envelope.error,
    })

  return envelope.data.data.flatMap((record, index) => {
    const parsed = solutionMenuGroupSchema.safeParse(record)
    if (parsed.success) return [parsed.data]
    console.warn(
      `[solution-menu] Skipped column ${index}:\n${z.prettifyError(parsed.error)}`,
    )
    return []
  })
}

/**
 * The header navigation with the Solutions mega menu from the API.
 *
 * The Solutions columns come from the API; the Services menu, the menu's
 * feature card and footer stay as they are.
 *
 * If the API fails, the header shows no Solutions menu and the reason is
 * logged on the server.
 */
export async function withSolutionMenu(
  navigation: BootstrapResponse["navigation"],
): Promise<BootstrapResponse["navigation"]> {
  const isSolutions = (column: { menu?: string }) => column.menu === "solutions"
  const others = navigation.mega_menu.filter((column) => !isSolutions(column))
  if (!isApiConfigured()) return { ...navigation, mega_menu: others }

  try {
    const [menu, groups, solutionPages] = await Promise.all([
      getSolutionMenu(),
      getSolutionGroups(),
      getSolutionPageIndex(),
    ])
    const solutions = toSolutionMenuCategories(menu, {
      groupAnchors: new Map(groups.map(({ id, anchor }) => [id, anchor])),
      solutionPages: new Set(solutionPages.map(({ slug }) => slug)),
    })
    return { ...navigation, mega_menu: [...others, ...solutions] }
  } catch (error) {
    console.error(
      "[solution-menu] Could not load the Solutions menu; it is hidden.",
      error,
    )
    return { ...navigation, mega_menu: others }
  }
}
