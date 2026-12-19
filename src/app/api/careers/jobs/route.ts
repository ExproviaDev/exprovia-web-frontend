import { z } from "zod"
import { employmentTypes, jobSorts, workplaces } from "@/schemas/career.schema"
import { ApiError } from "@/services/apiClient"
import { isJobCursor, searchJobs } from "@/services/careerService"
import { toBoardJob } from "@/utils/careerBoard"

/**
 * The /careers board's search and paging, answered by the backend.
 *
 * GET /api/careers/jobs?q=&department=&workplace=&employment=&sort=&cursor=
 * → 200 { success: true, data: { items: BoardJob[], nextCursor, total } }
 * → 400 { success: false, error: { code: "VALIDATION_ERROR", message } }
 * → 502 { success: false, error: { code: "UPSTREAM_ERROR", message } }
 *
 * The board calls this so SITE_API_KEY stays on the server. The backend's
 * GET /careers/jobs?closed=true does all the searching, filtering, sorting
 * and paging (12 a page, closed jobs after the open ones); this route only
 * checks the query and passes it on.
 */

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional())

const querySchema = z.object({
  q: optional(z.string().trim().min(2).max(100)),
  department: optional(z.string().regex(/^[a-z0-9-]{1,100}$/)),
  workplace: optional(z.enum(workplaces)),
  employment: optional(z.enum(employmentTypes)),
  sort: optional(z.enum(jobSorts)),
  cursor: optional(z.string().refine(isJobCursor)),
})

function failure(status: number, code: string, message: string) {
  return Response.json(
    { success: false, error: { code, message } },
    { status, headers: { "cache-control": "no-store" } },
  )
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const parsed = querySchema.safeParse(
    Object.fromEntries(
      ["q", "department", "workplace", "employment", "sort", "cursor"].map(
        (name) => [name, params.get(name) ?? undefined],
      ),
    ),
  )
  if (!parsed.success)
    return failure(400, "VALIDATION_ERROR", "Check the search and filters.")

  const { cursor, ...query } = parsed.data
  try {
    const page = await searchJobs(query, cursor)
    return Response.json(
      {
        success: true,
        data: {
          items: page.items.map(toBoardJob),
          nextCursor: page.nextCursor,
          total: page.total,
        },
      },
      // Fresh for a minute in the browser; the backend's own answers are
      // cached on the server and refreshed when HR changes a job.
      { headers: { "cache-control": "private, max-age=60" } },
    )
  } catch (error) {
    // A refused query or a stale cursor (another order's) is the caller's.
    if (error instanceof ApiError && error.status === 400)
      return failure(400, "VALIDATION_ERROR", "Check the search and filters.")
    console.error("[careers] The job search failed.", error)
    return failure(502, "UPSTREAM_ERROR", "We couldn’t load the positions.")
  }
}
