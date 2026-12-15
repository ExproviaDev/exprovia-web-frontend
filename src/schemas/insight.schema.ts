/**
 * Content contract for insights (articles) from the live API, matching the
 * backend's public insight service:
 * - GET {BACKEND_API_URL}/insights              published articles, newest first
 * - GET {BACKEND_API_URL}/insights/{slug}       one full article (404 when not published)
 * - GET {BACKEND_API_URL}/insight-categories    topic labels and tags, in admin order
 *
 * The API wraps every response as { success: true, data: ... }. List records
 * are checked one by one, so one malformed article is skipped instead of
 * hiding the whole list. `null`, `""` and missing values all mean "not
 * provided". The list leaves out `body`, `takeaways`, `faqs`, `seo` and
 * `related`.
 *
 * Running text (paragraphs, list items, callouts, table cells, FAQ answers)
 * may hold Markdown marks (***bold italic***, **bold**, *italic*, ~~struck~~,
 * `code`) and [text](link); the InlineText component renders them.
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
    .replace(/\*\*|\[|\]\([^)]*\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section"

/** One block of an article body. Headings become table-of-contents entries. */
export const insightBlockSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("heading"),
      level: z.union([z.literal(2), z.literal(3)]).catch(2),
      id: optional(slug),
      text,
    })
    .transform(({ id, ...block }) => ({
      ...block,
      id: id ?? toAnchor(block.text),
    })),
  z.object({ type: z.literal("paragraph"), text }),
  z.object({
    type: z.literal("list"),
    ordered: z.preprocess(blankToUndefined, z.boolean().default(false)),
    items: z.array(text).min(1),
  }),
  z.object({ type: z.literal("callout"), title: optional(text), text }),
  z.object({ type: z.literal("quote"), text, cite: optional(text) }),
  z.object({
    type: z.literal("image"),
    src: text,
    alt: z.preprocess((value) => value ?? "", z.string()),
    caption: optional(text),
  }),
  z
    .object({
      type: z.literal("table"),
      header: list(z.preprocess((value) => value ?? "", z.string())),
      rows: list(z.array(z.preprocess((value) => value ?? "", z.string()))),
    })
    .refine(({ header, rows }) => header.length > 0 || rows.length > 0),
  z.object({
    type: z.literal("code"),
    language: optional(text),
    code: z.string().refine((value) => value.trim() !== ""),
  }),
])

export const insightSchema = z.object({
  slug: slug.describe("URL slug: the article lives at /insights/{slug}."),
  title: text,
  excerpt: text.describe("One or two sentences for cards and search."),
  category: slug.describe("Topic id from GET /insight-categories."),
  tone: z.enum(["p", "s", "t"]).catch("p"),
  /** Missing when the article has no cover picture yet. */
  cover: z.preprocess(
    (value) =>
      value && typeof value === "object" && "src" in value && value.src
        ? value
        : undefined,
    z
      .object({
        src: text.describe("Image path or full https URL."),
        alt: z.preprocess((value) => value ?? "", z.string()),
      })
      .optional(),
  ),
  publishedAt: date,
  updatedAt: optional(date),
  readMinutes: optional(z.coerce.number().int().positive()),
  author: z
    .preprocess(
      blankToUndefined,
      z
        .object({ name: text, role: optional(text) })
        .default({ name: "Exprovia" }),
    )
    .transform((author) => ({
      name: author.name,
      role: author.role ?? "Editorial team",
    })),
  featured: z.preprocess(blankToUndefined, z.boolean().default(false)),
  seo: optional(
    z.object({
      title: optional(text),
      description: optional(text),
      keywords: z.preprocess(
        (value) =>
          typeof value === "string"
            ? value.split(",")
            : Array.isArray(value)
              ? value
              : [],
        z.array(z.string().trim()).transform((words) => words.filter(Boolean)),
      ),
    }),
  ),
  takeaways: list(text),
  /** Unknown block types are skipped, so a new type never breaks a page. */
  body: z.preprocess(
    (value) =>
      Array.isArray(value)
        ? value.filter((block) => insightBlockSchema.safeParse(block).success)
        : [],
    z.array(insightBlockSchema),
  ),
  faqs: list(z.object({ question: text, answer: text })),
  related: list(slug).describe("Related article slugs, most relevant first."),
})

/** A topic from GET /insight-categories. */
export const insightCategorySchema = z.object({
  id: slug,
  label: text.describe("Filter label on /insights."),
  tag: optional(text).describe("Card tag. Defaults to the label."),
  tone: z.enum(["p", "s", "t"]).catch("p"),
  order: z.preprocess(blankToUndefined, z.number().default(0)),
})

export type InsightBlock = z.output<typeof insightBlockSchema>
export type InsightCategory = string
export type InsightCategoryItem = z.output<typeof insightCategorySchema>
/** An article, with its topic's card tag added by the content service. */
export type Insight = z.output<typeof insightSchema> & { tag: string }
