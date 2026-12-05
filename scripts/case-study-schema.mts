/**
 * Writes docs/case-study/case-study.schema.json from the zod contract in
 * src/schemas/caseStudyPage.schema.ts, and checks that the example records
 * still parse. Run with `npm run schema:case-study` after changing either.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { z } from "zod"
import { caseStudyPageSchema } from "../src/schemas/caseStudyPage.schema.ts"

type Json = { [key: string]: unknown }

const schema = z.toJSONSchema(caseStudyPageSchema, {
  io: "input",
  unrepresentable: "any",
  override: ({ zodSchema, jsonSchema }) => {
    // Optional fields and lists go through a preprocess step that treats null
    // and "" as missing. Describe the schema behind that step instead.
    if (zodSchema._zod.def.type !== "pipe") return
    const out = (zodSchema._zod.def as unknown as { out: z.ZodType }).out
    const inner = z.toJSONSchema(out, {
      io: "input",
      unrepresentable: "any",
    }) as Json
    delete inner.$schema
    Object.assign(jsonSchema, inner)
    if (inner.type === "array") jsonSchema.default = []
  },
}) as Json

/** A property with a default may be left out, so it is not required. */
function relaxDefaults(node: unknown) {
  if (!node || typeof node !== "object") return
  if (Array.isArray(node)) return node.forEach(relaxDefaults)
  const object = node as Json
  const properties = object.properties as Record<string, Json> | undefined
  if (properties && Array.isArray(object.required))
    object.required = object.required.filter(
      (key: string) => properties[key]?.default === undefined,
    )
  Object.values(object).forEach(relaxDefaults)
}
relaxDefaults(schema)

writeFileSync(
  "docs/case-study/case-study.schema.json",
  JSON.stringify(
    {
      $id: "https://exprovia.com/schemas/case-study.json",
      title: "Case study page",
      description:
        "GET /case-studies/{slug} returns one object of this shape. GET /case-studies returns an array of the listing fields: slug, client, headline, summary, demo, cover and metrics.",
      ...schema,
    },
    null,
    2,
  ) + "\n",
)
console.log("Wrote docs/case-study/case-study.schema.json")

for (const example of [
  "src/mocks/caseStudies/velora.json",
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
