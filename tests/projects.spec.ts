import { expect, test } from "@playwright/test"
import { unwrapApiData } from "../src/schemas/apiEnvelope"
import { projectPageSchema } from "../src/schemas/projectPage.schema"
import detail from "./fixtures/work.detail.json" with { type: "json" }
import work from "./fixtures/work.all.json" with { type: "json" }

/** The cards the fixture API serves for GET /work. */
const projects: unknown[] = work.data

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

  test("every fixture project parses and links to real projects", () => {
    const pages = projects.map((record) => projectPageSchema.parse(record))
    const ids = new Set(pages.map(({ id }) => id))
    expect(ids.size).toBe(pages.length)
    for (const page of pages)
      for (const id of page.related) expect(ids, id).toContain(id)
  })
})

// The site has no Work pages: the projects only fill the homepage
// "Selected work" cards.

test("the site has no Work pages and links to none", async ({ page }) => {
  for (const path of ["/work", "/work/not-a-project"])
    expect((await page.goto(path))?.status(), path).toBe(404)

  await page.setViewportSize({ width: 1440, height: 900 })
  for (const path of ["/", "/company", "/reviews", "/case-studies"]) {
    await page.goto(path)
    const work = await page
      .locator("a[href]")
      .evaluateAll((links) =>
        links
          .map((link) => new URL((link as HTMLAnchorElement).href).pathname)
          .filter((pathname) => /^\/work(\/|$)/.test(pathname)),
      )
    expect(work, path).toEqual([])
  }

  // The homepage cards stay, without links.
  await page.goto("/")
  const cards = page.locator("#work .case")
  expect(await cards.count()).toBeGreaterThan(0)
  await expect(page.locator("#work a")).toHaveCount(0)
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", {
      name: "Work",
      exact: true,
    }),
  ).toHaveCount(0)
})
