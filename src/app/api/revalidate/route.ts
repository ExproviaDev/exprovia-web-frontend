import { timingSafeEqual } from "node:crypto"
import { revalidatePath, revalidateTag } from "next/cache"
import { z } from "zod"

/**
 * CMS revalidation webhook.
 *
 * POST /api/revalidate
 * Authorization: Bearer <REVALIDATION_SECRET>
 * { "tags": ["bootstrap"], "paths": ["/services/ai-chatbots"] }
 *
 * Tags match the `tags` passed to apiClient (for example "bootstrap" and
 * "services"). Tagged data is served stale while it refreshes ("max").
 */
const bodySchema = z
  .object({
    tags: z.array(z.string().min(1).max(256)).max(50).default([]),
    paths: z
      .array(z.string().regex(/^\/(?!\/)[^\s?#]*$/, "Expected a site path"))
      .max(50)
      .default([]),
  })
  .refine(({ tags, paths }) => tags.length + paths.length > 0, {
    message: "Provide at least one tag or path",
  })

const MAX_BODY_BYTES = 8 * 1024

function authorized(header: string | null, secret: string) {
  const token = header?.match(/^Bearer (.+)$/)?.[1] ?? ""
  const expected = Buffer.from(secret)
  const received = Buffer.from(token)
  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  )
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATION_SECRET?.trim()
  if (!secret)
    return Response.json(
      { revalidated: false, message: "Revalidation is not configured" },
      { status: 503 },
    )
  if (!authorized(request.headers.get("authorization"), secret))
    return Response.json(
      { revalidated: false, message: "Unauthorized" },
      { status: 401 },
    )

  const text = await request.text()
  if (text.length > MAX_BODY_BYTES)
    return Response.json(
      { revalidated: false, message: "Request body is too large" },
      { status: 413 },
    )
  let json: unknown
  try {
    json = JSON.parse(text)
  } catch {
    json = undefined
  }
  const parsed = bodySchema.safeParse(json)
  if (!parsed.success)
    return Response.json(
      {
        revalidated: false,
        message: parsed.error.issues[0]?.message ?? "Invalid request body",
      },
      { status: 400 },
    )

  const { tags, paths } = parsed.data
  for (const tag of tags) revalidateTag(tag, "max")
  for (const path of paths) revalidatePath(path)
  return Response.json({ revalidated: true, tags, paths, now: Date.now() })
}
