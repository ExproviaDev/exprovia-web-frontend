import { expect, test } from "@playwright/test"

test("header Insights link opens the insights page, which filters articles", async ({
  page,
}) => {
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

  const cards = page.locator("#articles .post:visible")
  await expect(cards).toHaveCount(6)
  await expect(page.getByText("Showing 6 articles")).toBeVisible()

  const filters = page.getByRole("group", { name: "Filter articles by topic" })
  await filters.getByRole("button", { name: /Security/ }).click()
  await expect(cards).toHaveCount(1)
  await expect(cards.first()).toContainText("Keeping your data safe")
  await expect(page.getByText("Showing 1 article in Security")).toBeVisible()
  await filters.getByRole("button", { name: /All articles/ }).click()
  await expect(cards).toHaveCount(6)

  // The featured article opens its page.
  await page
    .getByRole("link", { name: /AI chatbot vs AI agent/ })
    .first()
    .click()
  await expect(page).toHaveURL(/\/insights\/ai-chatbot-vs-ai-agent$/, {
    timeout: 15_000,
  })
  await expect(
    page.getByRole("heading", { level: 1, name: /AI chatbot vs AI agent/ }),
  ).toBeVisible()
  expect(errors).toEqual([])
})

test("article page has a table of contents, takeaways and related reading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/insights/workwise-hr-platform")
  await expect(page).toHaveTitle(/From spreadsheets to an AI-ready HR platform/)
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" })
  await expect(crumbs.getByRole("link", { name: "Insights" })).toHaveAttribute(
    "href",
    "/insights",
  )

  const toc = page.getByRole("navigation", { name: "On this page" })
  await expect(toc.getByRole("link")).toHaveCount(4)
  await toc.getByRole("link", { name: "The results" }).click()
  await expect(page).toHaveURL(/#the-results$/)
  await expect(
    page.getByRole("heading", { level: 2, name: "The results" }),
  ).toBeInViewport()

  await expect(
    page.getByRole("heading", { name: "Key takeaways" }),
  ).toBeVisible()
  const related = page.locator("section[aria-labelledby='related-title'] .post")
  await expect(related).toHaveCount(3)
  await expect(related.first()).toHaveAttribute(
    "href",
    "/insights/admin-tasks-to-automate",
  )

  const missing = await page.goto("/insights/not-a-real-article")
  expect(missing?.status()).toBe(404)
})

test("homepage insight cards link to their articles", async ({ page }) => {
  await page.goto("/")
  const cards = page.locator("#insights .post")
  await expect(cards).toHaveCount(6)
  await expect(cards.first()).toHaveAttribute(
    "href",
    "/insights/ai-chatbot-vs-ai-agent",
  )
  await expect(
    page.locator("#insights").getByRole("link", { name: "Read all insights" }),
  ).toHaveAttribute("href", "/insights")
})

test("insights pages fit mobile, tablet and desktop widths", async ({
  page,
}) => {
  for (const path of ["/insights", "/insights/ai-chatbot-vs-ai-agent"]) {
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
