/**
 * Content contract for client reviews: the homepage carousel and /reviews.
 *
 * GET /reviews returns an array of these (inside { success, data }), in
 * display order: only the requesting site's live reviews (the API knows the
 * site from its key). GET /reviews/summary returns their average and count. Records are checked one by one, so one malformed review is
 * skipped instead of hiding the section.
 * - `null`, `""` and missing values all mean "not provided".
 * - Without `avatarUrl` the card shows the reviewer's initial.
 *
 * Run `npm run schema:review` after a change to regenerate
 * docs/review/review.schema.json.
 */
import { z } from "zod"

const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === "string" && value.trim() === "")
    ? undefined
    : value

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional())

const text = z.string().trim().min(1)

export const reviewSchema = z.object({
  id: text.describe(
    "Stable id, unique among reviews: the review's uuid in the dashboard.",
  ),
  name: text.describe(
    "Reviewer name or marketplace username, as published with permission.",
  ),
  project: optional(text).describe(
    'Project type shown under the name, e.g. "AI support chatbot".',
  ),
  quote: text.describe("The review text, without quotation marks."),
  rating: z.coerce
    .number()
    .int()
    .min(1)
    .max(5)
    .describe("Star rating, a whole number from 1 to 5."),
  avatarUrl: optional(
    text.regex(/^\/(?!\/)|^https:\/\//, "Expected a site path or an HTTPS URL"),
  )
    .catch(undefined)
    .describe(
      "The client's photo or logo: an HTTPS URL (e.g. Cloudinary) or a site path. Shown as a circle, so a square picture of at least 96 × 96 px works best. Without it the card shows the first letter of the name.",
    ),
  tone: optional(z.enum(["p", "s", "t"]))
    .catch(undefined)
    .describe(
      "Accent colour behind the initial: p, s or t. Defaults to rotating by position.",
    ),
  featured: z
    .preprocess(blankToUndefined, z.boolean().default(false))
    .describe("Quote it at the top of /reviews. The first featured one wins."),
})

export type ReviewRecord = z.output<typeof reviewSchema>

/**
 * GET /reviews/summary: the average rating and number of the site's live
 * reviews, worked out by the API. `average` is rounded to one decimal and
 * is null while the site has no reviews.
 */
export const reviewSummarySchema = z.object({
  average: z.number().min(1).max(5).nullable(),
  count: z.number().int().min(0),
})
