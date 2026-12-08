import { expect, test } from "@playwright/test"
import { insightFilters, insightTag } from "../src/config/insights"
import { insightSchema } from "../src/schemas/insight.schema"

/** The smallest article the API may send (e.g. a list record). */
const minimal = {
  slug: "ai-chatbot-vs-ai-agent",
  title: "AI chatbot vs AI agent",
  excerpt: "Which one your business needs.",
  category: "guides",
  cover: { src: "https://cdn.example.com/cover.jpg", alt: null },
  publishedAt: "2026-11-24",
}

test.describe("insight schema", () => {
  test("accepts a list record with defaults for everything optional", () => {
    const insight = insightSchema.parse(minimal)
    expect(insight).toMatchObject({
      tone: "p",
      featured: false,
      takeaways: [],
      body: [],
      related: [],
      author: { name: "Exprovia Team", role: "Exprovia" },
    })
    expect(insight.cover.alt).toBe("")
    expect(insight.readMinutes).toBeUndefined()
  })

  test("reads a full article, skips unknown blocks and fills heading ids", () => {
    const insight = insightSchema.parse({
      ...minimal,
      tone: "purple",
      publishedAt: "2026-11-24T09:30:00Z",
      author: { name: "Exprovia Engineering", role: "Engineers" },
      takeaways: ["Agents act; chatbots answer."],
      body: [
        { type: "heading", text: "The short answer" },
        { type: "paragraph", text: "word ".repeat(450) },
        { type: "video", url: "https://example.com" },
        { type: "list", items: ["One", "Two"] },
      ],
    })
    expect(insight.tone).toBe("p")
    expect(insight.body.map(({ type }) => type)).toEqual([
      "heading",
      "paragraph",
      "list",
    ])
    expect(insight.body[0]).toMatchObject({ id: "the-short-answer" })
    // Estimated from about 450 words at 200 a minute.
    expect(insight.readMinutes).toBe(2)
  })

  test("rejects an article without a slug, title or cover", () => {
    for (const field of ["slug", "title", "cover"] as const) {
      const record: Record<string, unknown> = { ...minimal }
      delete record[field]
      expect(insightSchema.safeParse(record).success).toBe(false)
    }
  })

  test("labels known and new topics", () => {
    expect(insightTag("guides")).toBe("Guide")
    expect(insightTag("data-privacy")).toBe("Data privacy")
    const filters = insightFilters(["guides", "data-privacy"])
    expect(filters.at(-1)).toEqual({
      id: "data-privacy",
      label: "Data privacy",
    })
  })
})
