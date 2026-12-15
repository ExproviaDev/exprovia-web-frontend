/**
 * Content contract for solutions: solution groups (the types shown in the
 * Solutions mega menu and as sections on /solutions) and solution pages
 * (/solutions/[slug]).
 *
 * The API must return JSON that parses with these schemas; the page types are
 * inferred from them. The rules match the service page contract:
 * - Only the identity fields, `hero` and `cta` are required on a page.
 * - `null`, `""` and missing values are all treated as "not provided".
 * - A section without items is removed during parsing, so the page and its
 *   on-page navigation hide it. Section headings fall back to defaults.
 * - Unknown icon names and tones fall back instead of failing.
 *
 * Run `npm run schema:solution` after a change to regenerate the JSON Schema
 * files in docs/solution.
 */
import { z } from "zod"
import { hrefSchema, iconNameSchema } from "./servicePage.schema"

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
const icon = optional(iconNameSchema)
  .catch(undefined)
  .describe(
    "Icon: a react-icons/lu export name, e.g. `LuFactory`. When it is null or unknown the site shows `iconUrl`, or else its default icon (`LuSparkles`).",
  )
const iconUrl = optional(z.url({ protocol: /^https$/ }))
  .catch(undefined)
  .describe(
    "Legacy: HTTPS URL of an SVG icon. Shown only when `icon` is null or unknown.",
  )
const tone = z
  .enum(["p", "s", "t"])
  .catch("p")
  .describe("Accent colour: p (primary), s (secondary) or t (tertiary).")
const link = z.object({ label: text, href: hrefSchema })
const fact = z.object({
  value: text.describe('The figure as displayed, e.g. "40%".'),
  label: text.describe("What the figure measures."),
})

// ───────── Solution groups ─────────

/**
 * A solution type. Every group is drawn with the same tile grid on
 * /solutions, so a new group needs content only, not code.
 */
export const solutionGroupSchema = z
  .object({
    id: slug.describe(
      'Stable id that solution pages reference in `group`, e.g. "industry".',
    ),
    anchor: optional(slug).describe(
      'URL anchor of the section on /solutions, e.g. "industries". The menu\'s "View all" link opens /solutions#{anchor}. Defaults to `id`.',
    ),
    label: text.describe(
      'Short name for the mega-menu column and section eyebrow, e.g. "By industry".',
    ),
    title: text.describe("Section heading on /solutions."),
    intro: text.describe("One or two sentences under the section heading."),
    icon,
    iconUrl,
    tone,
    statLabel: optional(text).describe(
      'Plural noun for the hero counter on /solutions, e.g. "industries". The first two groups with a value get a counter.',
    ),
    badge: optional(text).describe(
      'Label on pages in this group and on their related cards, e.g. "Industry solution". Defaults to `label`.',
    ),
    order: z
      .preprocess(blankToUndefined, z.number().int().default(0))
      .describe(
        "Sort position in the menu and on /solutions, lowest first. Ties keep API order.",
      ),
    featured: z
      .preprocess(blankToUndefined, z.boolean().default(false))
      .describe(
        'Show on the homepage. "industry" fills the Industries section and "business-goal" (or "goal") the Solutions by goal section.',
      ),
  })
  .transform((group) => ({ ...group, anchor: group.anchor ?? group.id }))

// ───────── Solution pages ─────────

/** Optional section heading; the page supplies a default. */
const heading = {
  eyebrow: optional(text).describe("Small label above the heading."),
  heading: optional(text).describe("Section heading. Has a default."),
  intro: optional(text).describe("Paragraph under the heading."),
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
  slug: slug.describe("URL slug: the page lives at /solutions/{slug}."),
  name: text.describe("Solution name for menus, cards and the breadcrumb."),
  group: slug.describe(
    "The `id` of the solution group this page belongs to. Pages whose group is not published are left out of the menu and /solutions.",
  ),
  tone,
  icon,
  iconUrl,
  imageUrl: optional(text.regex(/^\/(?!\/)|^https:\/\//))
    .catch(undefined)
    .describe(
      "The solution's picture from the dashboard: an HTTPS URL or a site path. Shown on the homepage goal cards; a card without one (or with an invalid one) shows no picture.",
    ),
  summary: text.describe(
    "One or two sentences for cards, menus and the meta description.",
  ),
  featured: z
    .preprocess(blankToUndefined, z.boolean().default(false))
    .describe(
      'Show as "Most requested" on /solutions. The first featured page wins.',
    ),
  updatedAt: optional(z.iso.date()).describe(
    "ISO date of the last content change, for the sitemap.",
  ),
}

export const solutionPageSummarySchema = z.object(identity)

export const solutionPageSchema = z.object({
  ...identity,
  seo: optional(
    z.object({
      title: optional(text).describe("Page title. Defaults to the name."),
      description: optional(text).describe(
        "Meta description. Defaults to the summary.",
      ),
    }),
  ),
  hero: z.object({
    eyebrow: optional(text).describe(
      "Small label above the heading. Defaults to the group badge.",
    ),
    heading: text.describe("The page's h1."),
    intro: text.describe("Paragraph under the heading."),
    highlights: list(text).describe("Short selling points as a tick list."),
    stats: list(fact).describe("Headline figures."),
  }),
  challenges: section(
    z.object({
      ...heading,
      items: list(z.object({ title: text, description: text })),
    }),
    ({ items }) => items.length > 0,
  ).describe("Problems this solution solves. Hidden when it has no items."),
  capabilities: section(
    z.object({
      ...heading,
      items: list(z.object({ icon, iconUrl, title: text, description: text })),
    }),
    ({ items }) => items.length > 0,
  ).describe("What we build. Hidden when it has no items."),
  process: section(
    z.object({
      ...heading,
      steps: list(
        z.object({
          title: text,
          description: text,
          duration: optional(text).describe('e.g. "Weeks 2–3".'),
        }),
      ),
    }),
    ({ steps }) => steps.length > 0,
  ).describe("Delivery steps. Hidden when it has no steps."),
  results: section(
    z.object({
      ...heading,
      items: list(fact),
      note: optional(text).describe("Basis for the figures."),
    }),
    ({ items }) => items.length > 0,
  ).describe("Outcomes. Hidden when it has no items."),
  demo: section(
    z.object({
      ...heading,
      scenarios: list(
        z.object({
          label: text.describe('Tab label, e.g. "Product question".'),
          channel: optional(text).describe(
            'Where the conversation happens, e.g. "Website chat" or "WhatsApp".',
          ),
          messages: list(
            z.object({
              from: z
                .enum(["customer", "agent", "system"])
                .catch("agent")
                .describe(
                  "Who speaks: customer, agent (the AI) or system (a status line such as “Order looked up in Shopify”).",
                ),
              text,
            }),
          ).describe("The conversation, in order. Played back one by one."),
          outcome: optional(text).describe(
            "What the conversation achieved, shown when playback ends.",
          ),
        }),
      ).transform((scenarios) =>
        scenarios.filter(({ messages }) => messages.length > 0),
      ),
    }),
    ({ scenarios }) => scenarios.length > 0,
  ).describe(
    "Interactive demo: example conversations the visitor can play. Hidden when it has no scenarios with messages.",
  ),
  testimonial: optional(
    z.object({
      quote: text,
      name: text,
      role: text.describe('e.g. "Head of Support, Lumora Clinics".'),
      avatar: optional(
        z.object({ src: z.string().trim().min(1), alt: z.string() }),
      ).describe("Photo. Initials are shown without one."),
      metric: optional(fact).describe("A figure shown beside the quote."),
    }),
  ).describe("Client quote. Hidden when missing."),
  serviceIds: list(slug).describe(
    "Catalog service ids (see /services), most relevant first.",
  ),
  faqs: section(
    z.object({
      ...heading,
      items: list(z.object({ question: text, answer: text })),
    }),
    ({ items }) => items.length > 0,
  ).describe("Questions and answers. Hidden when it has no items."),
  related: list(slug).describe(
    "Related solution slugs, most relevant first. Pages from the same group fill the remaining places up to three.",
  ),
  cta: z.object({
    heading: text,
    text: text,
    primary: optional(link).describe(
      "Main button. Defaults to the consultation link.",
    ),
    highlights: list(text),
  }),
})

export type SolutionGroup = z.output<typeof solutionGroupSchema>
/** What the API sends for a group, before defaults. */
export type SolutionGroupInput = z.input<typeof solutionGroupSchema>
export type SolutionPage = z.output<typeof solutionPageSchema>
export type SolutionPageSummary = z.output<typeof solutionPageSummarySchema>
/** What the API sends, before defaults and clean-up. */
export type SolutionPageInput = z.input<typeof solutionPageSchema>
