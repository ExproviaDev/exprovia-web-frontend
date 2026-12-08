import { z } from "zod"

/**
 * Every response from the Exprovia core API is wrapped as
 * { "success": true, "data": ... }. Wrap a schema with this to read `data`.
 */
export const apiEnvelope = <T extends z.ZodType>(data: T) =>
  z.object({ success: z.literal(true), data })

/** The `data` of an API response, or an error naming the endpoint. */
export function unwrapApiData(response: unknown, endpoint: string): unknown {
  const parsed = apiEnvelope(z.unknown()).safeParse(response)
  if (!parsed.success)
    throw new Error(`Unexpected response shape from ${endpoint}`, {
      cause: z.prettifyError(parsed.error),
    })
  return parsed.data.data
}
