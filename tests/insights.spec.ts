import { expect, test, type Page } from "@playwright/test"

/**
 * Insights come only from the API (GET /insights), so these tests work with
 * whatever is published: articles, or none yet. The article contract is
 * tested in tests/insightSchema.spec.ts.
 */

/** The slug of the first listed article, or undefined when none exist. */
async function firstArticle(page: Page): Promise<string | undefined> {
  await page.goto("/insights")
  const card = page.locator("#articles .post").first()
  if ((await card.count()) === 0) return undefined
  return (await card.getAttribute("href"))?.replace("/insights/", "")
}

test("header Insights link opens the insights page", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/")
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Insights", exact: true })
    .click()
  await expect(page).toHaveURL(/\/insights$/, { timeout: 15_000 })
  await expect(page).toHaveTitle(/Insights/)
  await expect(
    page.getByRole("heading", { level: 1, name: /Clear thinking/ }),
  ).toBeVisible()
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("[aria-current]"),
  ).toHaveText("Insights")

  // Either the published articles or a "coming soon" note.
  const cards = page.locator("#articles .post")
  if ((await cards.count()) === 0)
    await expect(page.locator("#articles [role=status]")).toContainText(
      "New articles are on the way",
    )
  else await expect(cards.first()).toBeVisible()
  expect(errors).toEqual([])
})

test("an article opens from its card, and unknown slugs are a 404", async ({
  page,
}) => {
  const slug = await firstArticle(page)
  if (slug) {
    await page.locator("#articles .post").first().click()
    await expect(page).toHaveURL(new RegExp(`/insights/${slug}$`), {
      timeout: 15_000,
    })
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(
      page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByRole("link", { name: "Insights" }),
    ).toHaveAttribute("href", "/insights")
  }
  const missing = await page.goto("/insights/not-a-real-article")
  expect(missing?.status()).toBe(404)
})

test("homepage shows featured insights only when there are some", async ({
  page,
}) => {
  await page.goto("/")
  const section = page.locator("#insights")
  if ((await section.count()) === 0) return
  await expect(section.locator(".post").first()).toHaveAttribute(
    "href",
    /^\/insights\/[a-z0-9-]+$/,
  )
  await expect(
    section.getByRole("link", { name: "Read all insights" }),
  ).toHaveAttribute("href", "/insights")
})

test("insights pages fit mobile, tablet and desktop widths", async ({
  page,
}) => {
  const slug = await firstArticle(page)
  for (const path of ["/insights", ...(slug ? [`/insights/${slug}`] : [])]) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width)
    }
  }
})

test("long insight excerpts are shortened on cards, whole on the article", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/insights")
  const card = page.locator("#articles .post", { hasText: "See more" }).first()
  test.skip((await card.count()) === 0, "No excerpt long enough to shorten")
  const shown = (await card.locator("p").innerText()).replace(
    /\s*See more$/,
    "",
  )
  expect(shown.endsWith("…")).toBe(true)
  const href = (await card.getAttribute("href"))!
  await page.goto(href)
  // The article shows the excerpt whole, starting with the card's text.
  const dek = (
    await page
      .locator("main p", { hasText: shown.slice(0, 40) })
      .first()
      .innerText()
  ).trim()
  expect(dek.startsWith(shown.slice(0, -1).trim())).toBe(true)
  expect(dek.length).toBeGreaterThan(shown.length)
})
