import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"
import {
  solutionGroupSchema,
  solutionPageSchema,
  solutionPageSummarySchema,
} from "../src/schemas/solutionPage.schema"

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
    expect(page.featured).toBe(false)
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
    expect(page.icon).toBeUndefined()
    expect(page.updatedAt).toBeUndefined()
    expect(page.challenges).toBeUndefined()
    expect(page.capabilities).toBeUndefined()
    expect(page.faqs?.items).toHaveLength(1)
  })

  test("reads Lucide icon names, with iconUrl as the legacy fallback", () => {
    const page = solutionPageSchema.parse({
      ...minimal,
      icon: null,
      iconUrl: "https://res.cloudinary.com/demo/image/upload/icon.svg",
      capabilities: {
        items: [
          { icon: "LuFactory", title: "Lucide", description: "New name." },
          { icon: "chat", title: "Legacy", description: "Old name." },
          {
            icon: "not-an-icon",
            iconUrl: "http://example.com/icon.svg",
            title: "Unknown",
            description: "Neither shows.",
          },
        ],
      },
    })
    expect(page.icon).toBeUndefined()
    expect(page.iconUrl).toBe(
      "https://res.cloudinary.com/demo/image/upload/icon.svg",
    )
    expect(
      page.capabilities?.items.map(({ icon, iconUrl }) => [icon, iconUrl]),
    ).toEqual([
      ["LuFactory", undefined],
      ["chat", undefined],
      // Only HTTPS pictures are drawn.
      [undefined, undefined],
    ])
  })

  test("rejects a page without a hero", () => {
    const rest: Record<string, unknown> = { ...minimal }
    delete rest.hero
    expect(solutionPageSchema.safeParse(rest).success).toBe(false)
  })

  test("every fixture solution parses and links to real content", () => {
    // GET /solutions and GET /solutions/{slug}, as the fixture API serves them.
    const read = (name: string): unknown =>
      (
        JSON.parse(readFileSync(`tests/fixtures/${name}.json`, "utf8")) as {
          data: unknown
        }
      ).data
    const groups = read("solutions.all") as {
      id: string
      solutions: { slug: string }[]
    }[]
    const slugs = new Set(
      groups.flatMap((group) => group.solutions.map(({ slug }) => slug)),
    )
    for (const group of groups) {
      expect(group.solutions.length, group.id).toBeGreaterThan(0)
      for (const { slug } of group.solutions) {
        const page = solutionPageSchema.parse(read(`solutions.${slug}`))
        expect(page.group, slug).toBe(group.id)
        for (const related of page.related)
          expect(slugs, related).toContain(related)
      }
    }
  })
})

test.describe("solution page demo", () => {
  test("drops empty scenarios and unknown speakers fall back to the agent", () => {
    const page = solutionPageSchema.parse({
      ...minimal,
      demo: {
        scenarios: [
          { label: "Empty", messages: [] },
          { label: "Order", messages: [{ from: "robot", text: "Hello" }] },
        ],
      },
      testimonial: null,
    })
    expect(page.demo?.scenarios).toHaveLength(1)
    expect(page.demo?.scenarios[0]?.messages[0]?.from).toBe("agent")
    expect(page.testimonial).toBeUndefined()
    expect(
      solutionPageSchema.parse({
        ...minimal,
        demo: { scenarios: [{ label: "Empty", messages: [] }] },
      }).demo,
    ).toBeUndefined()
  })
})

test.describe("solution group schema", () => {
  test("a new group needs only content and gets defaults", () => {
    const group = solutionGroupSchema.parse({
      id: "platform",
      label: "By platform",
      title: "AI for your tools.",
      intro: "Integrations for the platforms you use.",
      icon: "not-an-icon",
      statLabel: "",
    })
    expect(group.anchor).toBe("platform")
    expect(group.icon).toBeUndefined()
    expect(group.iconUrl).toBeUndefined()
    expect(group.tone).toBe("p")
    expect(group.order).toBe(0)
    expect(group.statLabel).toBeUndefined()
  })

  test("rejects a group without an id or a malformed anchor", () => {
    const valid = { id: "x", label: "X", title: "X", intro: "X" }
    expect(solutionGroupSchema.safeParse(valid).success).toBe(true)
    expect(
      solutionGroupSchema.safeParse({ ...valid, id: undefined }).success,
    ).toBe(false)
    expect(
      solutionGroupSchema.safeParse({ ...valid, anchor: "Has Spaces" }).success,
    ).toBe(false)
  })
})

/**
 * Saved copies of real API responses (GET /solutions and
 * GET /solutions/ecommerce-retail, in solutions.ecommerce-retail.live.json), so
 * these tests never call the live API.
 */
test.describe("solutions API contract", () => {
  const read = (name: string) =>
    (
      JSON.parse(readFileSync(`tests/fixtures/${name}`, "utf8")) as {
        data: unknown
      }
    ).data

  test("every group and solution in GET /solutions parses", () => {
    const groups = read("solutions.all.json") as Record<string, unknown>[]
    expect(groups.length).toBeGreaterThan(0)
    for (const group of groups) {
      expect(solutionGroupSchema.safeParse(group).success).toBe(true)
      for (const solution of group.solutions as object[])
        expect(
          solutionPageSummarySchema.safeParse({ ...solution, group: group.id })
            .success,
        ).toBe(true)
    }
  })

  test("a solution page from GET /solutions/{slug} parses", () => {
    const page = solutionPageSchema.parse(
      read("solutions.ecommerce-retail.live.json"),
    )
    expect(page.slug).toBe("ecommerce-retail")
    expect(page.hero.heading.length).toBeGreaterThan(0)
  })
})
