import { getReviewsPage, isCursor } from "@/services/contentService"

/**
 * The next page of reviews for /reviews, so SITE_API_KEY stays on the
 * server.
 *
 * GET /api/reviews?cursor=…&offset=…
 * → 200 { success: true, data: { items, nextCursor, reset? } }
 * → 400 { success: false, error: { code, message } }
 *
 * Reads GET /reviews?limit=30&cursor=… from the backend (tag "reviews").
 * `offset` is how many reviews the page already shows, so the reviewers'
 * colours keep their turn. `reset` means the cursor was refused and this is
 * page 1 again.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const cursor = params.get("cursor") ?? ""
  const offset = Number(params.get("offset") ?? "0")
  if (!isCursor(cursor) || !Number.isInteger(offset) || offset < 0)
    return Response.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid cursor or offset",
        },
      },
      { status: 400 },
    )
  const page = await getReviewsPage({ cursor, offset })
  return Response.json({ success: true, data: page })
}
