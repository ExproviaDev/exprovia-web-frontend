/**
 * Content contract for service categories from the live API:
 * GET {BACKEND_API_URL}/service-categories?featured=true
 *
 * The API wraps every response as { success: true, data: ... }. Records are
 * checked one by one, so one malformed category is skipped instead of
 * hiding the whole homepage section. `null`, `""` and missing values all mean
 * "not provided".
 */
import { z } from "zod"

const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === "string" && value.trim() === "")
    ? undefined
    : value

const optionalText = z.preprocess(
  blankToUndefined,
  z.string().trim().min(1).optional(),
)
const list = <T extends z.ZodType>(item: T) =>
  z.preprocess((value) => value ?? [], z.array(item))
const flag = z.preprocess(blankToUndefined, z.boolean().default(false))

export { apiEnvelope } from "./apiEnvelope"

/** A service inside a category, as listed by the API. */
export const categoryServiceSchema = z.object({
  slug: z.string().trim().min(1),
  title: z.string().trim().min(1),
  shortDescription: optionalText,
  icon: optionalText,
  cardPoints: list(z.string()),
  pagePublished: flag,
  isFeatured: flag,
})

export type CategoryService = z.output<typeof categoryServiceSchema>

const detailItem = z.object({
  title: z.string().trim().min(1),
  text: z.string().trim().min(1),
})
/** Keeps the valid entries of a list and drops the rest. */
const validEntries = <T extends z.ZodType>(item: T) =>
  z.preprocess(
    (value) =>
      Array.isArray(value)
        ? value.filter((entry) => item.safeParse(entry).success)
        : [],
    z.array(item),
  )

/**
 * The category page's Overview section (the `details` object of
 * GET /service-categories/{slug}). Without a title, or with nothing to show
 * under it, the section is left out.
 */
export const serviceCategoryDetailsSchema = z.object({
  title: z.string().trim().min(1),
  /** Words after the title, shown in the accent colour. */
  accent: optionalText,
  /** Paragraphs; the first one is shown larger. */
  intro: validEntries(z.string().trim().min(1)),
  /** "Right for you if" points. */
  fit: validEntries(z.string().trim().min(1)),
  benefits: validEntries(detailItem),
  /** "How a project runs" steps, in order. */
  approach: validEntries(detailItem),
})

export type ServiceCategoryDetails = z.output<
  typeof serviceCategoryDetailsSchema
>

/** `details` when it is valid, otherwise undefined (never fails the record). */
export const optionalCategoryDetails = z.preprocess(
  (value) => serviceCategoryDetailsSchema.safeParse(value).data,
  serviceCategoryDetailsSchema.optional(),
)

export const serviceCategorySchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z][a-z0-9-]*$/, "Use lowercase letters, digits and hyphens"),
  name: z.string().trim().min(1),
  tagline: optionalText,
  description: optionalText,
  /** Longer text written for the homepage card. */
  cardDescription: optionalText,
  tags: list(z.string().trim().min(1)),
  /**
   * A react-icons/lu name, e.g. "LuMessageCircle", or a legacy name such as
   * "chat". See src/components/ui/iconNames.ts.
   */
  icon: optionalText,
  /** Brand colour as a hex value, e.g. "#5B3DF5". */
  color: optionalText,
  imageUrl: optionalText,
  isFeatured: flag,
  /**
   * How many live services the category has. A paged answer lists only the
   * first few in `services`; an older backend leaves it out.
   */
  serviceCount: z.preprocess(
    blankToUndefined,
    z.number().int().nonnegative().optional().catch(undefined),
  ),
  services: list(categoryServiceSchema),
  details: optionalCategoryDetails,
})

export type ServiceCategory = z.output<typeof serviceCategorySchema>

/**
 * A column of the Services mega menu, and the site's index of every
 * category and every service in it (not paged):
 * GET {BACKEND_API_URL}/service-categories/menu
 */
export const serviceMenuCategorySchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z][a-z0-9-]*$/, "Use lowercase letters, digits and hyphens"),
  name: z.string().trim().min(1),
  /** The column's icon: a react-icons/lu name, as on the category. */
  icon: optionalText,
  services: list(
    z.object({
      slug: z
        .string()
        .trim()
        .regex(
          /^[a-z][a-z0-9-]*$/,
          "Use lowercase letters, digits and hyphens",
        ),
      name: z.string().trim().min(1),
      /** The service has its own page at /services/{category}/{slug}. */
      hasPage: flag,
    }),
  ),
})

export type ServiceMenuCategory = z.output<typeof serviceMenuCategorySchema>
