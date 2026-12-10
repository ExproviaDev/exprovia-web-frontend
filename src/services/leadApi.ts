/**
 * Browser calls for the contact form. They go to this site's own routes
 * (src/app/api/leads), which add the server's site key and talk to the
 * backend, so no key or backend address is ever sent to the browser.
 */
import {
  leadFormOptionsSchema,
  type LeadFormOptions,
  type LeadRequest,
} from "@/schemas/lead.schema"

/** A failed request, with the reason the route gave. */
export class LeadApiError extends Error {
  constructor(
    readonly status: number,
    /** e.g. VALIDATION_ERROR, REJECTED (stale choice), RATE_LIMITED. */
    readonly code: string,
    message: string,
    /** Field messages from VALIDATION_ERROR. */
    readonly fields: Record<string, string[] | undefined> = {},
  ) {
    super(message)
    this.name = "LeadApiError"
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
    })
  } catch {
    throw new LeadApiError(0, "NETWORK_ERROR", "Check your connection.")
  }
  const body: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    const error = isRecord(body) && isRecord(body.error) ? body.error : {}
    throw new LeadApiError(
      response.status,
      typeof error.code === "string" ? error.code : "ERROR",
      typeof error.message === "string"
        ? error.message
        : `Request failed (HTTP ${response.status})`,
      isRecord(error.fields)
        ? (error.fields as Record<string, string[] | undefined>)
        : {},
    )
  }
  return body
}

/** GET /api/leads/form-options: the service and budget choices. */
export async function fetchLeadFormOptions(): Promise<LeadFormOptions> {
  const body = await request("/api/leads/form-options")
  const parsed = leadFormOptionsSchema.safeParse(
    isRecord(body) ? body.data : undefined,
  )
  if (!parsed.success)
    throw new LeadApiError(0, "INVALID_RESPONSE", "Invalid form options.")
  return parsed.data
}

/** POST /api/leads. Resolves with the lead id on 201. */
export async function submitLead(lead: LeadRequest): Promise<string> {
  const body = await request("/api/leads", {
    method: "POST",
    body: JSON.stringify(lead),
  })
  return isRecord(body) && typeof body.leadId === "string" ? body.leadId : ""
}
