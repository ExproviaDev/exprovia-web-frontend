/**
 * Content contract for solution pages (/solutions/[slug]).
 *
 * The API must return JSON that parses with `solutionPageSchema`; the page
 * types are inferred from it. The rules match the service page contract:
 * - Only the identity fields, `hero` and `cta` are required.
 * - `null`, `""` and missing values are all treated as "not provided".
 * - A section without items is removed during parsing, so the page and its
 *   on-page navigation hide it. Section headings fall back to defaults.
 * - Unknown icon names fall back to a neutral icon instead of failing.
 */
import { z } from "zod"
import { serviceIconNames } from "../components/ui/serviceIconPaths"
import { hrefSchema } from "./servicePage.schema"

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
const icon = z.enum(serviceIconNames).catch("spark")
const link = z.object({ label: text, href: hrefSchema })
const fact = z.object({ value: text, label: text })

export const solutionGroupIds = ["industry", "goal", "popular"] as const

/** Optional section heading; the page supplies a default. */
const heading = {
  eyebrow: optional(text),
  heading: optional(text),
  intro: optional(text),
}

/** An optional section, removed when missing or when it has no items. */
const section = <T extends z.ZodType>(
  schema: T,
  hasContent: (value: z.output<T>) => boolean,
) =>
  optional(schema)
    .transform((value) =>
      value !== undefined && hasContent(value) ? value : undefined,
    )
    .optional()

/** Fields shared by the full page and the published index. */
const identity = {
  slug,
  name: text,
  group: z.enum(solutionGroupIds),
  tone: z.enum(["p", "s", "t"]).catch("p"),
  icon,
  /** One or two sentences for cards, menus and the meta description. */
  summary: text,
  /** ISO date of the last content change, for the sitemap. */
  updatedAt: optional(z.iso.date()),
}

export const solutionPageSummarySchema = z.object(identity)

export const solutionPageSchema = z.object({
  ...identity,
  seo: optional(
    z.object({ title: optional(text), description: optional(text) }),
  ),
  hero: z.object({
    eyebrow: optional(text),
    heading: text,
    intro: text,
    highlights: list(text),
    stats: list(fact),
  }),
  challenges: section(
    z.object({
      ...heading,
      items: list(z.object({ title: text, description: text })),
    }),
    ({ items }) => items.length > 0,
  ),
  capabilities: section(
    z.object({
      ...heading,
      items: list(z.object({ icon, title: text, description: text })),
    }),
    ({ items }) => items.length > 0,
  ),
  process: section(
    z.object({
      ...heading,
      steps: list(
        z.object({
          title: text,
          description: text,
          duration: optional(text),
        }),
      ),
    }),
    ({ steps }) => steps.length > 0,
  ),
  results: section(
    z.object({ ...heading, items: list(fact), note: optional(text) }),
    ({ items }) => items.length > 0,
  ),
  /** Catalog service ids (see /services), most relevant first. */
  serviceIds: list(slug),
  faqs: section(
    z.object({
      ...heading,
      items: list(z.object({ question: text, answer: text })),
    }),
    ({ items }) => items.length > 0,
  ),
  /** Related solution slugs, most relevant first. */
  related: list(slug),
  cta: z.object({
    heading: text,
    text: text,
    primary: optional(link),
    highlights: list(text),
  }),
})

export type SolutionPage = z.output<typeof solutionPageSchema>
export type SolutionPageSummary = z.output<typeof solutionPageSummarySchema>
export type SolutionGroupId = (typeof solutionGroupIds)[number]
/** What the API (or mock) sends, before defaults and clean-up. */
export type SolutionPageInput = z.input<typeof solutionPageSchema>
