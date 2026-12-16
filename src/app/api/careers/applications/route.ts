import { z } from "zod"
import {
  CV_MAX_BYTES,
  cvProblem,
  jobApplicationSchema,
} from "@/schemas/jobApplication.schema"
import { ApiError, isApiConfigured } from "@/services/apiClient"
import { getJob, submitApplication } from "@/services/careerService"
import type { Visitor } from "@/services/leadService"

/**
 * Job application endpoint.
 *
 * POST /api/careers/applications  (multipart/form-data: the fields in
 * src/schemas/jobApplication.schema.ts and the CV as `cv`)
 * → 201 { success: true }
 * → 4xx/5xx { success: false, error: { code, message, fields? } }
 *
 * The form posts here so SITE_API_KEY stays on the server. This route checks
 * the fields and the CV again, then sends them to the backend's
 * POST /careers/applications with the visitor's IP and user agent.
 */

/** The CV plus the text fields. */
const MAX_BODY_BYTES = CV_MAX_BYTES + 64 * 1024

function failure(
  status: number,
  code: string,
  message: string,
  extra?: {
    fields?: Record<string, string[] | undefined>
    retryAfter?: string
  },
) {
  return Response.json(
    {
      success: false,
      error: { code, message, ...(extra?.fields && { fields: extra.fields }) },
    },
    {
      status,
      headers: extra?.retryAfter ? { "retry-after": extra.retryAfter } : {},
    },
  )
}

/** The visitor, as the nearest proxy reports them (see /api/leads). */
function visitorOf(request: Request): Visitor {
  const forwarded = request.headers
    .get("x-forwarded-for")
    ?.split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .at(-1)
  const ip = forwarded ?? request.headers.get("x-real-ip")?.trim()
  return {
    ip: ip && /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? ip : undefined,
    userAgent: request.headers.get("user-agent")?.slice(0, 500) || undefined,
  }
}

/**
 * A multipart post can come from any site's form, so accept only this
 * site's own pages: the browser's Sec-Fetch-Site, or else the Origin.
 */
function isSameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site")
  if (site) return site === "same-origin"
  const origin = request.headers.get("origin")
  if (!origin) return true
  try {
    return new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request))
    return failure(403, "FORBIDDEN", "Apply from the job page.")
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("multipart/form-data")
  )
    return failure(415, "UNSUPPORTED_MEDIA_TYPE", "Send the form with a file.")
  const length = Number(request.headers.get("content-length") ?? 0)
  if (length > MAX_BODY_BYTES)
    return failure(413, "PAYLOAD_TOO_LARGE", "Use a CV of 5 MB or less.")

  let data: FormData
  try {
    data = await request.formData()
  } catch {
    return failure(400, "INVALID_FORM", "We couldn’t read the form.")
  }
  const text = (name: string) => {
    const value = data.get(name)
    return typeof value === "string" ? value : ""
  }
  const parsed = jobApplicationSchema.safeParse({
    job: text("job"),
    fullName: text("fullName"),
    email: text("email"),
    phone: text("phone"),
    location: text("location"),
    linkedinUrl: text("linkedinUrl"),
    portfolioUrl: text("portfolioUrl"),
    coverLetter: text("coverLetter"),
    consent: data.get("consent") === "on",
    website: text("website"),
  })
  const cv = data.get("cv")
  const cvFile = cv instanceof File ? cv : null
  const cvError = cvProblem(cvFile)
  if (!parsed.success || cvError)
    return failure(400, "VALIDATION_ERROR", "Check the highlighted fields.", {
      fields: {
        ...(parsed.success ? {} : z.flattenError(parsed.error).fieldErrors),
        ...(cvError && { cv: [cvError] }),
      },
    })

  const job = await getJob(parsed.data.job)
  if (!job)
    return failure(404, "JOB_CLOSED", "This position is no longer open.")

  // A bot filled the hidden field: answer as if it worked, send nothing.
  if (parsed.data.website)
    return Response.json({ success: true }, { status: 201 })

  if (!isApiConfigured())
    return failure(
      503,
      "NOT_CONFIGURED",
      "Online applications are not available right now.",
    )

  try {
    await submitApplication(parsed.data, job, cvFile!, visitorOf(request))
    return Response.json({ success: true }, { status: 201 })
  } catch (error) {
    if (error instanceof ApiError && error.status === 429)
      return failure(
        429,
        "RATE_LIMITED",
        error.detail ?? "Too many requests. Please try again later.",
        { retryAfter: error.retryAfter },
      )
    if (error instanceof ApiError && error.status === 400)
      return failure(
        400,
        "REJECTED",
        error.detail ?? "Check your application and try again.",
      )
    console.error(
      "[careers] Could not send an application to the backend.",
      error,
    )
    return failure(502, "UPSTREAM_ERROR", "We couldn’t send your application.")
  }
}
