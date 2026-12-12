import "server-only"

/**
 * Which content comes from the live API and which from the local mocks.
 *
 * The site moves to the live API one resource at a time. A resource is live
 * when either:
 * - NEXT_PUBLIC_USE_MOCK is "false" (everything is live), or
 * - its name is listed in LIVE_CONTENT, a comma-separated list such as
 *   LIVE_CONTENT=service-categories
 *
 * Everything else keeps using the mocks in src/mocks. Add a name to
 * LiveResource when another section is connected.
 *
 * The Services and Solutions mega menus are not listed: they always come
 * from the API (see withServiceMenu and withSolutionMenu).
 */
export type LiveResource =
  | "service-categories"
  | "service-pages"
  | "solutions"
  | "case-studies"
  | "work"
  | "reviews"

export function isLive(resource: LiveResource): boolean {
  if (process.env.NEXT_PUBLIC_USE_MOCK === "false") return true
  return (process.env.LIVE_CONTENT ?? "")
    .split(",")
    .map((name) => name.trim())
    .includes(resource)
}
