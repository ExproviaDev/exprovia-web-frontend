import { expect, test } from "@playwright/test"
import { projects } from "../src/mocks/projects.mock"
import { unwrapApiData } from "../src/schemas/apiEnvelope"
import { projectPageSchema } from "../src/schemas/projectPage.schema"
import detail from "./fixtures/work.detail.json" with { type: "json" }

test.describe("project page schema", () => {
  const minimal = {
    id: "acme-portal",
    client: "Acme",
    sector: "Logistics · Web app",
    headline: "Orders tracked in real time",
    summary: "A customer portal for live order tracking.",
    visual: { kind: "mockup", mockup: "workwise" },
    overlay: { title: "Order shipped", text: "Arriving Thursday" },
  }

  test("accepts a record with only the card fields", () => {
    const page = projectPageSchema.parse(minimal)
    expect(page.hasPage).toBe(true)
    expect(page.featured).toBe(false)
    expect(page.categories).toEqual([])
    expect(page.tags).toEqual([])
    expect(page.results).toEqual([])
    expect(page.overview).toBeUndefined()
    expect(page.techStack).toEqual([])
  })

  test("removes empty sections and rejects bad values", () => {
    const page = projectPageSchema.parse({
      ...minimal,
      tone: "unknown",
      overview: { challenge: "", solution: null },
      highlights: { items: [] },
      gallery: null,
    })
    expect(page.tone).toBe("p")
    expect(page.overview).toBeUndefined()
    expect(page.highlights).toBeUndefined()
    expect(page.gallery).toBeUndefined()
    expect(
      projectPageSchema.safeParse({ ...minimal, categories: [{ slug: "" }] })
        .success,
    ).toBe(false)
    expect(
      projectPageSchema.safeParse({
        ...minimal,
        hero: { liveUrl: "http://insecure.example" },
      }).success,
    ).toBe(false)
  })

  test("parses a GET /work/{slug} response", () => {
    const page = projectPageSchema.parse(
      unwrapApiData(detail, "/work/orderly-portal"),
    )
    expect(page.categories.map(({ slug }) => slug)).toEqual([
      "web-platforms",
      "automation-documents",
    ])
    expect(page.tags).toEqual(["Portal", "Tracking"])
    // Unknown mockup names fall back to a built-in one.
    expect(page.visual).toEqual({ kind: "mockup", mockup: "workwise" })
    expect(page.overview?.heading).toBe("Why it mattered")
    expect(page.sectionHeadings?.results?.heading).toBe("What changed")
    // Empty sections are removed; a testimonial may have no name or role.
    expect(page.highlights).toBeUndefined()
    expect(page.gallery).toBeUndefined()
    expect(page.process).toBeUndefined()
    expect(page.testimonial).toEqual({
      quote: "Calls dropped in the first week.",
    })
    expect(page.cta).toBeUndefined()
  })

  test("every mock project parses and links to real projects", () => {
    const ids = new Set(projects.map(({ id }) => id))
    expect(ids.size).toBe(projects.length)
    for (const record of projects) {
      const page = projectPageSchema.parse(record)
      for (const id of page.related) expect(ids, id).toContain(id)
    }
  })
})

// The tests below work with whatever projects the API (or the mocks) has.

test("work filters and cards open project pages", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/work")
  const cards = page.locator("#projects article")
  const count = await cards.count()
  if (count === 0) {
    await expect(
      page.getByText("No projects have been published yet"),
    ).toBeVisible()
    expect(errors).toEqual([])
    return
  }

  // Each filter shows only its projects; "All projects" shows every card.
  const chips = page.getByRole("group", { name: "Filter projects by category" })
  const filters = chips.getByRole("button")
  for (let index = 1; index < (await filters.count()); index++) {
    const filter = filters.nth(index)
    const expected = Number(await filter.locator("span").textContent())
    await filter.click()
    await expect(filter).toHaveAttribute("aria-pressed", "true")
    await expect(
      page.locator("#projects li:not([hidden]) > article"),
    ).toHaveCount(expected)
  }
  await filters.first().click()
  await expect(
    page.locator("#projects li:not([hidden]) > article"),
  ).toHaveCount(count)

  const link = page
    .locator("#projects article")
    .getByRole("link", { name: "View project" })
    .first()
  test.skip((await link.count()) === 0, "No project has a page yet")
  const href = await link.getAttribute("href")
  await link.click()
  await expect(page).toHaveURL(new RegExp(`${href}$`), { timeout: 15_000 })
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", {
      name: "Work",
    }),
  ).toHaveAttribute("href", "/work")

  // Every link in the on-page navigation points at a section on the page.
  const subnav = page.getByRole("navigation", { name: "On this page" })
  for (const anchor of await subnav.locator("a[href^='#']").all()) {
    const id = (await anchor.getAttribute("href"))?.slice(1)
    await expect(page.locator(`[id="${id}"]`)).toHaveCount(1)
  }

  expect((await page.goto("/work/not-a-project"))?.status()).toBe(404)
  expect(errors).toEqual([])
})

test("project page fits mobile, tablet and desktop widths", async ({
  page,
}) => {
  await page.goto("/work")
  const links = page.locator("#projects article a[href^='/work/']")
  test.skip((await links.count()) === 0, "No project has a page yet")
  await page.goto((await links.first().getAttribute("href")) ?? "/work")
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})
