import "server-only"

import { unwrapApiData } from "@/schemas/apiEnvelope"
import {
  leadFormOptionsSchema,
  type LeadFormOptions,
  type LeadSubmission,
} from "@/schemas/lead.schema"
import { apiClient } from "./apiClient"

/**
 * The backend's public lead endpoints, called from this site's server with
 * SITE_API_KEY (see src/app/api/leads). The key never reaches the browser.
 */

/** Cache tag: POST { "tags": ["lead-form-options"] } to /api/revalidate. */
export const LEAD_FORM_OPTIONS_TAG = "lead-form-options"

/** GET /leads/form-options, refreshed every 5 minutes like the backend cache. */
export async function getLeadFormOptions(): Promise<LeadFormOptions> {
  const endpoint = "/leads/form-options"
  const response = await apiClient<unknown>(endpoint, {
    tags: [LEAD_FORM_OPTIONS_TAG],
    revalidate: 300,
  })
  return leadFormOptionsSchema.parse(unwrapApiData(response, endpoint))
}

/** Who sent the form, passed on so the backend can rate-limit and record it. */
export type Visitor = { ip?: string; userAgent?: string }

/**
 * POST /leads. Resolves with the backend's lead id and message on 201;
 * throws ApiError for any other status (400 for a stale choice, 429 when the
 * visitor sent too many).
 */
export async function submitLead(
  lead: LeadSubmission,
  visitor: Visitor,
): Promise<{ leadId: string; message: string }> {
  const headers = new Headers()
  if (visitor.ip) headers.set("x-forwarded-for", visitor.ip)
  if (visitor.userAgent) headers.set("user-agent", visitor.userAgent)
  const body = await apiClient<unknown>("/leads", {
    method: "POST",
    body: JSON.stringify(lead),
    headers,
    revalidate: 0,
  })
  const field = (name: string) =>
    typeof body === "object" &&
    body !== null &&
    name in body &&
    typeof (body as Record<string, unknown>)[name] === "string"
      ? ((body as Record<string, unknown>)[name] as string)
      : ""
  return { leadId: field("leadId"), message: field("message") }
}
