import { expect, test } from "@playwright/test"
import { servicePageSchema } from "../src/schemas/servicePage.schema"

/** The smallest valid service page: identity, hero and CTA. */
const minimal = {
  slug: "ai-voice-agents",
  name: "AI Voice Agents",
  title: "AI Voice Agent Development",
  description: "Voice agents that answer calls and book appointments.",
  cta: { label: "Book a call", href: "/#contact" },
  hero: {
    heading: "Voice agents that pick up every call.",
    intro: "We build voice agents for inbound and outbound calls.",
  },
}

test.describe("service page schema", () => {
  test("accepts a page with only the required fields", () => {
    const page = servicePageSchema.parse(minimal)
    expect(page.hero.highlights).toEqual([])
    expect(page.facts).toEqual([])
    expect(page.extraSections).toEqual([])
    expect(page.useCases).toBeUndefined()
    expect(page.faq).toBeUndefined()
    expect(page.chatScenarios).toBeUndefined()
  })

  test("removes sections that are null, empty or have no items", () => {
    const page = servicePageSchema.parse({
      ...minimal,
      problems: null,
      useCases: { heading: "Use cases", items: [] },
      features: { heading: "Features", items: null },
      process: { heading: "Process" },
      faq: { items: [{ question: "How long?", answer: "Four weeks." }] },
      hero: { ...minimal.hero, eyebrow: "", secondary: null },
    })
    expect(page.problems).toBeUndefined()
    expect(page.useCases).toBeUndefined()
    expect(page.features).toBeUndefined()
    expect(page.process).toBeUndefined()
    expect(page.faq?.items).toHaveLength(1)
    expect(page.hero.eyebrow).toBeUndefined()
    expect(page.hero.secondary).toBeUndefined()
  })

  test("falls back to a neutral icon for unknown icon names", () => {
    const page = servicePageSchema.parse({
      ...minimal,
      features: {
        heading: "Features",
        items: [{ icon: "not-an-icon", title: "Calls", description: "24/7" }],
      },
    })
    expect(page.features?.items[0]?.icon).toBe("LuSparkles")
  })

  test("keeps Lucide and legacy icon names", () => {
    const page = servicePageSchema.parse({
      ...minimal,
      features: {
        heading: "Features",
        items: [
          { icon: "LuFactory", title: "Lucide", description: "New name" },
          { icon: "cart", title: "Legacy", description: "Old name" },
          { icon: null, title: "Missing", description: "No name" },
          { icon: "Lusparkles", title: "Typo", description: "Wrong case" },
        ],
      },
    })
    expect(page.features?.items.map(({ icon }) => icon)).toEqual([
      "LuFactory",
      "cart",
      "LuSparkles",
      "LuSparkles",
    ])
  })

  test("leaves an optional icon out when its name is unknown", () => {
    const page = servicePageSchema.parse({
      ...minimal,
      integrations: {
        heading: "Integrations",
        groups: [
          {
            title: "Data",
            icon: "LuDatabase",
            items: [
              { name: "Warehouse", icon: "LuWarehouse" },
              { name: "Legacy", icon: "database" },
              { name: "Unknown", icon: "not-an-icon" },
            ],
          },
        ],
      },
    })
    const [group] = page.integrations?.groups ?? []
    expect(group?.icon).toBe("LuDatabase")
    expect(group?.items.map(({ icon }) => icon)).toEqual([
      "LuWarehouse",
      "database",
      undefined,
    ])
  })

  test("keeps valid extra sections and skips unknown or empty ones", () => {
    const page = servicePageSchema.parse({
      ...minimal,
      extraSections: [
        {
          type: "checklist",
          id: "compliance",
          heading: "Compliance",
          navLabel: "Compliance",
          after: "features",
          items: ["Call recording consent", "PCI-safe payments"],
        },
        { type: "video", id: "demo", heading: "Watch", items: ["x"] },
        { type: "stats", id: "empty", heading: "Numbers", items: [] },
        { type: "text", id: "faq", heading: "Reserved id", items: ["x"] },
        {
          type: "cta",
          id: "pilot",
          heading: "Start with a pilot",
          link: { label: "Talk to us", href: "/#contact" },
        },
        { type: "text", id: "pilot", heading: "Duplicate id", items: ["x"] },
      ],
    })
    expect(page.extraSections.map(({ id }) => id)).toEqual([
      "compliance",
      "pilot",
    ])
    expect(page.extraSections[0]).toMatchObject({
      after: "features",
      background: "plain",
    })
    expect(page.extraSections[1]?.after).toBe("trust")
  })

  test("rejects a page without the required fields", () => {
    expect(servicePageSchema.safeParse({ slug: "x" }).success).toBe(false)
    expect(
      servicePageSchema.safeParse({
        ...minimal,
        cta: { label: "Bad", href: "javascript:alert(1)" },
      }).success,
    ).toBe(false)
  })
})
