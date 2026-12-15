import { expect, test } from "@playwright/test"

test("Solutions menu links to the overview and to each solution page", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/")
  await page.getByRole("button", { name: "Solutions" }).hover()
  const panel = page.locator("#panel-solutions")
  await expect(
    panel.getByRole("link", { name: "AI for WooCommerce" }),
  ).toHaveAttribute("href", "/solutions/ai-for-woocommerce")
  await panel.getByRole("link", { name: "Explore all solutions" }).click()

  await expect(page).toHaveURL(/\/solutions$/, { timeout: 15_000 })
  await expect(page).toHaveTitle(/AI Solutions by Industry/)
  await expect(
    page.getByRole("heading", { level: 1, name: /Start with/ }),
  ).toBeVisible()
  // Every group uses the same tile grid; only the first adds "Not listed?".
  await expect(page.locator("#industries .ind")).toHaveCount(8)
  await expect(page.locator("#industries .ind.x")).toHaveCount(1)
  await expect(page.locator("#goals .ind")).toHaveCount(6)
  await expect(page.locator("#popular .ind")).toHaveCount(5)

  await page
    .locator("#goals")
    .getByRole("link", { name: /Automate customer support/ })
    .click()
  await expect(page).toHaveURL(/\/solutions\/automate-customer-support$/, {
    timeout: 15_000,
  })
  expect(errors).toEqual([])
})

test("solution page renders its sections, navigation and links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/solutions/ecommerce-retail")
  await expect(page).toHaveTitle(/E-commerce & Retail Solutions/)
  await expect(
    page.getByRole("heading", { level: 1, name: /Sell more/ }),
  ).toBeVisible()
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" })
  await expect(crumbs.locator("[aria-current]")).toHaveText(
    "E-commerce & Retail",
  )
  await expect(crumbs.getByRole("link", { name: "Solutions" })).toHaveAttribute(
    "href",
    "/solutions",
  )

  const subnav = page.getByRole("navigation", { name: "On this page" })
  for (const label of [
    "Challenges",
    "What we build",
    "Live demo",
    "How it works",
    "Results",
    "FAQ",
  ])
    await expect(subnav.getByRole("link", { name: label })).toBeVisible()

  await expect(page.locator("#challenges li")).toHaveCount(3)
  await expect(page.locator("#capabilities li")).toHaveCount(4)
  await expect(page.locator("#process ol > li")).toHaveCount(4)
  // Services the API catalog has; an unknown id is skipped.
  await expect(page.locator("#services a")).toHaveCount(2)
  await expect(
    page.locator("#services").getByRole("link", { name: /Shopping Assistant/ }),
  ).toHaveAttribute("href", "/services/ai-commerce#ai-shopping-assistant")
  await expect(page.locator("#faq details")).toHaveCount(3)

  const related = page.locator("section[aria-labelledby='related-title'] .ind")
  await expect(related).toHaveCount(3)
  await expect(related.first()).toHaveAttribute(
    "href",
    "/solutions/ai-for-woocommerce",
  )

  // A page without challenges hides that section and its nav link.
  await page.goto("/solutions/ai-lead-qualification")
  await expect(page.locator("#challenges")).toHaveCount(0)
  await expect(
    page
      .getByRole("navigation", { name: "On this page" })
      .getByRole("link", { name: "Challenges" }),
  ).toHaveCount(0)

  expect((await page.goto("/solutions/not-a-solution"))?.status()).toBe(404)
})

test("solution page demo plays and switches conversations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/solutions/ecommerce-retail")

  // The demo plays the first conversation when it scrolls into view.
  const demo = page.locator("#demo")
  await demo.scrollIntoViewIfNeeded()
  const log = demo.getByRole("log")
  await expect(log.locator("li").first()).toContainText("waterproof jacket")
  await expect(demo.getByText("Added to basket")).toBeVisible({
    timeout: 15_000,
  })
  const order = demo.getByRole("tab", { name: /Where is my order/ })
  await order.click()
  await expect(order).toHaveAttribute("aria-selected", "true")
  await expect(log.locator("li").first()).toContainText("#48213")

  await expect(
    page.getByRole("region", { name: "Client feedback" }).getByText("68%"),
  ).toBeVisible()

  // A page without a demo or quote hides both.
  await page.goto("/solutions/saas-startups")
  await expect(page.locator("#demo")).toHaveCount(0)
  await expect(
    page.getByRole("region", { name: "Client feedback" }),
  ).toHaveCount(0)
})

test("homepage industry and goal cards open solution pages", async ({
  page,
}) => {
  await page.goto("/")
  await expect(page.locator("#industries .ind").first()).toHaveAttribute(
    "href",
    "/solutions/ecommerce-retail",
  )
  await expect(page.locator("#goals .goal").first()).toHaveAttribute(
    "href",
    "/solutions/lead-generation",
  )
})

test("solution pages fit mobile, tablet and desktop widths", async ({
  page,
}) => {
  for (const path of ["/solutions", "/solutions/home-field-services"]) {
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
