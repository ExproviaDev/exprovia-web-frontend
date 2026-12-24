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
import {
  toServiceGoals,
  toServicePillars,
  withMenuServices,
} from "../src/utils/servicePillar"
import { solutionMenuGroupSchema } from "../src/schemas/solutionMenu.schema"
import { defaultIconName } from "../src/components/ui/iconNames"
import { toSolutionMenuCategories } from "../src/utils/solutionMenu"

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
  /** Categories with a page on the site (from GET /service-categories). */
  const catalogIds = new Set(["ai-web-product", "ai-commerce"])

  test("maps a known category to its tone, dashboard picture and link", () => {
    const card = toServiceCard(
      serviceCategorySchema.parse({
        slug: "ai-web-product",
        name: "AI Web & Product",
        description: "Short text.",
        cardDescription: "Longer card text.",
        tags: ["AI Websites", "WordPress", "SaaS & MVP", "Extra"],
        icon: "code",
        color: "#E85F2A",
        imageUrl: "https://res.cloudinary.com/demo/02-ai-web-product.svg",
      }),
      0,
      catalogIds,
    )
    expect(card).toEqual({
      id: "ai-web-product",
      title: "AI Web & Product",
      description: "Longer card text.",
      features: ["AI Websites", "WordPress", "SaaS & MVP"],
      href: "/services/ai-web-product",
      tone: "s",
      imageUrl: "https://res.cloudinary.com/demo/02-ai-web-product.svg",
      // The homepage panel also draws the API's colour, icon, every tag and
      // the category's services.
      color: "#E85F2A",
      icon: "code",
      tags: ["AI Websites", "WordPress", "SaaS & MVP", "Extra"],
      serviceCount: 0,
      services: [],
    })
  })

  test("a new category gets a fallback tone, no picture and a safe link", () => {
    const card = toServiceCard(
      serviceCategorySchema.parse({
        slug: "ai-voice",
        name: "AI Voice",
        tagline: "Phone agents that never miss a call.",
        icon: "chat",
        color: "#123456",
      }),
      2,
      catalogIds,
    )
    expect(card.description).toBe("Phone agents that never miss a call.")
    expect(card.tone).toBe("t")
    // Without a dashboard picture the card draws none.
    expect(card.imageUrl).toBeUndefined()
    expect(card.href).toBe("/services")
  })
})

test.describe("services mega menu", () => {
  /** The categories the site has pages for (from GET /service-categories). */
  const catalog = [{ id: "ai-agents", tone: "p" as const, icon: "LuBot" }]
  const menuFixture: unknown = JSON.parse(
    readFileSync("tests/fixtures/service-categories.menu.json", "utf8"),
  )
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
      { catalog },
    )
    // A known category gets its dashboard icon, tone and category page.
    expect(column).toMatchObject({
      category_title: "AI Agents & Automation",
      href: "/services/ai-agents",
      view_all: { label: "View all", href: "/services/ai-agents" },
      icon: "LuBot",
      tone: "p",
    })
    // Only a service with a published page (hasPage) links to it.
    expect(column?.items.map(({ label, href }) => [label, href])).toEqual([
      ["AI Chatbots", "/services/ai-agents/ai-chatbots"],
      ["AI Automation", "/services/ai-agents/ai-automation"],
      ["Voice Agents", "/services/ai-agents"],
    ])
    // A new category links to /services and gets a fallback icon and tone.
    expect(unknown).toMatchObject({
      href: "/services",
      icon: defaultIconName,
      tone: "s",
      items: [],
    })
  })

  test("a column draws the menu's icon, else its category's from the dashboard", () => {
    const columns = toServiceMenuCategories(
      [
        { slug: "ai-agents", name: "Agents", icon: "LuFactory" },
        { slug: "ai-agents", name: "Agents", icon: "not-an-icon" },
        { slug: "ai-voice", name: "Voice", icon: "chat" },
      ].map((category) => serviceMenuCategorySchema.parse(category)),
      { catalog },
    )
    expect(columns.map(({ icon }) => icon)).toEqual([
      "LuFactory",
      "LuBot",
      "LuMessageCircle",
    ])
  })
})

test.describe("solutions mega menu", () => {
  const solutionMenuFixture: unknown = JSON.parse(
    readFileSync("tests/fixtures/solutions.menu.json", "utf8"),
  )

  test("the saved menu response parses", () => {
    const menu = apiEnvelope(z.array(solutionMenuGroupSchema)).parse(
      solutionMenuFixture,
    )
    expect(menu.data.length).toBeGreaterThan(0)
    for (const group of menu.data)
      expect(group.solutions.length).toBeGreaterThan(0)
  })

  test("links only to solution pages and groups the site has", () => {
    const [known, unknown] = toSolutionMenuCategories(
      [
        solutionMenuGroupSchema.parse({
          id: "industry",
          label: "By industry",
          tone: "p",
          solutions: [
            { name: "E-commerce & Retail", slug: "ecommerce-retail" },
            { name: "Coming soon", slug: "not-built-yet" },
          ],
        }),
        solutionMenuGroupSchema.parse({
          id: "new-group",
          label: "New group",
          tone: "purple",
          solutions: null,
        }),
      ],
      {
        groupAnchors: new Map([["industry", "industries"]]),
        solutionPages: new Set(["ecommerce-retail"]),
      },
    )
    expect(known.href).toBe("/solutions#industries")
    expect(known.tone).toBe("p")
    expect(known.items.map(({ href }) => href)).toEqual([
      "/solutions/ecommerce-retail",
      "/solutions#industries",
    ])
    expect(unknown.menu).toBe("solutions")
    expect(unknown.href).toBe("/solutions")
    expect(unknown.items).toEqual([])
  })

  test("a column draws the icon the API sends, else the default icon", () => {
    const columns = toSolutionMenuCategories(
      [
        { id: "industry", label: "By industry", icon: "LuFactory" },
        {
          id: "goal",
          label: "By goal",
          icon: null,
          iconUrl: "https://x.test/a.svg",
        },
        { id: "new-group", label: "New group", icon: 42 },
      ].map((group) => solutionMenuGroupSchema.parse(group)),
      { groupAnchors: new Map(), solutionPages: new Set() },
    )
    expect(columns.map(({ icon }) => icon)).toEqual([
      "LuFactory",
      defaultIconName,
      defaultIconName,
    ])
  })
})

test.describe("/services catalog from GET /service-categories", () => {
  const categories = apiEnvelope(z.array(serviceCategorySchema)).parse(
    JSON.parse(
      readFileSync("tests/fixtures/service-categories.all.json", "utf8"),
    ),
  ).data

  test("every category becomes a capability with its services", () => {
    const published = categories[0]!.services[0]!.slug
    const pillars = toServicePillars(categories, {
      servicePages: new Set([published]),
    })
    expect(pillars.map(({ id }) => id)).toEqual(
      categories.map(({ slug }) => slug),
    )
    const [first] = pillars
    expect(first?.title).toBe(categories[0]!.name)
    expect(first?.services[0]).toMatchObject({
      id: published,
      name: categories[0]!.services[0]!.title,
      slug: published,
    })
    // A service whose page the site cannot render stays on its category page.
    for (const pillar of pillars.slice(1))
      for (const service of pillar.services)
        expect(service.slug).toBeUndefined()
  })

  test("a paged category counts all its services and gets the rest from the menu", () => {
    // With a limit the API sends a category's first services and its count.
    const paged = serviceCategorySchema.parse({
      slug: "ai-agents",
      name: "AI Agents",
      serviceCount: 3,
      services: [
        { slug: "ai-chatbots", title: "AI Chatbots", pagePublished: true },
      ],
    })
    const menu = [
      serviceMenuCategorySchema.parse({
        slug: "ai-agents",
        name: "AI Agents",
        services: [
          { slug: "ai-chatbots", name: "AI Chatbots", hasPage: true },
          { slug: "voice", name: "Voice Agents", hasPage: true },
          { slug: "intake", name: "Intake", hasPage: false },
        ],
      }),
    ]
    const [page] = toServicePillars([paged], { servicePages: new Set() })
    expect(page?.services).toHaveLength(1)
    expect(page?.serviceCount).toBe(3)

    const [full] = toServicePillars(withMenuServices([paged], menu), {
      servicePages: new Set(["ai-chatbots", "voice"]),
    })
    // The sent service keeps its text; the others come from the menu.
    expect(
      full?.services.map(({ id, name, slug }) => [id, name, slug]),
    ).toEqual([
      ["ai-chatbots", "AI Chatbots", "ai-chatbots"],
      ["voice", "Voice Agents", "voice"],
      ["intake", "Intake", undefined],
    ])
    expect(full?.serviceCount).toBe(3)
    // An older backend leaves serviceCount out: the list is the count.
    const legacy = serviceCategorySchema.parse({ ...paged, serviceCount: null })
    expect(legacy.serviceCount).toBeUndefined()
  })

  test("pages after the first keep the tones turning", () => {
    const category = serviceCategorySchema.parse({ slug: "x", name: "X" })
    const [fourth] = toServicePillars([category], {
      servicePages: new Set(),
      offset: 3,
    })
    const [first] = toServicePillars([category], { servicePages: new Set() })
    expect(fourth?.tone).toBe(first?.tone)
  })

  test("every category with services becomes a finder goal", () => {
    const goals = toServiceGoals(categories)
    expect(goals.length).toBe(
      categories.filter(({ services }) => services.length > 0).length,
    )
    expect(goals[0]?.serviceIds).toEqual(
      categories[0]!.services.map(({ slug }) => slug),
    )
  })
})
