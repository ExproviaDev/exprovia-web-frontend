import { expect, test, type Page } from "@playwright/test"

/**
 * /services is built from GET /service-categories (or the mock catalog), so
 * these tests read the capabilities and services from the page instead of
 * expecting fixed names and counts. The mapping itself is tested in
 * tests/serviceCategories.spec.ts.
 */

const countText = (services: number, capabilities: number) =>
  `Showing ${services} service${services === 1 ? "" : "s"} in ${capabilities} capabilit${capabilities === 1 ? "y" : "ies"}`

/** The capability sections and service cards on /services. */
function catalog(page: Page) {
  const root = page.locator("#capabilities")
  return {
    root,
    sections: root.locator("section[id]:visible"),
    cards: root.locator("li[id]:visible"),
    filters: page.getByRole("group", { name: "Filter by capability" }),
  }
}

test("service overview lists every capability and filters by one", async ({
  page,
}) => {
  await page.goto("/services")
  await expect(
    page.getByRole("heading", { level: 1, name: /Build smarter/ }),
  ).toBeVisible()
  const { root, sections, cards, filters } = catalog(page)
  const capabilities = await sections.count()
  const services = await cards.count()
  expect(capabilities).toBeGreaterThan(0)
  await expect(page.getByText(countText(services, capabilities))).toBeVisible()
  // The hero counts match the catalog.
  await expect(page.locator("dl").first()).toContainText(`${capabilities}`)

  // Filter to the first capability, then back to all.
  const first = sections.first()
  const title = (await first.locator("h3").first().innerText()).trim()
  const inFirst = await first.locator("li[id]").count()
  await filters.getByRole("button", { name: new RegExp(title) }).click()
  await expect(sections).toHaveCount(1)
  await expect(page.getByText(countText(inFirst, 1))).toBeVisible()
  await filters.getByRole("button", { name: /All services/ }).click()
  await expect(cards).toHaveCount(services)

  // A service with a published page links to it.
  const link = root.locator("a[href^='/services/']").first()
  if ((await link.count()) > 0) {
    const href = await link.getAttribute("href")
    await link.click()
    await expect(page).toHaveURL(new RegExp(`${href}$`))
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  }
})

test("service overview fits a narrow mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/services")
  await expect(
    page.getByRole("heading", { level: 1, name: /Build smarter/ }),
  ).toBeVisible()
  const widths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }))
  expect(widths.document).toBeLessThanOrEqual(widths.viewport)
  const { sections, filters } = catalog(page)
  await filters.getByRole("button").nth(1).click()
  await expect(sections).toHaveCount(1)
})

test("services catalog searches, deep-links and works with the finder", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  // A mega menu column opens its capability on /services.
  await page.goto("/")
  await page.getByRole("button", { name: "Services", exact: true }).hover()
  const column = page
    .locator("#panel-services h3 a, #panel-services .va")
    .first()
  const columnHref = await column.getAttribute("href")
  await column.click()
  await expect(page).toHaveURL(new RegExp(`${columnHref}$`))
  if (columnHref?.includes("#"))
    await expect(
      page.locator(columnHref.slice(columnHref.indexOf("#"))),
    ).toBeInViewport()

  const { root, cards, filters } = catalog(page)
  const total = await cards.count()

  // Search by a service name, then a term that matches nothing.
  const firstCard = cards.first()
  const firstId = await firstCard.getAttribute("id")
  const name = (await firstCard.locator("h4, h3").first().innerText()).trim()
  const search = page.getByRole("searchbox", { name: "Search services" })
  await search.fill(name)
  await expect(root.locator(`#${firstId}`)).toBeVisible()
  await search.fill("zzzz nothing")
  await expect(page.getByText(/No services match/)).toBeVisible()
  await page.getByRole("button", { name: "Clear search" }).click()
  await expect(cards).toHaveCount(total)

  // The finder recommends services and links to their cards, clearing filters.
  await filters.getByRole("button").nth(1).click()
  const finder = page.locator("#service-finder")
  if ((await finder.count()) > 0) {
    const goal = finder.getByRole("button", { pressed: false }).last()
    await goal.click()
    const pick = finder.locator("[data-active] ol a").first()
    const target = await pick.getAttribute("href")
    await pick.click()
    await expect(page).toHaveURL(new RegExp(`${target}$`))
    await expect(page.locator(target!)).toBeInViewport()
    await expect(cards).toHaveCount(total)
  }

  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
  expect(errors).toEqual([])
})

test("services hero map and delivery process are interactive", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/services")

  // Choosing a capability on the hero map shows its services.
  const map = page.getByRole("group", { name: "Choose a capability" })
  const option = map.getByRole("button").last()
  await option.click()
  await expect(option).toHaveAttribute("aria-pressed", "true")
  const hero = page.getByRole("main").locator("section").first()
  const serviceLink = hero.locator("a[href^='#']").last()
  const anchor = await serviceLink.getAttribute("href")
  await serviceLink.click()
  await expect(page).toHaveURL(new RegExp(`${anchor}$`))

  // Process steps work as tabs, with arrow-key support.
  const steps = page.getByRole("tablist", { name: "Delivery steps" })
  await steps.getByRole("tab", { name: /Build/ }).click()
  await expect(page.getByRole("tabpanel")).toContainText("Weekly demos")
  await page.keyboard.press("ArrowRight")
  await expect(steps.getByRole("tab", { name: /Deploy/ })).toBeFocused()
  await expect(page.getByRole("tabpanel")).toContainText("Team training")
  await page.getByRole("button", { name: "Next: Improve" }).click()
  await expect(steps.getByRole("tab", { name: /Improve/ })).toHaveAttribute(
    "aria-selected",
    "true",
  )
})

test("icons are line icons drawn on the server, in the text colour", async ({
  page,
}) => {
  await page.goto("/services")
  // The interactive widgets show icons drawn on the server (ServiceIcon).
  for (const items of [
    page
      .getByRole("group", { name: "Choose a capability" })
      .getByRole("button"),
    page.getByRole("tablist", { name: "Delivery steps" }).getByRole("tab"),
  ]) {
    const count = await items.count()
    expect(count).toBeGreaterThan(0)
    await expect(items.locator("svg[stroke-width='1.7']")).toHaveCount(count)
  }
  const icons = page.getByRole("main").locator("svg[stroke-width='1.7']")
  expect(await icons.count()).toBeGreaterThan(0)
  for (const icon of await icons.all()) {
    await expect(icon).toHaveAttribute("stroke", "currentColor")
    await expect(icon).toHaveAttribute("fill", "none")
    await expect(icon).toHaveAttribute("aria-hidden", "true")
  }
  // Every mega-menu column has its icon, a little bolder.
  const columns = page.locator(".mcol")
  expect(await columns.count()).toBeGreaterThan(0)
  await expect(columns.locator(".mico svg[stroke-width='1.8']")).toHaveCount(
    await columns.count(),
  )
})
