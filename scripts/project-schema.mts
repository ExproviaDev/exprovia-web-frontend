/**
 * Writes the JSON Schema files in docs/project from the zod contract in
 * src/schemas/projectPage.schema.ts, and checks that the fixture projects and
 * the example still parse. Run with `npm run schema:project` after changing
 * either.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { z } from "zod"
import {
  projectPageSchema,
  projectSchema,
} from "../src/schemas/projectPage.schema.ts"
import { zodToJsonSchema } from "./zodToJsonSchema.mts"

/** The `data` of a saved API response in tests/fixtures. */
const fixture = (name: string): unknown =>
  (
    JSON.parse(readFileSync(`tests/fixtures/${name}.json`, "utf8")) as {
      data: unknown
    }
  ).data

const projects = fixture("work.all") as { id: string }[]

const files = [
  {
    path: "docs/project/project-card.schema.json",
    id: "https://exprovia.com/schemas/project-card.json",
    title: "Project card",
    description:
      "GET /work returns an array of these, in display order (inside { success, data }). Each one is a card on /work; GET /work?featured=true returns the homepage cards.",
    schema: projectSchema,
  },
  {
    path: "docs/project/project.schema.json",
    id: "https://exprovia.com/schemas/project.json",
    title: "Project page",
    description:
      "GET /work/{slug} returns one object of this shape (inside { success, data }): the card fields plus the page sections for /work/{slug}.",
    schema: projectPageSchema,
  },
]

for (const { path, id, title, description, schema } of files) {
  writeFileSync(
    path,
    JSON.stringify(
      { $id: id, title, description, ...zodToJsonSchema(schema) },
      null,
      2,
    ) + "\n",
  )
  console.log(`Wrote ${path}`)
}

const example: unknown = JSON.parse(
  readFileSync("docs/project/example.json", "utf8"),
)
const records: [string, unknown][] = [
  ...projects.map((project): [string, unknown] => [
    `fixture "${String(project.id)}"`,
    project,
  ]),
  ["docs/project/example.json", example],
]
for (const [label, record] of records) {
  const parsed = projectPageSchema.safeParse(record)
  if (!parsed.success) {
    console.error(`${label} does not match the contract:`)
    console.error(z.prettifyError(parsed.error))
    process.exitCode = 1
  }
}
if (!process.exitCode)
  console.log(`${records.length} project records are valid`)
