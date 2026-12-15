/**
 * Writes the JSON Schema files in docs/solution from the zod contract in
 * src/schemas/solutionPage.schema.ts, and checks that the fixture content and
 * the examples still parse. Run with `npm run schema:solution` after changing
 * either.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { z } from "zod"
import {
  solutionGroupSchema,
  solutionPageSchema,
} from "../src/schemas/solutionPage.schema.ts"
import { zodToJsonSchema } from "./zodToJsonSchema.mts"

const files = [
  {
    path: "docs/solution/solution-group.schema.json",
    id: "https://exprovia.com/schemas/solution-group.json",
    title: "Solution group",
    description:
      'A solution type, such as "By industry". GET /solution-groups returns an array of these. Each group becomes a mega-menu column and a section on /solutions.',
    schema: solutionGroupSchema,
  },
  {
    path: "docs/solution/solution-page.schema.json",
    id: "https://exprovia.com/schemas/solution-page.json",
    title: "Solution page",
    description:
      "GET /solution-pages/{slug} returns one object of this shape. GET /solution-pages returns an array of the listing fields: slug, name, group, tone, icon, summary, featured and updatedAt.",
    schema: solutionPageSchema,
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

function check(label: string, schema: z.ZodType, data: unknown) {
  const parsed = schema.safeParse(data)
  if (parsed.success) return parsed.data
  console.error(`${label} does not match the contract:`)
  console.error(z.prettifyError(parsed.error))
  process.exitCode = 1
}

/** The `data` of a saved API response in tests/fixtures. */
const fixture = (name: string): unknown =>
  (
    JSON.parse(readFileSync(`tests/fixtures/${name}.json`, "utf8")) as {
      data: unknown
    }
  ).data

// GET /solutions and GET /solutions/{slug}, as the fixture API serves them.
const solutionGroups = fixture("solutions.all") as {
  solutions: { slug: string }[]
}[]
const solutions = solutionGroups.flatMap((group) =>
  group.solutions.map(({ slug }) => fixture(`solutions.${slug}`)),
)

const example = JSON.parse(
  readFileSync("docs/solution/new-group.example.json", "utf8"),
) as { group: unknown; pages: unknown[] }

const groups = [...solutionGroups, example.group].map((group, index) =>
  check(`group ${index + 1}`, solutionGroupSchema, group),
) as { id: string }[]
const pages = [...solutions, ...example.pages].map((page, index) =>
  check(`page ${index + 1}`, solutionPageSchema, page),
) as { slug: string; group: string }[]

const groupIds = new Set(groups.map((group) => group?.id))
for (const page of pages)
  if (page && !groupIds.has(page.group)) {
    console.error(`${page.slug} uses unknown group "${page.group}"`)
    process.exitCode = 1
  }
const full = check(
  "docs/solution/full-page.example.json",
  solutionPageSchema,
  JSON.parse(readFileSync("docs/solution/full-page.example.json", "utf8")),
)
if (full === undefined) process.exitCode = 1

if (!process.exitCode)
  console.log(
    `${groups.length} groups and ${pages.length} pages are valid, including docs/solution/new-group.example.json; full-page.example.json is valid too`,
  )
