import { expect, test, type Page } from "@playwright/test"

/**
 * /services is built from GET /service-categories, so
 * these tests read the categories and services from the page instead of
 * expecting fixed names and counts. The mapping itself is tested in
 * tests/serviceCategories.spec.ts.
 *
 * The hierarchy: /services shows a card per category, each card opens
 * /services/<category>, which lists that category's services, and a
 * published service opens /services/<category>/<service>.
 */

/** The category cards on /services. */
const categoryCards = (page: Page) =>
  page.locator("#capabilities li[id]:visible")

/** The service cards on a category page. */
const serviceCards = (page: Page) =>
  page.locator("#category-services li[id]:visible")

async function expectNoOverflow(page: Page) {
  const widths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
    // the hero clips what overflows it, so check its text and buttons too
    hero: Math.max(
      ...[
        ...document.querySelectorAll(
          "main > section:first-of-type :is(p, h1, a)",
        ),
      ].map((el) => el.getBoundingClientRect().right),
    ),
  }))
  expect(widths.document).toBeLessThanOrEqual(widths.viewport)
  expect(widths.hero).toBeLessThanOrEqual(widths.viewport)
}

test("service overview shows a card for every category", async ({ page }) => {
  await page.goto("/services")
  await expect(
    page.getByRole("heading", { level: 1, name: /Build smarter/ }),
  ).toBeVisible()
  const cards = categoryCards(page)
  const count = await cards.count()
  expect(count).toBeGreaterThan(0)
  // The hero counts match the catalog.
  await expect(page.locator("dl").first()).toContainText(`${count}`)
  // Each card has one link, to its category page.
  for (const card of await cards.all()) {
    const id = await card.getAttribute("id")
    const links = card.getByRole("link")
    await expect(links).toHaveCount(1)
    await expect(links).toHaveAttribute("href", `/services/${id}`)
  }
})

test("services go from category card to category page to service page", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/services")

  // The whole card is clickable, not only its heading.
  const categories = await categoryCards(page).count()
  const card = categoryCards(page).first()
  const id = await card.getAttribute("id")
  const title = (await card.locator("h3").innerText()).trim()
  await card.click({ position: { x: 24, y: 24 } })
  await expect(page).toHaveURL(new RegExp(`/services/${id}$`))
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title)
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" })
  await expect(crumbs.locator("[aria-current]")).toHaveText(title)

  // Every service is listed: a published one links to its page; the others
  // say they are coming soon and offer a conversation instead.
  const services = serviceCards(page)
  const count = await services.count()
  expect(count).toBeGreaterThan(0)
  await expect(page.locator("#category-services-title")).toContainText(
    `${count}`,
  )
  let published: string | null = null
  for (const service of await services.all()) {
    const link = service.locator("h3 a")
    if ((await link.count()) > 0) {
      published ??= await link.getAttribute("href")
      await expect(service.getByText("Coming soon")).toHaveCount(0)
    } else {
      await expect(service.getByText("Coming soon")).toBeVisible()
      await expect(
        service.getByRole("link", { name: /Ask about this service/ }),
      ).toBeVisible()
    }
  }

  // The other categories link to their own pages, not to this one.
  const others = page
    .locator("section[aria-labelledby='other-categories-title']")
    .locator("ul a")
  await expect(others).toHaveCount(categories - 1)
  for (const other of await others.all())
    expect(await other.getAttribute("href")).not.toBe(`/services/${id}`)

  // A published service opens its page, whose breadcrumb names the category.
  if (published) {
    await page.locator(`#category-services a[href='${published}']`).click()
    await expect(page).toHaveURL(new RegExp(`${published}$`))
    const serviceCrumbs = page.getByRole("navigation", { name: "Breadcrumb" })
    await expect(
      serviceCrumbs.getByRole("link", { name: title }),
    ).toHaveAttribute("href", `/services/${id}`)
    await serviceCrumbs.getByRole("link", { name: title }).click()
    await expect(page).toHaveURL(new RegExp(`/services/${id}$`))
  }
  expect(errors).toEqual([])
})

test("an unknown service category or service is a 404", async ({ page }) => {
  for (const path of [
    "/services/not-a-category",
    "/services/ai-agents/not-a-service",
  ])
    expect((await page.goto(path))?.status(), path).toBe(404)
})

test("old service URLs move to the category URLs", async ({ request }) => {
  for (const [from, to] of [
    // The old category URL.
    ["/services/category/ai-web-product", "/services/ai-web-product"],
    // A service without its category, or under another one.
    ["/services/ai-chatbots", "/services/ai-agents/ai-chatbots"],
    ["/services/ai-web-product/ai-chatbots", "/services/ai-agents/ai-chatbots"],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect(response.status(), from).toBe(308)
    // Next.js may repeat the header; every copy names the new URL.
    const locations = response
      .headersArray()
      .filter(({ name }) => name.toLowerCase() === "location")
      .map(({ value }) => new URL(value, "http://site.test").pathname)
    expect(locations.length, from).toBeGreaterThan(0)
    expect(new Set(locations), from).toEqual(new Set([to]))
  }
  const page = await request.get("/services/ai-agents/ai-chatbots")
  expect(page.status()).toBe(200)
})

test("service overview and category pages fit a narrow mobile viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/services")
  await expect(
    page.getByRole("heading", { level: 1, name: /Build smarter/ }),
  ).toBeVisible()
  await expectNoOverflow(page)
  const card = categoryCards(page).first()
  const id = await card.getAttribute("id")
  await card.locator("h3 a").click()
  await expect(page).toHaveURL(new RegExp(`/services/${id}$`))
  await expectNoOverflow(page)
  // Cards stack in one column.
  const services = serviceCards(page)
  if ((await services.count()) > 1) {
    const [a, b] = await Promise.all([
      services.nth(0).boundingBox(),
      services.nth(1).boundingBox(),
    ])
    expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1)
  }
})

test("the finder and the mega menu open category and service pages", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  // A mega menu column opens its category page.
  await page.goto("/")
  await page.getByRole("button", { name: "Services menu" }).hover()
  const column = page.locator("#panel-services h3 a").first()
  const columnHref = await column.getAttribute("href")
  expect(columnHref).toMatch(/^\/services(\/[a-z0-9-]+)?$/)
  await column.click()
  await expect(page).toHaveURL(new RegExp(`${columnHref}$`))
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()

  // The finder recommends services: each opens its page, or its card on its
  // category page.
  await page.goto("/services")
  const finder = page.locator("#service-finder")
  if ((await finder.count()) > 0) {
    await finder.getByRole("button", { pressed: false }).last().click()
    const picks = finder.locator("[data-active] ol a")
    expect(await picks.count()).toBeGreaterThan(0)
    for (const pick of await picks.all())
      expect(await pick.getAttribute("href")).toMatch(
        /^\/services\/[a-z0-9-]+(#[a-z0-9-]+|\/[a-z0-9-]+)$/,
      )
    const target = page.locator("#service-finder [data-active] ol a[href*='#']")
    if ((await target.count()) > 0) {
      const href = (await target.first().getAttribute("href"))!
      await target.first().click()
      await expect(page).toHaveURL(new RegExp(`${href}$`))
      await expect(page.locator(href.slice(href.indexOf("#")))).toBeInViewport()
    }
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

  // Choosing a capability on the hero map shows its services and links to
  // its category page.
  const map = page.getByRole("group", { name: "Choose a capability" })
  const option = map.getByRole("button").last()
  await option.click()
  await expect(option).toHaveAttribute("aria-pressed", "true")
  const hero = page.getByRole("main").locator("section").first()
  const explore = hero.getByRole("link", { name: "Explore", exact: true })
  const href = await explore.getAttribute("href")
  expect(href).toMatch(/^\/services\/[a-z0-9-]+$/)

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

  // The hero map's Explore link opens the category page.
  await explore.click()
  await expect(page).toHaveURL(new RegExp(`${href}$`))
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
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

test("a category page shows its Overview below the hero, when it has one", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  // The categories come from the API: find one with an Overview.
  await page.goto("/services")
  const ids = await categoryCards(page).evaluateAll((cards) =>
    cards.map((card) => card.id),
  )
  let found = false
  for (const id of ids) {
    await page.goto(`/services/${id}`)
    if ((await page.locator("#overview").count()) > 0) {
      found = true
      break
    }
    // Without details there is no empty section.
    await expect(page.locator("#overview-title")).toHaveCount(0)
  }
  test.skip(!found, "No category has an Overview")

  const overview = page.locator("#overview")
  await expect(
    overview.getByRole("heading", { level: 2, name: /\S/ }),
  ).toBeVisible()
  // It sits between the hero and the list of services.
  const order = await page.evaluate(() => {
    const sections = Array.from(document.querySelectorAll("main > section"))
    return sections.map((section) => section.id)
  })
  expect(order.indexOf("overview")).toBe(1)
  expect(order.indexOf("category-services")).toBe(2)

  // Wide screens: the heading column stays in view while the rest scrolls.
  const aside = overview.locator(":scope > .wrap > div > div").first()
  expect(await aside.evaluate((el) => getComputedStyle(el).position)).toBe(
    "sticky",
  )
  const room = await overview.evaluate((section) => {
    const [aside, main] = section.querySelectorAll(":scope > .wrap > div > div")
    return (
      main.getBoundingClientRect().height - aside.getBoundingClientRect().height
    )
  })
  if (room > 300) {
    await page.evaluate(() => {
      const top = document
        .getElementById("overview")!
        .getBoundingClientRect().top
      window.scrollBy(0, top + 300)
    })
    await expect
      .poll(async () => Math.round((await aside.boundingBox())!.y))
      .toBe(120)
  }

  // Mobile: one column, nothing wider than the screen.
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(overview).toBeVisible()
  expect(await aside.evaluate((el) => getComputedStyle(el).position)).toBe(
    "static",
  )
  await expectNoOverflow(page)
  expect(errors).toEqual([])
})
