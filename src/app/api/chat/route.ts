import { z } from "zod"
import { getReply } from "@/services/chatService"

/**
 * Site assistant endpoint.
 *
 * POST /api/chat  { "message": "How much does a project cost?" }
 * → { "reply": { "text": "...", "link"?: { "label": "...", "href": "..." } } }
 *
 * Answers come from the same local topic matching as the chat widget. No AI
 * provider is connected yet; when one is, it belongs in chatService and this
 * contract can stay the same.
 */
const bodySchema = z.object({
  message: z.string().trim().min(1, "Enter a message").max(500),
})

const MAX_BODY_BYTES = 4 * 1024

export async function POST(request: Request) {
  const text = await request.text()
  if (text.length > MAX_BODY_BYTES)
    return Response.json(
      { message: "Request body is too large" },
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
      { message: parsed.error.issues[0]?.message ?? "Invalid request body" },
      { status: 400 },
    )
  return Response.json({ reply: getReply(parsed.data.message) })
}
