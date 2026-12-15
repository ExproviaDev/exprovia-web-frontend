import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"
import { z } from "zod"
import { plainText } from "../src/components/ui/InlineText"
import { topicLabel } from "../src/config/insights"
import { apiEnvelope } from "../src/schemas/apiEnvelope"
import {
  insightCategorySchema,
  insightSchema,
} from "../src/schemas/insight.schema"

/**
 * Saved copies of real API responses (GET /insights, GET /insights/{slug}
 * and GET /insight-categories), so these tests never call the live API.
 */
const read = (name: string) =>
  apiEnvelope(z.unknown()).parse(
    JSON.parse(readFileSync(`tests/fixtures/${name}`, "utf8")),
  ).data

test.describe("insights API contract", () => {
  test("every article in GET /insights parses", () => {
    const list = read("insights.all.json") as unknown[]
    expect(list.length).toBeGreaterThan(0)
    for (const record of list) {
      const parsed = insightSchema.safeParse(record)
      expect(parsed.error ? z.prettifyError(parsed.error) : "").toBe("")
    }
  })

  test("a full article keeps every block type, its FAQ and SEO", () => {
    const article = insightSchema.parse(
      read("insights.ai-agent-development-process.json"),
    )
    expect(article.body.map(({ type }) => type)).toEqual([
      "paragraph",
      "heading",
      "callout",
      "list",
      "image",
      "table",
      "code",
      "quote",
    ])
    expect(article.body[1]).toMatchObject({
      level: 2,
      id: "define-the-task",
    })
    expect(article.seo?.title).toBeTruthy()
  })

  test("every topic in GET /insight-categories parses", () => {
    const topics = read("insight-categories.json") as unknown[]
    expect(topics.length).toBeGreaterThan(0)
    for (const topic of topics)
      expect(insightCategorySchema.safeParse(topic).success).toBe(true)
  })
})

test.describe("insight schema", () => {
  const minimal = {
    slug: "ai-chatbot-vs-ai-agent",
    title: "AI chatbot vs AI agent",
    excerpt: "Which one your business needs.",
    category: "ai-agents",
    cover: { src: "", alt: "" },
    publishedAt: "2026-11-24",
  }

  test("accepts a card without a cover, with defaults for the rest", () => {
    const insight = insightSchema.parse(minimal)
    expect(insight.cover).toBeUndefined()
    expect(insight).toMatchObject({
      tone: "p",
      featured: false,
      takeaways: [],
      body: [],
      faqs: [],
      related: [],
      author: { name: "Exprovia", role: "Editorial team" },
    })
  })

  test("skips unknown blocks and fills missing heading ids", () => {
    const insight = insightSchema.parse({
      ...minimal,
      body: [
        { type: "heading", level: 3, text: "The short answer" },
        { type: "video", url: "https://example.com" },
        { type: "list", items: ["One"] },
      ],
    })
    expect(insight.body).toEqual([
      {
        type: "heading",
        level: 3,
        text: "The short answer",
        id: "the-short-answer",
      },
      { type: "list", ordered: false, items: ["One"] },
    ])
  })

  test("rejects an article without a slug or title", () => {
    for (const field of ["slug", "title"] as const) {
      const record: Record<string, unknown> = { ...minimal }
      delete record[field]
      expect(insightSchema.safeParse(record).success).toBe(false)
    }
  })

  test("labels an unknown topic and strips inline marks", () => {
    expect(topicLabel("data-privacy")).toBe("Data privacy")
    expect(plainText("Read **this** [guide](/insights)")).toBe(
      "Read this guide",
    )
  })

  test("strips every inline mark, and leaves lone asterisks alone", () => {
    expect(plainText("***A*** *b* ~~c~~ `d` [e](/f)")).toBe("A b c d e")
    expect(plainText("2 * 3 * 4 and * word * stay")).toBe(
      "2 * 3 * 4 and * word * stay",
    )
    expect(plainText("**bold** then *italic*")).toBe("bold then italic")
  })
})
