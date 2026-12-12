/**
 * Guards the cache tags each live fetch hands to `apiClient`.
 *
 * The backend only revalidates the tag names it sends from
 * `/api/revalidate` (`src/services/revalidation.service.ts` in
 * `exprovia-core-backend`, `ALL_TAGS` and the `*_LIST_TAGS` sets). A fetch
 * tagged with any other name keeps serving its old answer until the
 * `revalidate` window expires, which is the bug in #7.
 *
 * Each case reads the service source, finds the fetch by its function name,
 * and compares the `tags` array it passes with the backend's names.
 */
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

const read = (path: string) => readFileSync(new URL(`../src/services/${path}`, import.meta.url), "utf8")

/** The `tags: [...]` array that follows `anchor` in `source`, with constants resolved. */
function tagsAfter(source: string, anchor: string): string[] {
  const start = source.indexOf(anchor)
  assert.notEqual(start, -1, `anchor not found: ${anchor}`)
  const at = source.indexOf("tags:", start)
  assert.notEqual(at, -1, `no tags: after ${anchor}`)
  const open = source.indexOf("[", at)
  const close = source.indexOf("]", open)
  assert.ok(close > open, `unterminated tags array after ${anchor}`)

  return source
    .slice(open + 1, close)
    .split(",")
    .map((entry) => entry.trim().replace(/\/\/.*$/, "").trim())
    .filter(Boolean)
    .flatMap((entry) => {
      if (entry.startsWith("...")) entry = entry.slice(3).trim()
      const quoted = /^["']([^"']+)["']$/.exec(entry)
      if (quoted) return [quoted[1]]
      const template = /^`([^`$]+)\$\{/.exec(entry)
      if (template) return [`${template[1]}<slug>`]
      const constant = new RegExp(`(?:export )?const ${entry} = (\\[[^\\]]*\\]|"[^"]*")`).exec(source)
      assert.ok(constant, `cannot resolve ${entry} after ${anchor}`)
      return constant[1]
        .replace(/[[\]]/g, "")
        .split(",")
        .map((value) => value.trim().replace(/["']/g, "").replace(/ as const$/, ""))
        .filter(Boolean)
    })
    .sort()
}

const sorted = (...tags: string[]) => [...tags].sort()

test("the solution list fetch uses the backend's solution group and page tags", () => {
  const tags = tagsAfter(read("contentService.ts"), "async function fetchSolutionGroups(")
  assert.deepEqual(tags, sorted("solution-groups", "solution-pages"))
})

test("one solution page fetch uses the backend's page tag and its slug tag", () => {
  const tags = tagsAfter(read("contentService.ts"), "export const getSolutionPage = cache(")
  assert.deepEqual(tags, sorted("solution-pages", "solution-page:<slug>"))
})

test("the Solutions menu fetch uses the tags the backend sends for groups and pages", () => {
  const tags = tagsAfter(read("solutionMenuService.ts"), "export async function getSolutionMenu(")
  assert.deepEqual(tags, sorted("solution-groups", "solution-pages"))
})

test("the Services menu fetch uses the service category tag", () => {
  const tags = tagsAfter(read("serviceCategoryService.ts"), "export async function getServiceMenu(")
  assert.deepEqual(tags, sorted("service-categories"))
})

test("the insight categories fetch also listens to the insight category tag", () => {
  const tags = tagsAfter(read("contentService.ts"), "export const getInsightCategories = cache(")
  assert.deepEqual(tags, sorted("insights", "insight-categories"))
})
