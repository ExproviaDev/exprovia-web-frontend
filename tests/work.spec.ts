import { expect, test } from "@playwright/test"

test("header Work link opens the work page, which filters projects", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/")
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Work", exact: true })
    .click()
  await expect(page).toHaveURL(/\/work$/)
  await expect(page).toHaveTitle(/Our Work/)
  await expect(
    page.getByRole("heading", { level: 1, name: /Real systems/ }),
  ).toBeVisible()
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("[aria-current]"),
  ).toHaveText("Work")

  const cards = page.locator("#projects article:visible")
  await expect(cards).toHaveCount(6)
  await expect(page.getByText("Showing 6 projects")).toBeVisible()

  const filters = page.getByRole("group", {
    name: "Filter projects by capability",
  })
  await filters.getByRole("button", { name: /Mobile apps/ }).click()
  await expect(cards).toHaveCount(1)
  await expect(cards.first()).toContainText("FixFlow")
  await expect(page.getByText("Showing 1 project in Mobile apps")).toBeVisible()

  await filters.getByRole("button", { name: /AI agents/ }).click()
  await expect(cards).toHaveCount(5)
  await filters.getByRole("button", { name: /All projects/ }).click()
  await expect(cards).toHaveCount(6)

  // The deep dive links to the published case study.
  await expect(
    page
      .locator("#case-study")
      .getByRole("link", { name: /Read the case study/ }),
  ).toHaveAttribute("href", "/case-studies/velora")
  await expect(page.locator("#case-study")).toContainText(
    "Demonstration project",
  )

  // The homepage grid links here.
  await page.goto("/")
  await expect(
    page.locator("#work").getByRole("link", { name: "Explore all our work" }),
  ).toHaveAttribute("href", "/work")
  await expect(page.locator("#work .case")).toHaveCount(6)
  expect(errors).toEqual([])
})

test("work page fits mobile, tablet and desktop widths", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/work")
  await expect(
    page.getByRole("heading", { level: 1, name: /Real systems/ }),
  ).toBeVisible()

  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }

  await page.setViewportSize({ width: 390, height: 844 })
  await page
    .getByRole("group", { name: "Filter projects by capability" })
    .getByRole("button", { name: /E-commerce/ })
    .click()
  await expect(page.locator("#projects article:visible")).toHaveCount(1)
})

test("work hero explorer switches projects by click, keyboard and autoplay", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/work")
  const tabs = page.getByRole("tablist", { name: "Featured projects" })
  const selected = tabs.getByRole("tab", { selected: true })
  await expect(tabs.getByRole("tab")).toHaveCount(4)
  await expect(selected).toHaveText("Workwise")
  await expect(page.getByRole("tabpanel")).toContainText("HR platform")

  await tabs.getByRole("tab", { name: "Examly" }).click()
  await expect(selected).toHaveText("Examly")
  await expect(page.getByRole("tabpanel")).toContainText("12,000")

  await page.keyboard.press("ArrowRight")
  await expect(selected).toHaveText("Lumora")
  await expect(selected).toBeFocused()

  // Autoplay runs only without reduced motion, and pauses on hover and focus.
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/work")
  await page.mouse.move(5, 890)
  await expect(selected).toHaveText("FixFlow", { timeout: 9_000 })
})
