import { expect, test } from "@playwright/test"

test("case studies are listed dynamically and link to their detail pages", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Case Studies", exact: true })
    .click()
  await expect(page).toHaveURL(/\/case-studies$/)

  await expect(page).toHaveTitle(/Case Studies/)
  await expect(
    page.getByRole("heading", { level: 1, name: /Real challenges/ }),
  ).toBeVisible()
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("[aria-current]"),
  ).toHaveText("Case studies")

  // Every study is a card in the same three-column grid.
  const cards = page.locator("#case-studies article")
  // The count comes from the API (or mock); the layout check needs four.
  await expect(cards.nth(3)).toBeVisible()
  // Three columns: cards 1-3 sit side by side and card 4 starts a new row.
  const boxes = await cards.evaluateAll((items) =>
    items.slice(0, 4).map((item) => {
      const { left, top } = item.getBoundingClientRect()
      return { left, top }
    }),
  )
  expect(boxes[1].left).toBeGreaterThan(boxes[0].left)
  expect(boxes[2].left).toBeGreaterThan(boxes[1].left)
  expect(boxes[3].left).toBe(boxes[0].left)
  expect(boxes[3].top).toBeGreaterThan(boxes[0].top)
  await expect(cards.first()).toContainText("Velora Commerce")
  await expect(cards.first()).toContainText("Demonstration project")
  // Listing details: industry and services as tags, delivery time, results.
  const tags = cards.first().getByRole("list", { name: "Project details" })
  await expect(tags.getByRole("listitem")).toHaveText([
    "E-commerce",
    "AI support agent",
    "WooCommerce",
  ])
  await expect(cards.first()).toContainText("10 weeks")
  await expect(cards.first()).toContainText(
    "A fictional WooCommerce retailer explores",
  )
  await expect(cards.first().locator("dt")).toHaveCount(2)
  await expect(cards.first().getByRole("link")).toHaveAttribute(
    "href",
    "/case-studies/velora",
  )

  await cards.first().getByRole("link").click()
  await expect(page).toHaveURL(/\/case-studies\/velora$/)
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /Faster support for routine store inquiries/,
    }),
  ).toBeVisible()
  expect(errors).toEqual([])
})

test("case study listing and detail fit mobile, tablet and desktop widths", async ({
  page,
}) => {
  for (const path of ["/case-studies", "/case-studies/velora"]) {
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width)
    }
  }
})

test("case study facts take a full row each on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/case-studies/velora")
  const facts = page.locator('dl[aria-label="Project facts"] > div')
  expect(await facts.count()).toBeGreaterThan(1)
  // Every fact starts at the same place and is as wide as the others, the
  // long ones too, so none shares its row.
  const boxes = await facts.evaluateAll((cells) =>
    cells.map((cell) => {
      const { left, width } = cell.getBoundingClientRect()
      return { left: Math.round(left), width: Math.round(width) }
    }),
  )
  for (const box of boxes) expect(box).toEqual(boxes[0])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  )
})
