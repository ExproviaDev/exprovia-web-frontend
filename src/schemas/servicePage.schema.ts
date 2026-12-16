/**
 * Content contract for service detail pages (/services/[category]/[slug]).
 *
 * This schema is the single source of truth for the backend: the API must
 * return JSON that parses with `servicePageSchema`, and the TypeScript types
 * used by the page are inferred from it. See docs/service-page-schema.md.
 *
 * Rules every field follows:
 * - Only the identity fields, `hero` and `cta` are required.
 * - `null`, `""` and missing values are all treated as "not provided".
 * - A section without content (missing, or with an empty main list) is
 *   removed during parsing, so the page and its on-page navigation hide it.
 * - Unknown icon names fall back to a neutral icon instead of failing.
 * - Page-specific extra content goes in `extraSections`, built from a fixed
 *   set of block types so every page keeps the same design language.
 */
import { z } from "zod"
import { defaultIconName, isIconName } from "../components/ui/iconNames"

// ───────── Primitives ─────────

const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === "string" && value.trim() === "")
    ? undefined
    : value

/** Wraps a schema so null, "" and missing all parse as `undefined`. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional())

/** A list that may be null or missing; parses to an array. */
const list = <T extends z.ZodType>(item: T) =>
  z.preprocess((value) => value ?? [], z.array(item))

const text = z.string().trim().min(1)

/** Same-page anchor (#id), site path (/path) or external HTTPS URL. */
export const hrefSchema = text.regex(
  /^(#[A-Za-z][\w-]*|\/(?!\/)\S*|https:\/\/\S+)$/,
  "Expected #anchor, /path or https:// URL",
)

const link = z.object({ label: text, href: hrefSchema })

/** An absolute HTTPS URL, such as a Cloudinary image or video. */
const httpsUrl = text.regex(/^https:\/\/\S+$/, "Expected an HTTPS URL")

/**
 * An icon: a react-icons/lu (5.7.0) export name such as "LuShoppingCart".
 * Legacy names such as "cart" still parse. Any other name fails, so the
 * field falls back to the default icon, or to no icon where it is optional.
 */
export const iconNameSchema = z
  .string()
  .trim()
  .refine(isIconName, "Unknown icon name")
  .meta({ examples: ["LuShoppingCart", "LuChartLine"] })

const icon = iconNameSchema.catch(defaultIconName)

/** Anchor id for a section, for example "compliance". */
const sectionId = text.regex(
  /^[a-z][a-z0-9-]*$/,
  "Use lowercase letters, digits and hyphens",
)

/** Heading block shared by every section. */
const heading = {
  /** Small label above the heading. */
  eyebrow: optional(text),
  heading: text,
  intro: optional(text),
  /** Overrides the default label in the sticky on-page navigation. */
  navLabel: optional(text),
}

/**
 * An optional section: removed when missing or when `hasContent` is false,
 * so the renderer never sees an empty section.
 */
const section = <T extends z.ZodType>(
  schema: T,
  hasContent: (value: z.output<T>) => boolean,
) =>
  optional(schema)
    .transform((value) =>
      value !== undefined && hasContent(value) ? value : undefined,
    )
    .optional()

const nonEmpty = <T>(items: readonly T[]) =>
  items.length > 0 ? (items as readonly [T, ...T[]]) : undefined

// ───────── Built-in sections ─────────

const hero = z.object({
  eyebrow: optional(text),
  heading: text,
  intro: text,
  /** Defaults to the page `cta`. */
  primary: optional(link),
  secondary: optional(link),
  highlights: list(text),
  /**
   * Picture beside the hero copy: a site path or an HTTPS URL (Cloudinary).
   * Without it the page shows its chat demo or its category's picture.
   */
  image: optional(
    z.object({
      src: text.regex(
        /^\/(?!\/)|^https:\/\//,
        "Expected a site path or an HTTPS URL",
      ),
      alt: z.preprocess((value) => value ?? "", z.string().trim()),
    }),
  ).catch(undefined),
  /**
   * The hero media chosen in the dashboard: a picture or a video, each with
   * its alt text. The backend always sends all five, null when unset; a
   * malformed value is dropped, so the page still renders.
   */
  imageUrl: optional(httpsUrl).catch(undefined),
  imageAlt: optional(text).catch(undefined),
  videoUrl: optional(httpsUrl).catch(undefined),
  videoAlt: optional(text).catch(undefined),
  /** Picture shown until the video plays; may be missing. */
  videoPoster: optional(httpsUrl).catch(undefined),
})

const fact = z.object({ value: text, label: text })

const problems = z.object({
  ...heading,
  /** Column labels; default to "Today" and "With Exprovia". */
  labels: optional(z.object({ before: text, after: text })),
  items: list(z.object({ before: text, after: text })),
})

const useCases = z.object({
  ...heading,
  items: list(
    z.object({
      icon,
      title: text,
      description: text,
      examples: list(text),
    }),
  ),
})

const iconCard = z.object({ icon, title: text, description: text })

const features = z.object({ ...heading, items: list(iconCard) })

const architecture = z.object({
  ...heading,
  stages: list(
    z.object({
      /** Small label such as "01 / Channel". */
      label: text,
      title: text,
      items: list(text),
    }),
  ),
  note: optional(text),
})

export const integrationItemSchema = z.object({
  name: text,
  /** File name (without .svg) in public/icons, for brand logos. */
  logo: optional(text.regex(/^[a-z0-9-]+$/)).catch(undefined),
  /** Generic glyph for non-brand items. */
  icon: optional(iconNameSchema).catch(undefined),
})

const integrations = z.object({
  ...heading,
  groups: list(
    z.object({
      title: text,
      icon,
      description: optional(text),
      items: list(integrationItemSchema),
    }),
  ),
  note: optional(text),
  /** "Don't see your tool?" call-out under the groups. */
  custom: optional(
    z.object({ heading: text, description: optional(text), link }),
  ),
})

const weeks = z
  .tuple([z.number().int().positive(), z.number().int().positive()])
  .refine(([start, end]) => start <= end, "Start week must not exceed end")

const process = z.object({
  ...heading,
  steps: list(
    z.object({
      title: text,
      icon,
      /** Display text such as "Week 1–2" or "Ongoing". */
      timing: text,
      /** First and last week; omit for ongoing work after launch. */
      weeks: optional(weeks),
      description: text,
      deliverables: list(text),
    }),
  ),
})

const engagements = z.object({
  ...heading,
  plans: list(
    z.object({
      name: text,
      badge: optional(text),
      price: text,
      timing: optional(text),
      description: optional(text),
      includes: list(text),
      /** Defaults to the page `cta`. */
      cta: optional(link),
      /** Highlights the plan. Use on one plan at most. */
      featured: optional(z.boolean()),
    }),
  ),
  note: optional(text),
})

const trust = z.object({ ...heading, items: list(iconCard) })

const proof = z.object({
  eyebrow: optional(text),
  heading: text,
  description: text,
  points: list(text),
  link,
})

const faq = z.object({
  /** Defaults to "FAQ". */
  eyebrow: optional(text),
  /** Defaults to "Questions about <name>". */
  heading: optional(text),
  intro: optional(text),
  navLabel: optional(text),
  items: list(z.object({ question: text, answer: text })),
})

const chatMessage = z.object({
  from: z.enum(["user", "bot"]),
  text,
  chips: optional(z.array(text)),
  card: optional(z.object({ label: text, title: text, meta: text })),
})

const chatScenario = z.object({
  id: text,
  label: text,
  messages: list(chatMessage),
  outcome: text,
})

// ───────── Extra sections ─────────

/** Built-in sections, in page order. Extra sections are placed after one. */
export const sectionKeys = [
  "hero",
  "problems",
  "useCases",
  "features",
  "architecture",
  "integrations",
  "process",
  "engagements",
  "trust",
  "faq",
] as const
export type SectionKey = (typeof sectionKeys)[number]

/** Anchor ids used by built-in sections; extra sections may not reuse them. */
export const reservedSectionIds = [
  "main",
  "overview",
  "use-cases",
  "features",
  "how-it-works",
  "integrations",
  "process",
  "pricing",
  "security",
  "faq",
] as const

const extraBase = {
  ...heading,
  /** Anchor id; appears in the on-page navigation when `navLabel` is set. */
  id: sectionId.refine(
    (id) => !(reservedSectionIds as readonly string[]).includes(id),
    "This id is used by a built-in section",
  ),
  /** Built-in section this block follows. Defaults to "trust" (before FAQ). */
  after: optional(z.enum(sectionKeys)).transform((value) => value ?? "trust"),
  /** Background treatment, from the page's existing palette. */
  background: optional(
    z.enum(["plain", "dotted", "lavender", "peach"]),
  ).transform((value) => value ?? "plain"),
}

export const extraSectionSchema = z.discriminatedUnion("type", [
  /** Icon cards in a three-column grid (like Use cases). */
  z.object({
    ...extraBase,
    type: z.literal("cards"),
    items: list(
      z.object({
        icon: optional(iconNameSchema).catch(undefined),
        title: text,
        description: text,
        tags: list(text),
      }),
    ),
  }),
  /** Ticked statements in two columns. */
  z.object({ ...extraBase, type: z.literal("checklist"), items: list(text) }),
  /** Large figures with labels (like the hero facts bar). */
  z.object({ ...extraBase, type: z.literal("stats"), items: list(fact) }),
  /** Before → after rows (like the Problems section). */
  z.object({
    ...extraBase,
    type: z.literal("comparison"),
    labels: optional(z.object({ before: text, after: text })),
    items: list(z.object({ before: text, after: text })),
  }),
  /** Plain paragraphs. HTML is not rendered. */
  z.object({ ...extraBase, type: z.literal("text"), items: list(text) }),
  /** Call-to-action panel (like the proof panel). */
  z.object({
    ...extraBase,
    type: z.literal("cta"),
    items: list(text),
    link,
  }),
])

export type ExtraSection = z.output<typeof extraSectionSchema>
export type ExtraSectionType = ExtraSection["type"]

/**
 * Parses each extra section on its own. Invalid or unknown block types are
 * skipped with a warning, so the backend can add a new block type before
 * the site supports it without breaking the page. Blocks without content
 * (except `cta`, whose items are optional) and duplicate ids are dropped.
 */
const extraSections = list(z.unknown()).transform((blocks) => {
  const seen = new Set<string>()
  return blocks.flatMap((block, index): ExtraSection[] => {
    const result = extraSectionSchema.safeParse(block)
    if (!result.success) {
      console.warn(
        `Skipping extraSections[${index}]: ${result.error.issues
          .map((issue) => `${issue.path.join(".")} ${issue.message}`)
          .join("; ")}`,
      )
      return []
    }
    const data = result.data
    if (seen.has(data.id) || (data.type !== "cta" && !data.items.length))
      return []
    seen.add(data.id)
    return [data]
  })
})

// ───────── Page ─────────

export const servicePageSchema = z.object({
  /** URL segment under /services, for example "ai-chatbots". */
  slug: sectionId,
  /** Short name for breadcrumbs, FAQ heading and structured data. */
  name: text,
  /** Page <title>. */
  title: text,
  /** Meta description, 120–160 characters recommended. */
  description: text,
  /** Default consultation link: sticky nav button and fallback for CTAs. */
  cta: link,

  hero,
  facts: list(fact),
  problems: section(problems, (s) => s.items.length > 0),
  useCases: section(useCases, (s) => s.items.length > 0),
  features: section(features, (s) => s.items.length > 0),
  architecture: section(architecture, (s) => s.stages.length > 0),
  integrations: section(integrations, (s) => s.groups.length > 0),
  process: section(process, (s) => s.steps.length > 0),
  engagements: section(engagements, (s) => s.plans.length > 0),
  trust: section(trust, (s) => s.items.length > 0),
  proof: optional(proof),
  faq: section(faq, (s) => s.items.length > 0),
  extraSections,

  /** Interactive chat demo beside the hero. Only for chatbot-style services. */
  chatScenarios: list(chatScenario)
    .transform((scenarios) =>
      nonEmpty(
        scenarios.flatMap((scenario) => {
          const messages = nonEmpty(scenario.messages)
          return messages ? [{ ...scenario, messages }] : []
        }),
      ),
    )
    .optional(),
})

/** A parsed, render-ready service page. */
export type ServiceDetail = z.output<typeof servicePageSchema>
/** What the API may send (before defaults and normalisation). */
export type ServicePageInput = z.input<typeof servicePageSchema>

/** One entry of the published service page index. */
export const servicePageSummarySchema = z.object({
  slug: sectionId,
  name: text,
  /** ISO date of the last content change, used for the sitemap. */
  updatedAt: optional(z.iso.datetime({ offset: true })),
})
export type ServicePageSummary = z.output<typeof servicePageSummarySchema>
