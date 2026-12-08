import { expect, test } from "@playwright/test"
import { projects } from "../src/mocks/projects.mock"
import { projectPageSchema } from "../src/schemas/projectPage.schema"

test.describe("project page schema", () => {
  const minimal = {
    id: "acme-portal",
    client: "Acme",
    sector: "Logistics · Web app",
    capabilities: ["web"],
    headline: "Orders tracked in real time",
    summary: "A customer portal for live order tracking.",
    visual: { kind: "mockup", mockup: "workwise" },
    overlay: { title: "Order shipped", text: "Arriving Thursday" },
  }

  test("accepts a record with only the card fields", () => {
    const page = projectPageSchema.parse(minimal)
    expect(page.hasPage).toBe(true)
    expect(page.featured).toBe(false)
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
      projectPageSchema.safeParse({ ...minimal, capabilities: [] }).success,
    ).toBe(false)
    expect(
      projectPageSchema.safeParse({
        ...minimal,
        hero: { liveUrl: "http://insecure.example" },
      }).success,
    ).toBe(false)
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

test("work cards open project pages with every section", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/work")
  await page
    .locator("#projects article")
    .first()
    .getByRole("link", { name: "View project" })
    .click()
  await expect(page).toHaveURL(/\/work\/workwise$/, { timeout: 15_000 })
  await expect(page).toHaveTitle(/Workwise Project/)
  await expect(
    page.getByRole("heading", { level: 1, name: /Cut payroll prep/ }),
  ).toBeVisible()
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("[aria-current]"),
  ).toHaveText("Workwise")

  const subnav = page.getByRole("navigation", { name: "On this page" })
  for (const label of [
    "Overview",
    "Results",
    "Features",
    "Process",
    "Tech stack",
  ])
    await expect(subnav.getByRole("link", { name: label })).toBeVisible()
  // No gallery in this record, so no Screens link.
  await expect(subnav.getByRole("link", { name: "Screens" })).toHaveCount(0)

  await expect(page.locator("#overview ol > li")).toHaveCount(3)
  await expect(page.locator("#results dt")).toHaveCount(3)
  await expect(page.locator("#features li")).toHaveCount(4)
  await expect(page.locator("#process ol > li")).toHaveCount(4)
  await expect(page.getByText("Sarah Mitchell")).toBeVisible()

  const more = page.locator(
    "section[aria-labelledby='more-title'] a[href^='/work/']",
  )
  await expect(more).toHaveCount(3)
  await expect(more.first()).toHaveAttribute("href", "/work/examly")

  expect((await page.goto("/work/not-a-project"))?.status()).toBe(404)
  expect(errors).toEqual([])
})

test("project page fits mobile, tablet and desktop widths", async ({
  page,
}) => {
  await page.goto("/work/fixflow")
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})
