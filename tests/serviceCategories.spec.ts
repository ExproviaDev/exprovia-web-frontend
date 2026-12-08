import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"
import { z } from "zod"
import {
  apiEnvelope,
  serviceCategorySchema,
  serviceMenuCategorySchema,
} from "../src/schemas/serviceCategory.schema"
import { toServiceCard } from "../src/utils/serviceCategoryCard"
import { toServiceMenuCategories } from "../src/utils/serviceMenu"

/**
 * The homepage "What we build" section from GET /service-categories.
 * These tests use a saved copy of a real response
 * (tests/fixtures/service-categories.featured.json), so they never call the
 * live API and never need the site key.
 */
const fixture: unknown = JSON.parse(
  readFileSync("tests/fixtures/service-categories.featured.json", "utf8"),
)

test.describe("service categories API contract", () => {
  test("the saved API response parses", () => {
    const envelope = apiEnvelope(z.array(serviceCategorySchema)).parse(fixture)
    expect(envelope.data.length).toBeGreaterThan(0)
    for (const category of envelope.data) {
      expect(category.slug).toMatch(/^[a-z][a-z0-9-]*$/)
      expect(category.name.length).toBeGreaterThan(0)
    }
  })

  test("blank values become missing and lists default to empty", () => {
    const category = serviceCategorySchema.parse({
      slug: "ai-voice",
      name: "AI Voice",
      cardDescription: "",
      description: null,
      tagline: "Phone agents that never miss a call.",
      tags: null,
      imageUrl: null,
      services: null,
    })
    expect(category.cardDescription).toBeUndefined()
    expect(category.tags).toEqual([])
    expect(category.services).toEqual([])
    expect(category.isFeatured).toBe(false)
  })

  test("rejects a record without a slug or name", () => {
    expect(serviceCategorySchema.safeParse({ name: "X" }).success).toBe(false)
    expect(serviceCategorySchema.safeParse({ slug: "x" }).success).toBe(false)
    expect(
      serviceCategorySchema.safeParse({ slug: "Has Spaces", name: "X" })
        .success,
    ).toBe(false)
  })
})

test.describe("service category card", () => {
  test("maps a known category to its tone, illustration and link", () => {
    const card = toServiceCard(
      serviceCategorySchema.parse({
        slug: "ai-web-product",
        name: "AI Web & Product",
        description: "Short text.",
        cardDescription: "Longer card text.",
        tags: ["AI Websites", "WordPress", "SaaS & MVP", "Extra"],
        icon: "code",
        color: "#E85F2A",
      }),
      0,
    )
    expect(card).toEqual({
      id: "ai-web-product",
      title: "AI Web & Product",
      description: "Longer card text.",
      features: ["AI Websites", "WordPress", "SaaS & MVP"],
      href: "/services#ai-web-product",
      tone: "s",
      visual: "web",
    })
  })

  test("a new category gets a fallback tone, an icon illustration and a safe link", () => {
    const card = toServiceCard(
      serviceCategorySchema.parse({
        slug: "ai-voice",
        name: "AI Voice",
        tagline: "Phone agents that never miss a call.",
        icon: "chat",
        color: "#123456",
      }),
      2,
    )
    expect(card.description).toBe("Phone agents that never miss a call.")
    expect(card.tone).toBe("t")
    expect(card.visual).toBe("agents")
    expect(card.href).toBe("/services")
  })
})

test.describe("services mega menu", () => {
  const menuFixture: unknown = JSON.parse(
    readFileSync("tests/fixtures/service-categories.menu.json", "utf8"),
  )
  const current = [
    {
      id: "services-1",
      menu: "services" as const,
      category_title: "AI Agents & Automation",
      href: "/services#ai-agents",
      icon: "M0 0",
      tone: "s" as const,
      items: [],
    },
  ]

  test("the saved menu response parses", () => {
    const menu = apiEnvelope(z.array(serviceMenuCategorySchema)).parse(
      menuFixture,
    )
    expect(menu.data.length).toBeGreaterThan(0)
  })

  test("builds columns that link only to routes the site has", () => {
    const [column, unknown] = toServiceMenuCategories(
      [
        serviceMenuCategorySchema.parse({
          slug: "ai-agents",
          name: "AI Agents & Automation",
          services: [
            { slug: "ai-chatbots", name: "AI Chatbots", hasPage: true },
            { slug: "ai-automation", name: "AI Automation", hasPage: true },
            { slug: "voice", name: "Voice Agents", hasPage: false },
          ],
        }),
        serviceMenuCategorySchema.parse({ slug: "ai-voice", name: "AI Voice" }),
      ],
      { current, servicePages: new Set(["ai-chatbots"]) },
    )
    // A known category keeps its icon and tone.
    expect(column).toMatchObject({
      category_title: "AI Agents & Automation",
      href: "/services#ai-agents",
      view_all: { label: "View all", href: "/services#ai-agents" },
      icon: "M0 0",
      tone: "s",
    })
    // Only a service with a page the site can render links to it.
    expect(column?.items.map(({ label, href }) => [label, href])).toEqual([
      ["AI Chatbots", "/services/ai-chatbots"],
      ["AI Automation", "/services#ai-agents"],
      ["Voice Agents", "/services#ai-agents"],
    ])
    // A new category links to /services and gets a fallback tone.
    expect(unknown).toMatchObject({
      href: "/services",
      tone: "s",
      items: [],
    })
  })
})
