import { getCategoryServicesPage, isCursor } from "@/services/contentService"

/**
 * A category's next service cards, for its page, so SITE_API_KEY stays on
 * the server.
 *
 * GET /api/service-categories/{slug}/services?cursor=…
 * → 200 { success: true, data: { items, nextCursor, reset? } }
 * → 400 { success: false, error: { code, message } }
 *
 * Reads GET /service-categories/{slug}/services?limit=12 from the backend
 * (tag "service-categories"). `reset` means the cursor was refused and this
 * is page 1 again.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  const cursor = new URL(request.url).searchParams.get("cursor") ?? ""
  if (!/^[a-z][a-z0-9-]{0,99}$/.test(slug) || !isCursor(cursor))
    return Response.json(
      {
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid category or cursor",
        },
      },
      { status: 400 },
    )
  const page = await getCategoryServicesPage({ slug, cursor })
  return Response.json({ success: true, data: page })
}
