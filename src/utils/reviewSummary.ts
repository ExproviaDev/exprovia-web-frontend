import { z } from "zod"
import { reviewSummarySchema } from "@/schemas/review.schema"
import type { ReviewSummary } from "@/types/api.types"

/**
 * Turns GET /reviews/summary data into the figures to show, or null when
 * there is nothing to show (no reviews yet, or an invalid answer).
 */
export function toReviewSummary(data: unknown): ReviewSummary | null {
  const parsed = reviewSummarySchema.safeParse(data)
  if (!parsed.success) {
    console.warn(
      "[reviews] Invalid summary; it is hidden.",
      z.prettifyError(parsed.error),
    )
    return null
  }
  const { average, count } = parsed.data
  if (average === null || count === 0) return null
  return { average: average.toFixed(1), count: String(count) }
}
