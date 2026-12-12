/**
 * Content contract for the Solutions mega menu from the live API:
 * GET {BACKEND_API_URL}/solutions/menu
 *
 * The API wraps the response as { success: true, data: [...] }, one record
 * per menu column (solution group). Columns are checked one by one, so one
 * malformed column is skipped instead of hiding the whole menu. Unknown
 * fields (iconUrl, color, hasMore, href) are ignored: the site builds its
 * own links so they always point at pages it can render, and draws column
 * icons from `icon` names only.
 */
import { z } from "zod"

const slug = z
  .string()
  .trim()
  .regex(/^[a-z][a-z0-9-]*$/, "Use lowercase letters, digits and hyphens")

export const solutionMenuGroupSchema = z.object({
  /** The solution group id, e.g. "industry". */
  id: slug,
  /** Column title, e.g. "By industry". */
  label: z.string().trim().min(1),
  /** Column icon: a react-icons/lu name such as "LuFactory", or null. */
  icon: z.string().optional().catch(undefined),
  /** Column colour; anything other than p, s or t means "not provided". */
  tone: z.enum(["p", "s", "t"]).optional().catch(undefined),
  solutions: z
    .array(
      z.object({
        slug,
        name: z.string().trim().min(1),
      }),
    )
    .nullish()
    .transform((list) => list ?? []),
})

export type SolutionMenuGroup = z.output<typeof solutionMenuGroupSchema>
