/**
 * Writes docs/case-study/case-study.schema.json from the zod contract in
 * src/schemas/caseStudyPage.schema.ts, and checks that the example records
 * still parse. Run with `npm run schema:case-study` after changing either.
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { z } from "zod"
import { caseStudyPageSchema } from "../src/schemas/caseStudyPage.schema.ts"
import { zodToJsonSchema } from "./zodToJsonSchema.mts"

const schema = zodToJsonSchema(caseStudyPageSchema)

writeFileSync(
  "docs/case-study/case-study.schema.json",
  JSON.stringify(
    {
      $id: "https://exprovia.com/schemas/case-study.json",
      title: "Case study page",
      description:
        "GET /case-studies/{slug} returns one object of this shape. GET /case-studies returns an array of the listing fields: slug, client, headline, summary, demo, cover, metrics, industry, duration and services.",
      ...schema,
    },
    null,
    2,
  ) + "\n",
)
console.log("Wrote docs/case-study/case-study.schema.json")

for (const example of [
  ...readdirSync("src/mocks/caseStudies")
    .filter((file) => file.endsWith(".json"))
    .map((file) => `src/mocks/caseStudies/${file}`),
  "docs/case-study/minimal.example.json",
]) {
  const parsed = caseStudyPageSchema.safeParse(
    JSON.parse(readFileSync(example, "utf8")),
  )
  if (!parsed.success) {
    console.error(`${example} does not match the contract:`)
    console.error(z.prettifyError(parsed.error))
    process.exitCode = 1
  } else console.log(`${example} is valid`)
}
