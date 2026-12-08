import { expect, test } from "@playwright/test"

test("header Company link opens the company page", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/")
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Company", exact: true })
    .click()
  await expect(page).toHaveURL(/\/company$/)
  await expect(page).toHaveTitle(/About Exprovia/)
  await expect(
    page.getByRole("heading", { level: 1, name: /We build AI/ }),
  ).toBeVisible()
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("[aria-current]"),
  ).toHaveText("Company")

  await expect(page.locator("#principles li")).toHaveCount(6)
  await expect(page.locator("#engagement .model")).toHaveCount(6)
  await expect(
    page.getByRole("list", { name: "Client countries" }).getByRole("listitem"),
  ).toHaveCount(5)

  // Capabilities link to their place in the services catalog.
  await page
    .locator("#mission")
    .getByRole("link", { name: /AI Commerce/ })
    .click()
  await expect(page).toHaveURL(/\/services#ai-commerce$/)

  // The footer links here too.
  await page.goto("/")
  await expect(
    page.getByRole("link", { name: "About Exprovia" }),
  ).toHaveAttribute("href", "/company")
  expect(errors).toEqual([])
})

test("company page fits mobile, tablet and desktop widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/company")
  await expect(
    page.getByRole("heading", { level: 1, name: /We build AI/ }),
  ).toBeVisible()
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})
