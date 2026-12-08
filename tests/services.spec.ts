import { expect, test } from "@playwright/test"

test("service overview shows every capability and links to chatbot details", async ({
  page,
}) => {
  await page.goto("/services")
  await expect(
    page.getByRole("heading", { level: 1, name: /Build smarter/ }),
  ).toBeVisible()
  await expect(page.locator("#capabilities section[id]")).toHaveCount(6)

  await page
    .getByRole("group", { name: "Filter by capability" })
    .getByRole("button", { name: /AI Web & Product/ })
    .click()
  await expect(page.locator("#capabilities section[id]:visible")).toHaveCount(1)
  await expect(
    page.getByText("Showing 5 services in 1 capability"),
  ).toBeVisible()

  await page
    .getByRole("group", { name: "Filter by capability" })
    .getByRole("button", { name: /All services/ })
    .click()
  await page.getByRole("link", { name: /Explore AI Chatbots/ }).click()
  await expect(page).toHaveURL(/\/services\/ai-chatbots$/)
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /AI chatbots that know your business/,
    }),
  ).toBeVisible()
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
  await page
    .getByRole("group", { name: "Filter by capability" })
    .getByRole("button", { name: /AI Growth & Search/ })
    .click()
  await expect(page.locator("#capabilities section[id]:visible")).toHaveCount(1)
})

test("services catalog lists every service and filters, searches and deep-links", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  // Mega menu links open the matching card on /services.
  await page.goto("/")
  await page.getByRole("button", { name: "Services", exact: true }).hover()
  await page
    .locator("#panel-services")
    .getByRole("link", { name: "AI Commerce", exact: true })
    .click()
  await expect(page).toHaveURL(/\/services#ai-commerce$/)
  await expect(page.locator("#ai-commerce")).toBeInViewport()

  const catalog = page.locator("#capabilities")
  const cards = catalog.locator("li[id]:visible")
  await expect(cards).toHaveCount(30)
  await expect(
    page.getByText("Showing 30 services in 6 capabilities"),
  ).toBeVisible()

  // Filter by capability.
  const filters = page.getByRole("group", { name: "Filter by capability" })
  await filters.getByRole("button", { name: /AI Commerce/ }).click()
  await expect(cards).toHaveCount(5)
  await expect(
    page.getByText("Showing 5 services in 1 capability"),
  ).toBeVisible()

  // Search across all capabilities.
  await filters.getByRole("button", { name: /All services/ }).click()
  await page.getByRole("searchbox", { name: "Search services" }).fill("ocr")
  await expect(cards).toHaveCount(1)
  await expect(catalog.locator("#document-processing")).toBeVisible()
  await page
    .getByRole("searchbox", { name: "Search services" })
    .fill("zzzz nothing")
  await expect(page.getByText(/No services match/)).toBeVisible()
  await page.getByRole("button", { name: "Clear search" }).click()
  await expect(cards).toHaveCount(30)

  // The finder recommends services and links to their cards, clearing filters.
  await filters.getByRole("button", { name: /AI Commerce/ }).click()
  await page.getByRole("button", { name: "Save team time" }).click()
  await page.getByRole("link", { name: /Workflow Automation/ }).click()
  await expect(page).toHaveURL(/#workflow-automation$/)
  await expect(page.locator("#workflow-automation")).toBeInViewport()
  await expect(cards).toHaveCount(30)

  // The published service links to its own page.
  await expect(
    catalog.getByRole("link", { name: /Explore AI Chatbots/ }),
  ).toHaveAttribute("href", "/services/ai-chatbots")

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
  const integrations = map.getByRole("button", { name: "Integrations" })
  await integrations.click()
  await expect(integrations).toHaveAttribute("aria-pressed", "true")
  const hero = page.getByRole("main").locator("section").first()
  await expect(hero.getByText("AI Integration & Data")).toBeVisible()
  await hero.getByRole("link", { name: "MCP Servers & Tools" }).click()
  await expect(page).toHaveURL(/#mcp-servers-tools$/)

  // The finder shows a hint on each goal card.
  await expect(
    page.getByRole("button", { name: /Save team time/ }),
  ).toContainText("Workflows, documents and CRM sync")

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
