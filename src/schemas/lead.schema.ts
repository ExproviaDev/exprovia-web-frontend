/**
 * Contract for the contact form (the "lead" form). The browser talks only to
 * this site's routes, which call the backend with the server's site key:
 *
 * - GET  /api/leads/form-options → backend GET /leads/form-options:
 *   { serviceOptions: [{ value, label }], budgetOptions: string[] }
 * - POST /api/leads → backend POST /leads: 201 { success, message, leadId }
 *
 * The rules match the backend validator. The browser checks them so the
 * visitor sees mistakes at once, and /api/leads checks them again before
 * anything reaches the backend. The backend still checks that the service
 * and budget match its current options (400 when they are stale).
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
  marketingConsent: z.boolean().default(false),
  /** Honeypot: hidden from people, so only bots fill it. */
  website: z.string().max(500).default(""),
})

export type LeadField = keyof z.input<typeof leadFieldsSchema>

/** The POST /api/leads body: the fields plus page and campaign details. */
export const leadRequestSchema = leadFieldsSchema.extend({
  sourcePageUrl: z.url({ protocol: /^https?$/ }).max(2000),
  utmSource: optionalText(255),
  utmMedium: optionalText(255),
  utmCampaign: optionalText(255),
  referrer: optionalText(2000),
})

/** What the browser sends. */
export type LeadRequest = z.input<typeof leadRequestSchema>
/** What /api/leads forwards to the backend, after validation. */
export type LeadSubmission = z.output<typeof leadRequestSchema>
