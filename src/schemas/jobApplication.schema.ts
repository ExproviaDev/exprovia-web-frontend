/**
 * Contract for the job application form on each job page. The browser posts
 * multipart/form-data to this site's POST /api/careers/applications, which
 * checks the same rules again and forwards the application to the backend's
 * POST /careers/applications with the server's site key.
 */
import { z } from "zod"

/** The CV: PDF or Word, up to 5 MB. */
export const CV_MAX_BYTES = 5 * 1024 * 1024
export const cvTypes: Readonly<Record<string, string>> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
}
/** For the file input's `accept`. */
export const cvAccept = ".pdf,.doc,.docx," + Object.keys(cvTypes).join(",")

/** Why a CV file is refused, or undefined when it is fine. */
export function cvProblem(
  file: { name: string; size: number; type: string } | null | undefined,
): string | undefined {
  if (!file || file.size === 0) return "Attach your CV."
  const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
  if (!(file.type in cvTypes) && !["pdf", "doc", "docx"].includes(extension))
    return "Use a PDF or Word file."
  if (file.size > CV_MAX_BYTES) return "Use a file of 5 MB or less."
  return undefined
}

/** An optional text field: blank counts as not provided. */
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max.toLocaleString("en-US")} characters or fewer.`)
    .optional()
    .transform((value) => value || undefined)

/** An optional http(s) link: blank counts as not provided. */
const optionalLink = z
  .string()
  .trim()
  .max(500, "Use 500 characters or fewer.")
  .refine(
    (value) => value === "" || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(value),
    "Enter a full link, starting with https://",
  )
  .optional()
  .transform((value) => value || undefined)

/** The text fields of an application. The CV is checked by cvProblem. */
export const jobApplicationSchema = z.object({
  /** The job's slug. */
  job: z.string().trim().min(1).max(160),
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(255, "Use 255 characters or fewer."),
  email: z
    .string()
    .trim()
    .pipe(z.email("Enter a valid email address."))
    .pipe(z.string().max(254, "Use 254 characters or fewer.")),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^[+0-9 ()-]{6,30}$/.test(value),
      "Enter a valid phone number.",
    )
    .optional()
    .transform((value) => value || undefined),
  location: optionalText(255),
  linkedinUrl: optionalLink,
  portfolioUrl: optionalLink,
  coverLetter: optionalText(5000),
  consent: z.literal(true, {
    error: "Agree so we can process your application.",
  }),
  /** Honeypot: hidden from people, so only bots fill it. */
  website: z.string().max(500).default(""),
})

export type JobApplication = z.output<typeof jobApplicationSchema>
export type JobApplicationField =
  keyof z.input<typeof jobApplicationSchema> | "cv"
