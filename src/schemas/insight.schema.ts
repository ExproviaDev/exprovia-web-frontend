/**
 * Content contract for insights (articles) from the live API:
 * - GET {BACKEND_API_URL}/insights                  every published article
 * - GET {BACKEND_API_URL}/insights?featured=true    the homepage articles
 * - GET {BACKEND_API_URL}/insights/{slug}           one full article
 *
 * The API wraps every response as { success: true, data: ... }. List records
 * are checked one by one, so one malformed article is skipped instead of
 * hiding the whole list. `null`, `""` and missing values all mean
 * "not provided". The list may leave out `body` and `takeaways`.
 */
import { z } from "zod"

const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === "string" && value.trim() === "")
    ? undefined
    : value

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional())

const list = <T extends z.ZodType>(item: T) =>
  z.preprocess((value) => value ?? [], z.array(item))

const text = z.string().trim().min(1)
const slug = text.regex(
  /^[a-z][a-z0-9-]*$/,
  "Use lowercase letters, digits and hyphens",
)
/** "2026-11-24" or a full ISO date-time. */
const date = z.union([z.iso.date(), z.iso.datetime({ offset: true })])

/** Heading text → an anchor id, e.g. "The short answer" → "the-short-answer". */
const toAnchor = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

/** One block of an article body. Headings become table-of-contents entries. */
export const insightBlockSchema = z.discriminatedUnion("type", [
  z
    .object({ type: z.literal("heading"), id: optional(slug), text })
    .transform(({ id, ...block }) => ({
      ...block,
      id: id ?? toAnchor(block.text),
    })),
  z.object({ type: z.literal("paragraph"), text }),
  z.object({
    type: z.literal("list"),
    ordered: optional(z.boolean()),
    items: z.array(text).min(1),
  }),
  z.object({ type: z.literal("callout"), title: text, text }),
  z.object({ type: z.literal("quote"), text, cite: optional(text) }),
])

const summaryShape = {
  slug: slug.describe("URL slug: the article lives at /insights/{slug}."),
  title: text,
  excerpt: text.describe("One or two sentences for cards and search."),
  category: slug.describe(
    'Topic id, e.g. "guides" or "automation". Known ids get a label from src/config/insights.ts; a new id is shown as written.',
  ),
  tone: z.enum(["p", "s", "t"]).catch("p"),
  cover: z.object({
    src: text.describe("Image path or full https URL."),
    alt: z.preprocess((value) => value ?? "", z.string()),
  }),
  publishedAt: date,
  updatedAt: optional(date),
  readMinutes: optional(z.coerce.number().int().positive()),
  author: z
    .preprocess(
      blankToUndefined,
      z
        .object({ name: text, role: optional(text) })
        .default({ name: "Exprovia Team" }),
    )
    .transform((author) => ({ ...author, role: author.role ?? "Exprovia" })),
  featured: z.preprocess(blankToUndefined, z.boolean().default(false)),
  takeaways: list(text),
  /** Unknown block types are skipped, so a new type never breaks a page. */
  body: z.preprocess(
    (value) =>
      Array.isArray(value)
        ? value.filter((block) => insightBlockSchema.safeParse(block).success)
        : [],
    z.array(insightBlockSchema),
  ),
  related: list(slug).describe("Related article slugs, most relevant first."),
}

export const insightSchema = z.object(summaryShape).transform((insight) => ({
  ...insight,
  // Estimate the reading time from the body when the API leaves it out.
  readMinutes:
    insight.readMinutes ??
    (insight.body.length > 0
      ? Math.max(
          1,
          Math.round(
            insight.body
              .map((block) =>
                "items" in block
                  ? block.items.join(" ")
                  : `${"title" in block ? block.title : ""} ${block.text}`,
              )
              .join(" ")
              .split(/\s+/).length / 200,
          ),
        )
      : undefined),
}))

export type Insight = z.output<typeof insightSchema>
export type InsightBlock = z.output<typeof insightBlockSchema>
export type InsightCategory = Insight["category"]
