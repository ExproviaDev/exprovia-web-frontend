import { isApiConfigured } from "@/services/apiClient"
import { getLeadFormOptions } from "@/services/leadService"

/**
 * Choices for the contact form.
 *
 * GET /api/leads/form-options
 * → 200 { success: true, data: { serviceOptions: [{ value, label }], budgetOptions: string[] } }
 * → 502/503 { success: false, error: { code, message } }
 *
 * Reads the backend's GET /leads/form-options with SITE_API_KEY. The answer
 * is cached for 5 minutes (tag "lead-form-options"), like the backend's own
 * cache.
 */
export async function GET() {
  if (!isApiConfigured())
    return Response.json(
      {
        success: false,
        error: {
          code: "NOT_CONFIGURED",
          message: "The contact form is not available right now.",
        },
      },
      { status: 503 },
    )
  try {
    return Response.json({ success: true, data: await getLeadFormOptions() })
  } catch (error) {
    console.error("[leads] Could not load the form options.", error)
    return Response.json(
      {
        success: false,
        error: {
          code: "UPSTREAM_ERROR",
          message: "The form options could not be loaded.",
        },
      },
      { status: 502 },
    )
  }
}
