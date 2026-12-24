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
  await expect(page).toHaveTitle(
    "AI, Web and App Guides for Business | Exprovia",
  )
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
  await expect(section.locator("article a").first()).toHaveAttribute(
    "href",
    /^\/insights\/[a-z0-9-]+$/,
  )
  await expect(
    section.getByRole("link", { name: "View all insights" }),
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

test("article text shows italic, bold italic, struck and code marks", async ({
  page,
}) => {
  const response = await page.goto("/insights/ai-agent-development-process")
  test.skip(response?.status() !== 200, "The test article is not published")
  const prose = page.locator("article").filter({ has: page.locator("p") })
  const first = prose.locator("p").first()
  // The marks are in the saved test article (tests/fixtures), not live text.
  test.skip(
    !(await first.textContent())?.includes("2 * 3 * 4"),
    "Not the test article",
  )
  await expect(first.locator("em").first()).toHaveText("model")
  await expect(first.locator("strong > em")).toHaveText("tools")
  await expect(first.locator("code")).toHaveText("context")
  await expect(first.locator("del")).toHaveText("not guesswork")
  // A lone asterisk is plain text, and no mark is left on the page.
  await expect(first).toContainText("2 * 3 * 4 stays plain text")
  await expect(first).not.toContainText("~~")
  await expect(first).not.toContainText("`")
  // Callouts, table cells and FAQ answers read the same marks.
  await expect(page.locator("em", { hasText: "safe fallback" })).toBeVisible()
  await expect(page.locator("td em", { hasText: "task" })).toBeVisible()
  await expect(page.locator("del", { hasText: "unbounded" })).toHaveCount(1)
  // Structured data carries the FAQ answer without marks.
  const data = await page
    .locator("script[type='application/ld+json']")
    .allTextContents()
  const faq = data.find((text) => text.includes("FAQPage"))
  if (faq) {
    expect(faq).toContain("unbounded bounded tools to complete a task.")
    expect(faq).not.toMatch(/~~|`/)
  }
})

test("the insights list loads a page at a time, and topics start over", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  // The site key never reaches the browser.
  const keyed: string[] = []
  page.on("request", (request) => {
    if (request.headers()["x-site-key"]) keyed.push(request.url())
  })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/insights")
  const cards = page.locator("#articles .post")
  test.skip((await cards.count()) === 0, "No articles are published")
  const status = page.locator("#articles [aria-live]").first()
  const total = Number(
    (
      await page.locator("#articles button[aria-pressed=true] span").innerText()
    ).trim(),
  )
  // The first page is twelve cards (or every article, when fewer).
  await expect(cards).toHaveCount(Math.min(12, total))
  await expect(status).toContainText(
    `Showing ${Math.min(12, total)} of ${total}`,
  )
  // The article the hero features is not listed a second time.
  const featured = await page.locator("#featured-title a").getAttribute("href")
  await expect(page.locator(`#articles .post[href="${featured}"]`)).toHaveCount(
    0,
  )

  const more = page.getByRole("button", { name: "Load more articles" })
  if (total > 12) {
    await more.click()
    await expect(cards).toHaveCount(Math.min(24, total))
    // No card twice, and focus moves to the first new one.
    const hrefs = await cards.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href")),
    )
    expect(new Set(hrefs).size).toBe(hrefs.length)
    await expect(page.locator("#articles li[data-slug]").nth(12)).toBeFocused()
  } else {
    await expect(more).toHaveCount(0)
  }

  // A topic starts from its own first page, with only its articles.
  const chips = page.getByRole("group", { name: "Filter articles by topic" })
  const unpressed = chips.getByRole("button", { pressed: false }).first()
  if ((await unpressed.count()) > 0) {
    const label = (await unpressed.innerText()).replace(/\s*\d+$/, "").trim()
    const count = Number(await unpressed.locator("span").innerText())
    // Found by its name, so it is the same chip once pressed.
    const topic = chips.getByRole("button", { name: label })
    await topic.click()
    await expect(topic).toHaveAttribute("aria-pressed", "true")
    await expect(status).toContainText(
      `Showing ${Math.min(12, count)} of ${count}`,
    )
    await expect(status).toContainText(`in ${label}`)
    await expect(cards).toHaveCount(Math.min(12, count))
    // Back to all articles: the list loaded before comes back at once.
    await page.getByRole("button", { name: /^All articles/ }).click()
    await expect(cards).toHaveCount(Math.min(total > 12 ? 24 : 12, total))
  }
  expect(keyed).toEqual([])
  expect(errors).toEqual([])
})

test("the insights page route checks what it is sent", async ({ request }) => {
  const bad = await request.get("/api/insights?category=Not%20a%20topic")
  expect(bad.status()).toBe(400)
  const first = await request.get("/api/insights")
  expect(first.ok()).toBe(true)
  const { data } = (await first.json()) as {
    data: { items: { slug: string }[]; nextCursor: string | null }
  }
  expect(data.items.length).toBeLessThanOrEqual(12)
  if (data.nextCursor) {
    const next = await request.get(
      `/api/insights?cursor=${encodeURIComponent(data.nextCursor)}`,
    )
    const page2 = (await next.json()) as {
      data: { items: { slug: string }[] }
    }
    const firstSlugs = new Set(data.items.map(({ slug }) => slug))
    expect(page2.data.items.some(({ slug }) => firstSlugs.has(slug))).toBe(
      false,
    )
  }
  // The answer never carries the key.
  expect(await first.text()).not.toContain("test-site-key")
})
