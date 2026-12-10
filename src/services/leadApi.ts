/**
 * Browser calls to the backend's public lead endpoints. They run in the
 * visitor's browser with the website's public site key, so the backend
 * rate-limits each visitor separately.
 *
 * Settings (public, built into the client bundle):
 * - NEXT_PUBLIC_SITE_KEY: the website's site key. Without it the form shows
 *   the email fallback instead.
 * - NEXT_PUBLIC_API_BASE_URL: optional, defaults to the production API.
 */
import {
  leadFormOptionsSchema,
  type LeadFormOptions,
  type LeadRequest,
} from "@/schemas/lead.schema"

const base = (
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
  "https://api.exprovia.com/api/v1/public"
).replace(/\/$/, "")
const siteKey = process.env.NEXT_PUBLIC_SITE_KEY?.trim()

/** Whether the form can reach the API at all. */
export const leadApiConfigured = Boolean(siteKey)

/** A failed request, with the backend's message when it sent one. */
export class LeadApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = "LeadApiError"
  }
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
  if (!siteKey) throw new LeadApiError(0, "The form is not configured.")
  const response = await fetch(base + path, {
    ...init,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "x-site-key": siteKey,
    },
  })
  const body: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    const message =
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "object" &&
      body.error !== null &&
      "message" in body.error &&
      typeof body.error.message === "string"
        ? body.error.message
        : `Request failed (HTTP ${response.status})`
    throw new LeadApiError(response.status, message)
  }
  return body
}

/** GET /leads/form-options: the service and budget choices. */
export async function fetchLeadFormOptions(): Promise<LeadFormOptions> {
  const body = await request("/leads/form-options")
  const data =
    typeof body === "object" && body !== null && "data" in body
      ? body.data
      : undefined
  const parsed = leadFormOptionsSchema.safeParse(data)
  if (!parsed.success) throw new LeadApiError(0, "Invalid form options.")
  return parsed.data
}

/** POST /leads. Resolves with the lead id on 201. */
export async function submitLead(lead: LeadRequest): Promise<string> {
  const body = await request("/leads", {
    method: "POST",
    body: JSON.stringify(lead),
  })
  return typeof body === "object" &&
    body !== null &&
    "leadId" in body &&
    typeof body.leadId === "string"
    ? body.leadId
    : ""
}
