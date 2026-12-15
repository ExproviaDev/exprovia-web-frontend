import { getCaseStudiesPage, isCursor } from "@/services/contentService"

/**
 * The next page of case study cards for /case-studies, so SITE_API_KEY
 * stays on the server.
 *
 * GET /api/case-studies?cursor=…
 * → 200 { success: true, data: { items, nextCursor, reset? } }
 * → 400 { success: false, error: { code, message } }
 *
 * Reads GET /case-studies?limit=9 from the backend (tag "case-studies").
 * Send the last page's nextCursor. `reset` means the cursor was refused and
 * this is page 1 again.
 */
export async function GET(request: Request) {
  const cursor = new URL(request.url).searchParams.get("cursor") ?? ""
  if (!isCursor(cursor))
    return Response.json(
      {
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Invalid cursor" },
      },
      { status: 400 },
    )
  const page = await getCaseStudiesPage({ cursor })
  return Response.json({ success: true, data: page })
}
