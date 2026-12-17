import { expect, test, type Page } from "@playwright/test"

/**
 * Lists that page through the API with "Load more". The fixture API
 * (tests/support/fixture-api.mjs) pages like the backend: twelve case
 * studies (nine a page) and a category, ai-strategy-ops, with fourteen
 * services (twelve a page).
 */

/** Holds the next /api/… answer until `release()`, to see the loading state. */
async function holdNextPage(page: Page, path: string) {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route(`**${path}*`, async (route) => {
    await held
    await route.continue()
  })
  return () => release()
}

async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
}

test("case studies load a page at a time, with placeholders while loading", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/case-studies")
  const grid = page.locator("#case-studies ul").first()
  const cards = grid.locator(":scope > li:not([aria-hidden])")
  await expect(cards).toHaveCount(9)
  // The hero counts every case study, not only the first page.
  await expect(page.locator("dl").first()).toContainText("12")
  const status = page.locator("#case-studies [aria-live]")
  await expect(status).toHaveText("Showing 9 of 12 case studies")
  const more = page.getByRole("button", { name: /Load more case studies/ })
  await expect(more).toContainText("+3")

  const release = await holdNextPage(page, "/api/case-studies")
  await more.click()
  // While the page loads: a spinner on the button and placeholder cards.
  await expect(page.getByRole("button", { name: /Loading/ })).toBeDisabled()
  await expect(grid).toHaveAttribute("aria-busy", "true")
  await expect(grid.locator(":scope > li[aria-hidden]")).toHaveCount(3)
  release()

  await expect(cards).toHaveCount(12)
  await expect(grid.locator(":scope > li[aria-hidden]")).toHaveCount(0)
  await expect(status).toHaveText("Showing 12 of 12 case studies")
  await expect(more).toHaveCount(0)
  // The new cards are marked to rise in, and the first of them has focus.
  await expect(grid.locator(":scope > li[data-new]")).toHaveCount(3)
  await expect(cards.nth(9)).toBeFocused()
  await expect(cards.nth(9)).toContainText("Fixture case study 5")
  // A new card opens its case study.
  await cards.nth(11).getByRole("link").click()
  await expect(page).toHaveURL(/\/case-studies\/fixture-case-study-7$/)
  expect(errors).toEqual([])
})

test("a category page loads its services a page at a time", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/services/ai-strategy-ops")
  // The hero counts every service of the category (serviceCount).
  await expect(page.locator("dl").first()).toContainText("14")
  await expect(page.locator("#category-services-title")).toContainText(
    "14 services",
  )
  const cards = page.locator("#category-services li[id]")
  await expect(cards).toHaveCount(12)
  const more = page.getByRole("button", { name: /Load more services/ })
  await expect(more).toContainText("+2")
  await more.click()
  await expect(cards).toHaveCount(14)
  await expect(more).toHaveCount(0)
  await expect(cards.nth(13)).toContainText("14")
  await expect(cards.nth(13)).toContainText("Fixture service 13")
  await expect(cards.nth(12)).toBeFocused()
})

test("a capability card counts all its services", async ({ page }) => {
  await page.goto("/services")
  // A paged list sends a category's first four services and its count.
  const card = page.locator("#capabilities li#ai-strategy-ops")
  const services = card.getByRole("list", { name: /services$/ })
  await expect(services.getByRole("listitem")).toHaveCount(5)
  await expect(services.getByRole("listitem").last()).toHaveText("+10 more")
  await expect(card).toContainText("View 14 services")
})

test("load more fits a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/case-studies")
  const release = await holdNextPage(page, "/api/case-studies")
  await page.getByRole("button", { name: /Load more case studies/ }).click()
  await expect(
    page.locator("#case-studies li[aria-hidden]").first(),
  ).toBeVisible()
  await expectNoOverflow(page)
  release()
  await expect(page.locator("#case-studies article")).toHaveCount(12)
  await expectNoOverflow(page)
})

test("the list routes page through the API and start over on a bad cursor", async ({
  request,
}) => {
  const page = async (path: string) => {
    const response = await request.get(path)
    return { status: response.status(), body: await response.json() }
  }
  // A malformed cursor is refused before reaching the API.
  for (const path of [
    "/api/case-studies?cursor=not%20valid",
    "/api/service-categories?cursor=abc&offset=-1",
    "/api/service-categories/Not_A_Slug/services?cursor=abc",
  ])
    expect((await page(path)).status, path).toBe(400)

  // A cursor the API refuses gives page 1 again.
  const reset = await page("/api/case-studies?cursor=OTk5")
  expect(reset.status).toBe(200)
  expect(reset.body.data.reset).toBe(true)
  expect(reset.body.data.items).toHaveLength(9)

  // The next page after the first nine, and the end of the list.
  const next = await page("/api/case-studies?cursor=OQ")
  expect(next.body.data.items).toHaveLength(3)
  expect(next.body.data.nextCursor).toBeNull()

  const services = await page(
    "/api/service-categories/ai-strategy-ops/services?cursor=MTI",
  )
  expect(
    services.body.data.items.map(({ name }: { name: string }) => name),
  ).toEqual(["Fixture service 12", "Fixture service 13"])
  expect(services.body.data.nextCursor).toBeNull()

  const categories = await page("/api/service-categories?cursor=Mw&offset=3")
  expect(categories.body.data.items).toHaveLength(3)
  expect(categories.body.data.nextCursor).toBeNull()
})

test("every-item lists are not cut at the API default of twelve", async ({
  page,
}) => {
  // GET /insights sends twelve without a limit; the site asks for all of
  // them (the fixture has fourteen) for its counts, the sitemap and 404.
  // "All articles" lists them less the one the hero features.
  await page.goto("/insights")
  await expect(
    page.getByRole("button", { name: /All articles/ }),
  ).toContainText("13")
})
