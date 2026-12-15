import { getServiceCategoriesPage, isCursor } from "@/services/contentService"

/**
 * The next page of category cards for /services, so SITE_API_KEY stays on
 * the server.
 *
 * GET /api/service-categories?cursor=…&offset=…
 * → 200 { success: true, data: { items, nextCursor, reset? } }
 * → 400 { success: false, error: { code, message } }
 *
 * Reads GET /service-categories?limit=12 from the backend (tag
 * "service-categories"). `offset` is how many cards are shown, so the
 * tones keep their turn. `reset` means the cursor was refused and this is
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
  const page = await getServiceCategoriesPage({ cursor, offset })
  return Response.json({ success: true, data: page })
}
