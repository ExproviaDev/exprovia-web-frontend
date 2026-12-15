import { getInsightsPage, isCursor } from "@/services/contentService"

/**
 * The next page of articles for /insights, so SITE_API_KEY stays on the
 * server.
 *
 * GET /api/insights?cursor=…&category=…   (both optional)
 * → 200 { success: true, data: { items, nextCursor, reset? } }
 * → 400 { success: false, error: { code, message } }
 *
 * Reads GET /insights?limit=12 from the backend (tag "insights"). Send the
 * last page's nextCursor for the next page, and the same category each
 * time. `reset` means the cursor was refused and this is page 1 again.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const cursor = params.get("cursor") ?? undefined
  const category = params.get("category") ?? undefined
  if (
    (cursor !== undefined && !isCursor(cursor)) ||
    (category !== undefined && !/^[a-z][a-z0-9-]{0,63}$/.test(category))
  )
    return Response.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid cursor or category",
        },
      },
      { status: 400 },
    )
  const page = await getInsightsPage({ cursor, category })
  return Response.json({ success: true, data: page })
}
