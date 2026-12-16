import { expect, test } from "@playwright/test"
import { z } from "zod"
import { reviewThemes } from "../src/content/reviews"
import { apiEnvelope } from "../src/schemas/apiEnvelope"
import { reviewSchema } from "../src/schemas/review.schema"
import { toReviewSummary } from "../src/utils/reviewSummary"
import { shortenText } from "../src/utils/shortenText"
import reviewList from "./fixtures/reviews.all.json" with { type: "json" }

/** The reviews the fixture API serves for GET /reviews. */
const reviews = reviewList.data

test.describe("review summary from GET /reviews/summary", () => {
  test("shows the average to one decimal and the count", () => {
    expect(toReviewSummary({ average: 4.7, count: 12 })).toEqual({
      average: "4.7",
      count: "12",
    })
    expect(toReviewSummary({ average: 5, count: 1 })).toEqual({
      average: "5.0",
      count: "1",
    })
  })

  test("is hidden without reviews or with an invalid answer", () => {
    expect(toReviewSummary({ average: null, count: 0 })).toBeNull()
    expect(toReviewSummary({ average: 4.5, count: 0 })).toBeNull()
    for (const invalid of [
      null,
      {},
      { average: "4.7", count: 12 },
      { average: 7, count: 12 },
      { average: 4.7, count: -1 },
      { average: 4.7, count: 1.5 },
    ])
      expect(toReviewSummary(invalid), JSON.stringify(invalid)).toBeNull()
  })
})

test("the API example reviews parse, ids and extra fields included", () => {
  const response = {
    success: true,
    data: [
      {
        id: "6f1c9a4e-2b7d-4c1a-9e3f-1a2b3c4d5e6f",
        name: "Demo Retail Founder",
        project: "AI support chatbot",
        quote: "Clear updates every week.",
        rating: 5,
        avatarUrl: "https://res.cloudinary.com/demo/image/upload/client.png",
        tone: "p",
        color: "#5B3DF5",
        featured: true,
      },
      {
        id: "0b6d1f0e-8c2a-4e4f-9d6b-7a1c2e3f4a5b",
        name: "Demo SaaS CTO",
        project: null,
        quote: "A complex integration handled with care.",
        rating: 4,
        avatarUrl: null,
        tone: null,
        color: null,
        featured: false,
      },
    ],
  }
  const { data } = apiEnvelope(z.array(reviewSchema)).parse(response)
  expect(data[0]).toMatchObject({ tone: "p", featured: true })
  expect(data[1]).toMatchObject({
    project: undefined,
    avatarUrl: undefined,
    tone: undefined,
    featured: false,
  })
})

test("the homepage and /reviews show the review summary", async ({ page }) => {
  // The figures in tests/fixtures/reviews.summary.json.
  await page.goto("/")
  await expect(page.locator("#reviews .lede")).toHaveText(
    "A 4.9 average rating across 593 verified reviews.",
  )
  // The hero and the footer use them too.
  await expect(
    page.getByRole("link", { name: "from 593 client reviews", exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole("contentinfo").getByRole("link", {
      name: "4.9 average from 593 client reviews",
    }),
  ).toBeVisible()
  await page.goto("/reviews")
  await expect(page.locator("meta[name=description]")).toHaveAttribute(
    "content",
    /a 4\.9 average from 593 reviews\.$/,
  )
})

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
    page.getByRole("link", { name: /Our services/ }).last(),
  ).toHaveAttribute("href", "/services")
  expect(errors).toEqual([])
})

test.describe("shortened review quotes", () => {
  const long =
    "Working with this team was an outstanding experience from start to finish. They exceeded my expectations in every aspect of the project, and communication was always clear."

  test("a short quote, or one only a little over, is shown whole", () => {
    expect(shortenText("Great work.", 170)).toBeNull()
    expect(shortenText("a".repeat(190), 170)).toBeNull()
  })

  test("a long quote is cut at a word, with an ellipsis", () => {
    const short = shortenText(long, 80)!
    expect(short.endsWith("…")).toBe(true)
    expect(short.length).toBeLessThanOrEqual(81)
    // Whole words only, without trailing punctuation before the ellipsis.
    expect(long.startsWith(short.slice(0, -1))).toBe(true)
    expect(long[short.length - 1]).toMatch(/[\s,.]/)
    expect(short).not.toMatch(/[\s,.]…$/)
  })
})

test("Learn more opens a long featured review in a dialog", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  const section = page.locator("#reviews")
  const more = section.getByRole("button", { name: /Learn more/ })
  // The fixture quotes are short, so only live data may have one.
  test.skip((await more.count()) === 0, "No review long enough to shorten")
  await more.first().click()
  const dialog = page.getByRole("dialog", { name: /Review from/ })
  await expect(dialog).toBeVisible()
  await expect(
    dialog.getByRole("button", { name: "Close the review" }),
  ).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
  await expect(more.first()).toBeFocused()
})

test("the reviews wall shows five rows, then three more at a time", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  for (const width of [1440, 900, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/reviews")
    const wall = page.locator("#all-reviews ul").first()
    await expect(wall).toHaveAttribute("data-measured", "")
    const total = await wall.locator(":scope > li").count()
    const columns = await wall.evaluate(
      (grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length,
    )
    expect(columns, `${width}px columns`).toBe(
      width > 1024 ? 3 : width > 640 ? 2 : 1,
    )
    const shown = wall.locator(":scope > li:not([hidden])")
    await expect(shown).toHaveCount(Math.min(total, 5 * columns))

    const more = page.getByRole("button", { name: /Load more reviews/ })
    if (total <= 5 * columns) {
      await expect(more).toHaveCount(0)
      continue
    }
    await expect(
      page.getByText(`Showing ${5 * columns} of ${total} reviews`),
    ).toBeVisible()
    await more.click()
    await expect(shown).toHaveCount(Math.min(total, 8 * columns))
    // Focus moves to the first new review.
    await expect(wall.locator(":scope > li").nth(5 * columns)).toBeFocused()
  }
  expect(errors).toEqual([])
})

test("Learn more on the reviews wall opens the full review", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/reviews")
  const more = page
    .locator("#all-reviews li:not([hidden])")
    .getByRole("button", { name: /Learn more/ })
  // The fixture quotes are short, so only live data may have one.
  test.skip((await more.count()) === 0, "No review long enough to shorten")
  await more.first().click()
  const dialog = page.getByRole("dialog", { name: /Review from/ })
  await expect(dialog).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()
})

test("the company page shows the featured reviews, at most six", async ({
  page,
}) => {
  await page.goto("/company")
  const cards = page.locator("#reviews figure")
  const count = await cards.count()
  expect(count).toBeGreaterThan(0)
  expect(count).toBeLessThanOrEqual(6)
  await expect(
    page.locator("#reviews").getByRole("link", { name: "View all reviews" }),
  ).toHaveAttribute("href", "/reviews")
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

test("the reviews page route serves pages and starts over on a bad cursor", async ({
  request,
}) => {
  expect((await request.get("/api/reviews")).status()).toBe(400)
  expect(
    (await request.get("/api/reviews?cursor=not%20valid&offset=0")).status(),
  ).toBe(400)
  expect(
    (await request.get("/api/reviews?cursor=abc&offset=-1")).status(),
  ).toBe(400)
  // A cursor the API does not know gives the first page again.
  const reset = await request.get("/api/reviews?cursor=unknown&offset=30")
  expect(reset.ok()).toBe(true)
  const body = (await reset.json()) as {
    data: { items: { id: string }[]; reset?: boolean }
  }
  expect(body.data.reset).toBe(true)
  expect(body.data.items.length).toBeGreaterThan(0)
  expect(await reset.text()).not.toContain("test-site-key")
})
