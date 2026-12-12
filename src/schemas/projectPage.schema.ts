/**
 * Content contract for Work: the cards on /work and the homepage, and the
 * project page at /work/{slug}.
 *
 * The API must return JSON that parses with these schemas; the types are
 * inferred from them. Each response is wrapped in { success, data }.
 * - GET /work returns an array of cards (`projectSchema`).
 *   ?featured=true returns the homepage cards.
 * - GET /work/categories returns the filters (`workCategorySchema`).
 * - GET /work/{slug} returns one page (`projectPageSchema`): the card
 *   fields plus the page sections.
 *
 * Rules:
 * - `null`, `""` and missing values all mean "not provided".
 * - An optional section without items is removed during parsing, so the page
 *   and its on-page navigation hide it. Section headings fall back to
 *   defaults.
 * - Unknown icon names, tones and mockups fall back instead of failing.
 *
 * Run `npm run schema:project` after a change to regenerate
 * docs/project/project.schema.json.
 */
import { z } from "zod"
import { defaultIconName } from "../components/ui/iconNames"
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
const icon = iconNameSchema
  .catch(defaultIconName)
  .describe(
    "Icon: a react-icons/lu export name, e.g. `LuShoppingCart`. Unknown names fall back to `LuSparkles`.",
  )
const tone = z
  .enum(["p", "s", "t"])
  .catch("p")
  .describe("Accent colour: p (primary), s (secondary) or t (tertiary).")
const src = text
  .regex(/^\/(?!\/)|^https:\/\//, "Expected a site path or HTTPS URL")
  .describe("Site path (/images/...) or HTTPS URL.")
const image = z.object({
  src,
  alt: text.describe("What the image shows, for screen readers."),
})
const link = z.object({ label: text, href: hrefSchema })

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

/** A Work category, used as a filter on /work. */
export const workCategorySchema = z.object({
  slug: slug.describe('Filter id, e.g. "web-platforms".'),
  name: text.describe('Filter label, e.g. "Web platforms".'),
})

/** The built-in device mockups a card can show instead of a picture. */
export const projectMockups = ["workwise", "fixflow", "examly"] as const

const visual = z
  .discriminatedUnion("kind", [
    z.object({
      kind: z.literal("image"),
      src,
      alt: text,
    }),
    z.object({
      kind: z.literal("mockup"),
      mockup: z.enum(projectMockups).catch("workwise"),
    }),
    z.object({ kind: z.literal("video") }),
  ])
  .catch({ kind: "video" })
  .describe(
    'Card visual. "image": a picture, ideally a 16:10 screenshot. "mockup": a built-in device mockup. "video": the homepage featured-work clip, also used when the visual is invalid.',
  )

const result = z.object({
  value: text.describe('The figure as displayed, e.g. "80%" or "4 hrs".'),
  label: text.describe("What the figure measures."),
  detail: optional(text).describe(
    "Basis or context, shown on the project page only.",
  ),
})

// ───────── Card (listing) ─────────

const card = {
  id: slug.describe(
    "Stable id and URL slug: the project page lives at /work/{id}.",
  ),
  client: text.describe("Client or product name."),
  sector: text.describe(
    'Industry and product type, e.g. "HR platform · SaaS".',
  ),
  tone,
  categories: list(workCategorySchema).describe(
    "Work categories this project appears under: the filters on /work.",
  ),
  tags: list(text).describe("Short labels for the project."),
  headline: text.describe("Result-led title for cards and the page's h1."),
  summary: text.describe(
    "One or two sentences for cards and the meta description.",
  ),
  visual,
  overlay: z
    .object({ title: text, text })
    .describe("Glass caption laid over the visual."),
  results: list(result).describe(
    "Headline results, most important first. Cards show all; the page hero shows the first three.",
  ),
  stack: list(text).describe("Main technologies, shown as tags on cards."),
  featured: z
    .preprocess(blankToUndefined, z.boolean().default(false))
    .describe('Shown in the homepage "Selected work" grid.'),
  hasPage: z
    .preprocess(blankToUndefined, z.boolean().default(true))
    .describe(
      "Whether GET /work/{id} returns a page. Cards link to it when true.",
    ),
  story: optional(link).describe(
    "Optional longer story elsewhere, such as a case study.",
  ),
  updatedAt: optional(z.iso.date()).describe(
    "ISO date of the last content change, for the sitemap.",
  ),
}

export const projectSchema = z.object(card)

// ───────── Page ─────────

export const projectPageSchema = z.object({
  ...card,
  seo: optional(
    z.object({
      title: optional(text).describe(
        'Page title. Defaults to "{client} project".',
      ),
      description: optional(text).describe(
        "Meta description. Defaults to the summary.",
      ),
    }),
  ),
  hero: optional(
    z.object({
      eyebrow: optional(text).describe(
        "Label above the h1. Defaults to the sector.",
      ),
      intro: optional(text).describe(
        "Paragraph under the h1. Defaults to the summary.",
      ),
      cover: optional(image).describe(
        "Screenshot in a browser frame on the right, 16:10 such as 2400×1500. Without it the card visual is shown.",
      ),
      liveUrl: optional(z.url({ protocol: /^https$/ })).describe(
        'Public HTTPS address of the live product. Adds a "Visit live site" button.',
      ),
    }),
  ),
  facts: list(z.object({ label: text, value: text })).describe(
    'Project facts in the bar under the hero, e.g. { "label": "Timeline", "value": "10 weeks" }. Four to six read best.',
  ),
  services: list(text).describe("What we did, shown as tags in the hero."),
  overview: section(
    z.object({
      ...heading,
      challenge: optional(text).describe("The problem before the project."),
      solution: optional(text).describe("What we built and why."),
      outcome: optional(text).describe("What changed after launch."),
    }),
    ({ challenge, solution, outcome }) =>
      Boolean(challenge ?? solution ?? outcome),
  ).describe(
    "Challenge, solution and outcome. Hidden when all three are empty.",
  ),
  highlights: section(
    z.object({
      ...heading,
      items: list(z.object({ icon, title: text, description: text })),
    }),
    ({ items }) => items.length > 0,
  ).describe("Key features. Hidden when it has no items."),
  gallery: section(
    z.object({
      ...heading,
      items: list(
        image.extend({
          caption: optional(text).describe(
            "Short caption under the screenshot.",
          ),
        }),
      ),
    }),
    ({ items }) => items.length > 0,
  ).describe(
    "Product screenshots in browser frames, 16:10. The first is shown large. Hidden when it has no items.",
  ),
  process: section(
    z.object({
      ...heading,
      steps: list(
        z.object({
          title: text,
          description: text,
          duration: optional(text).describe('e.g. "Weeks 2–4".'),
        }),
      ),
    }),
    ({ steps }) => steps.length > 0,
  ).describe("How the project was delivered. Hidden when it has no steps."),
  resultsNote: optional(text).describe(
    "Basis for the results, shown under the results section.",
  ),
  techStack: list(
    z.object({
      group: text.describe(
        'e.g. "Frontend", "Backend", "AI", "Infrastructure".',
      ),
      items: z.array(text).min(1),
    }),
  ).describe("Technology by layer. Without it the card `stack` is shown."),
  sectionHeadings: optional(
    z.object({
      results: optional(z.object(heading)),
      techStack: optional(z.object(heading)),
      related: optional(z.object(heading)),
    }),
  ).describe(
    "Headings for the results, tech stack and related sections. Each has a default.",
  ),
  testimonial: optional(
    z.object({
      quote: text,
      name: optional(text).describe("Defaults to the client name."),
      role: optional(text).describe('e.g. "Head of Operations, Workwise".'),
      avatar: optional(image),
    }),
  ).describe("Client quote. Hidden when missing."),
  related: list(slug).describe(
    "Related project ids, most relevant first. Other projects fill the remaining places, up to three.",
  ),
  cta: optional(link).describe(
    'Main button in the hero and the on-page navigation. Defaults to "Start a similar project", linking to the contact form.',
  ),
})

export type WorkCategory = z.output<typeof workCategorySchema>
export type ProjectInput = z.input<typeof projectSchema>
export type Project = z.output<typeof projectSchema>
export type ProjectVisual = Project["visual"]
export type ProjectPageInput = z.input<typeof projectPageSchema>
export type ProjectPage = z.output<typeof projectPageSchema>
