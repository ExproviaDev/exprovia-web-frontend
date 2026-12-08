import { expect, test } from "@playwright/test"
import { reviewThemes, reviews } from "../src/mocks/reviews.mock"

test("review theme excerpts quote their reviews word for word", () => {
  for (const theme of reviewThemes) {
    const review = reviews.find(({ id }) => id === theme.reviewId)
    expect(review, theme.reviewId).toBeDefined()
    expect(review!.quote).toContain(theme.excerpt)
  }
})

test("View all reviews opens the reviews page", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/")
  await expect(page.locator("#reviews figure")).toHaveCount(6)
  // Client navigation can take a few seconds when many tests share the
  // server, so wait for it instead of clicking again (which would restart it).
  const viewAll = page.getByRole("link", { name: "View all reviews" })
  await expect(viewAll).toHaveAttribute("href", "/reviews")
  await viewAll.click()
  await expect(page).toHaveURL(/\/reviews$/, { timeout: 15_000 })
  await expect(page).toHaveTitle(/Client Reviews/)
  await expect(
    page.getByRole("heading", { level: 1, name: /our word for it/ }),
  ).toBeVisible()
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("[aria-current]"),
  ).toHaveText("Reviews")

  await expect(page.locator("#all-reviews figure")).toHaveCount(6)
  await expect(
    page.getByRole("heading", { name: "Why teams keep coming back." }),
  ).toBeVisible()
  await expect(
    page.getByRole("list", { name: "Client countries" }).getByRole("listitem"),
  ).toHaveCount(5)
  await expect(
    page.getByRole("link", { name: /Our work/ }).last(),
  ).toHaveAttribute("href", "/work")
  expect(errors).toEqual([])
})

test("footer rating links to the reviews page", async ({ page }) => {
  await page.goto("/")
  await expect(
    page
      .getByRole("contentinfo")
      .getByRole("link", { name: /client reviews/i })
      .first(),
  ).toHaveAttribute("href", "/reviews")
})

test("reviews page fits mobile, tablet and desktop widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/reviews")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})

test("client map highlights a country from its pin or the list", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/reviews")
  const map = page.locator("#clients-map")
  await expect(
    map.getByRole("heading", { name: "Trusted in 5 countries." }),
  ).toBeVisible()

  const list = map.getByRole("list", { name: "Clients by country" })
  await expect(list.getByRole("button")).toHaveCount(5)
  await expect(
    list.getByRole("button", { name: /United Kingdom/ }),
  ).toHaveAttribute("aria-pressed", "true")

  // A pin selects its country in the list.
  await map.getByRole("button", { name: /^Germany: \d+ clients$/ }).click()
  await expect(list.getByRole("button", { name: /Germany/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await expect(map.getByText(/^Germany: \d+ clients/)).toBeAttached()

  // Keyboard focus on a list entry selects its pin.
  await list.getByRole("button", { name: /Australia/ }).focus()
  await expect(
    map.getByRole("button", { name: /^Australia: \d+ clients$/ }),
  ).toHaveAttribute("aria-pressed", "true")
  await expect(map.getByText("Sample figures")).toBeVisible()
  expect(errors).toEqual([])
})
