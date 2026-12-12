/**
 * Writes docs/review/review.schema.json from the zod contract in
 * src/schemas/review.schema.ts, and checks that the mock reviews and the
 * example still parse. Run with `npm run schema:review` after changing
 * either.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { z } from "zod"
import { reviews } from "../src/mocks/reviews.mock.ts"
import { reviewSchema } from "../src/schemas/review.schema.ts"
import { zodToJsonSchema } from "./zodToJsonSchema.mts"

const path = "docs/review/review.schema.json"
writeFileSync(
  path,
  JSON.stringify(
    {
      $id: "https://exprovia.com/schemas/review.json",
      title: "Client review",
      description:
        "GET /reviews returns an array of these, in display order (inside { success, data }). They fill the homepage carousel and /reviews.",
      ...zodToJsonSchema(reviewSchema),
    },
    null,
    2,
  ) + "\n",
)
console.log(`Wrote ${path}`)

const example: unknown = JSON.parse(
  readFileSync("docs/review/example.json", "utf8"),
)
const records: [string, unknown][] = [
  ...reviews.map((review): [string, unknown] => [
    `mock "${review.id}"`,
    review,
  ]),
  ...(Array.isArray(example) ? example : [example]).map(
    (record, index): [string, unknown] => [
      `docs/review/example.json [${index}]`,
      record,
    ],
  ),
]
for (const [label, record] of records) {
  const parsed = reviewSchema.safeParse(record)
  if (!parsed.success) {
    console.error(`${label} does not match the contract:`)
    console.error(z.prettifyError(parsed.error))
    process.exitCode = 1
  }
}
if (!process.exitCode) console.log(`${records.length} reviews are valid`)
