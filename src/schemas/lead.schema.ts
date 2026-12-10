/**
 * Contract for the contact form (the "lead" form) and the backend's public
 * lead endpoints. The browser calls them directly with the website's public
 * site key (NEXT_PUBLIC_SITE_KEY), so the backend's per-visitor rate limit
 * applies.
 *
 * - GET  /leads/form-options → { serviceOptions: [{ value, label }], budgetOptions: string[] }
 * - POST /leads              → 201 { success, message, leadId }
 *
 * The rules match the backend validator, so most mistakes are caught before
 * the request. The backend still checks that the service and budget match
 * its current options (400 when they are stale).
 */
import { z } from "zod"

export const leadFormOptionsSchema = z.object({
  serviceOptions: z
    .array(z.object({ value: z.string().min(1), label: z.string().min(1) }))
    .catch([]),
  budgetOptions: z.array(z.string().min(1)).catch([]),
})

export type LeadFormOptions = z.output<typeof leadFormOptionsSchema>

/** An optional text field: blank counts as not provided. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || undefined)

/** What the visitor fills in. */
export const leadFieldsSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(255, "Use 255 characters or fewer."),
  email: z
    .string()
    .trim()
    .pipe(z.email("Enter a valid email address."))
    .pipe(z.string().max(255, "Use 255 characters or fewer.")),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^[+0-9 ()-]{6,30}$/.test(value),
      "Enter a valid phone number.",
    )
    .optional()
    .transform((value) => value || undefined),
  company: optionalText(255),
  serviceInterest: optionalText(255),
  goal: optionalText(5000),
  budget: optionalText(255),
  message: z
    .string()
    .trim()
    .min(5, "Tell us a little more (at least 5 characters).")
    .max(5000, "Use 5,000 characters or fewer."),
  marketingConsent: z.boolean(),
  /** Honeypot: hidden from people, so only bots fill it. */
  website: z.string().max(500),
})

export type LeadField = keyof z.input<typeof leadFieldsSchema>

/** The POST /leads body: the fields plus page and campaign details. */
export type LeadRequest = z.output<typeof leadFieldsSchema> & {
  sourcePageUrl: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  referrer?: string
}
