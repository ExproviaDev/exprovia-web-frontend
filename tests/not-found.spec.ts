import { expect, test } from "@playwright/test"

test("404 page shows the missing path and helpful destinations", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  const response = await page.goto("/this-page-does-not-exist")
  expect(response?.status()).toBe(404)
  await expect(page).toHaveTitle(/Page not found/)
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]').first(),
  ).toBeAttached()
  await expect(
    page.getByRole("heading", { level: 1, name: /wrong turn/ }),
  ).toBeVisible()
  await expect(page.getByText("/this-page-does-not-exist")).toBeVisible()

  // The shared header and footer are still available.
  await expect(
    page.getByRole("navigation", { name: "Main", exact: true }),
  ).toBeVisible()

  const destinations = page.locator("section[aria-labelledby='nf-links-title']")
  await expect(destinations.locator("ul.g3 a")).toHaveCount(6)
  await expect(
    destinations.getByRole("link", { name: /Insights/ }).first(),
  ).toHaveAttribute("href", "/insights")

  // The AI button opens the site chat instead of navigating away.
  await page.getByRole("link", { name: "Ask our AI" }).click()
  await expect(page).toHaveURL(/\/this-page-does-not-exist$/)
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")

  await page.getByRole("link", { name: /Back to homepage/ }).click()
  await expect(page).toHaveURL(/\/$/, { timeout: 15_000 })
  expect(errors).toEqual([])
})

test("unpublished article slugs use the same 404 page", async ({ page }) => {
  const response = await page.goto("/insights/not-a-real-article")
  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole("heading", { level: 1, name: /wrong turn/ }),
  ).toBeVisible()
})

test("404 page fits mobile, tablet and desktop widths", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/missing/a-very-long-path-that-should-not-overflow-the-bar")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})
