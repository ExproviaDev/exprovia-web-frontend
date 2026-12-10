import { z } from "zod"
import { leadRequestSchema } from "@/schemas/lead.schema"
import { ApiError, isApiConfigured } from "@/services/apiClient"
import { submitLead, type Visitor } from "@/services/leadService"

/**
 * Contact form endpoint.
 *
 * POST /api/leads  (application/json, the fields in src/schemas/lead.schema.ts)
 * → 201 { success: true, message, leadId }
 * → 4xx/5xx { success: false, error: { code, message, fields? } }
 *
 * The form posts here instead of to the backend, so SITE_API_KEY stays on the
 * server. This route checks the fields again, then sends them to the
 * backend's POST /leads with the visitor's IP (X-Forwarded-For) and user
 * agent. The backend's 400 (a stale service or budget) and 429 (too many
 * leads) come back as they are.
 */

const MAX_BODY_BYTES = 32 * 1024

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

/**
 * The visitor, as the proxy in front of this site reports them. The last
 * X-Forwarded-For entry is the one the nearest proxy added, so a visitor
 * cannot choose it.
 */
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

export async function POST(request: Request) {
  // JSON only: a cross-site form or a "simple" fetch cannot post here.
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  )
    return failure(415, "UNSUPPORTED_MEDIA_TYPE", "Send the form as JSON.")

  const text = await request.text()
  if (text.length > MAX_BODY_BYTES)
    return failure(413, "PAYLOAD_TOO_LARGE", "The request is too large.")
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    json = undefined
  }
  const parsed = leadRequestSchema.safeParse(json)
  if (!parsed.success)
    return failure(400, "VALIDATION_ERROR", "Check the highlighted fields.", {
      fields: z.flattenError(parsed.error).fieldErrors,
    })

  if (!isApiConfigured())
    return failure(
      503,
      "NOT_CONFIGURED",
      "The contact form is not available right now.",
    )

  try {
    const { leadId, message } = await submitLead(
      parsed.data,
      visitorOf(request),
    )
    return Response.json(
      {
        success: true,
        message: message || "Lead submitted successfully",
        leadId,
      },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 400)
      return failure(
        400,
        "REJECTED",
        error.detail ?? "Check your choices and try again.",
      )
    if (error instanceof ApiError && error.status === 429)
      return failure(
        429,
        "RATE_LIMITED",
        error.detail ?? "Too many requests. Please try again later.",
        { retryAfter: error.retryAfter },
      )
    console.error("[leads] Could not send a lead to the backend.", error)
    return failure(502, "UPSTREAM_ERROR", "We couldn’t send your request.")
  }
}
