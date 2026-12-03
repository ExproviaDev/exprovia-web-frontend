import { expect, test } from "@playwright/test"
import { serviceCatalog } from "../src/mocks/serviceCatalog.mock"
import { solutionGroups, solutions } from "../src/mocks/solutions.mock"
import { solutionPageSchema } from "../src/schemas/solutionPage.schema"

const minimal = {
  slug: "ai-voice-receptionist",
  name: "AI voice receptionist",
  group: "popular",
  icon: "chat",
  summary: "Answers every call.",
  hero: { heading: "Never miss a call.", intro: "A voice agent for calls." },
  cta: { heading: "Ready?", text: "Let’s talk." },
}

test.describe("solution page schema", () => {
  test("accepts a page with only the required fields", () => {
    const page = solutionPageSchema.parse(minimal)
    expect(page.tone).toBe("p")
    expect(page.hero.stats).toEqual([])
    expect(page.challenges).toBeUndefined()
    expect(page.serviceIds).toEqual([])
  })

  test("removes empty sections and blank values", () => {
    const page = solutionPageSchema.parse({
      ...minimal,
      tone: "unknown",
      icon: "not-an-icon",
      updatedAt: "",
      challenges: { heading: "Problems", items: [] },
      capabilities: null,
      faqs: { items: [{ question: "Q?", answer: "A." }] },
    })
    expect(page.tone).toBe("p")
    expect(page.icon).toBe("spark")
    expect(page.updatedAt).toBeUndefined()
    expect(page.challenges).toBeUndefined()
    expect(page.capabilities).toBeUndefined()
    expect(page.faqs?.items).toHaveLength(1)
  })

  test("rejects a page without a hero", () => {
    const rest: Record<string, unknown> = { ...minimal }
    delete rest.hero
    expect(solutionPageSchema.safeParse(rest).success).toBe(false)
  })

  test("every mock solution parses and links to real content", () => {
    const serviceIds = new Set(
      serviceCatalog.flatMap(({ services }) => services.map(({ id }) => id)),
    )
    const slugs = new Set(solutions.map(({ slug }) => slug))
    expect(slugs.size).toBe(solutions.length)
    for (const record of solutions) {
      const page = solutionPageSchema.parse(record)
      for (const id of page.serviceIds) expect(serviceIds, id).toContain(id)
      for (const slug of page.related) expect(slugs, slug).toContain(slug)
    }
    for (const group of solutionGroups)
      expect(solutions.some((s) => s.group === group.id)).toBe(true)
  })
})
