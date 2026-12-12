import { defaultIconName, lucideIconName } from "@/components/ui/iconNames"
import { pages, paths } from "@/config/routes"
import type { SolutionMenuGroup } from "@/schemas/solutionMenu.schema"
import type { MegaMenuCategory, Tone } from "@/types/api.types"
import { solutionMenuIcons } from "./menuIcons"

/**
 * Turns the API's Solutions menu (groups with their solutions) into the
 * mega-menu columns the header draws. The API sends names, slugs and icon
 * names; this file decides each column's icon and links.
 */

const tones: readonly Tone[] = ["p", "s", "t"]

export function toSolutionMenuCategories(
  menu: readonly SolutionMenuGroup[],
  {
    groupAnchors,
    solutionPages,
  }: {
    /** Group id → its section anchor on /solutions. */
    groupAnchors: ReadonlyMap<string, string>
    /** Slugs of solution pages the site can render at /solutions/{slug}. */
    solutionPages: ReadonlySet<string>
  },
): MegaMenuCategory[] {
  return menu.map((group, index) => {
    const id = `solutions-${index + 1}`
    // Link only to routes that exist: the group's section on /solutions,
    // or /solutions itself for a group it doesn't show yet.
    const anchor = groupAnchors.get(group.id)
    const groupHref = anchor ? paths.solutionGroup(anchor) : pages.solutions

    return {
      id,
      menu: "solutions",
      category_title: group.label,
      icon:
        lucideIconName(group.icon) ??
        solutionMenuIcons[group.id] ??
        defaultIconName,
      tone: group.tone ?? tones[index % tones.length],
      href: groupHref,
      view_all: { label: "View all", href: groupHref },
      items: group.solutions.map((solution, item) => ({
        id: `${id}-${item + 1}`,
        label: solution.name,
        // A solution opens its own page only when the site can render it;
        // otherwise its group section.
        href: solutionPages.has(solution.slug)
          ? paths.solution(solution.slug)
          : groupHref,
      })),
    }
  })
}
