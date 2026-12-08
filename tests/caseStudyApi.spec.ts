import { readFileSync } from "node:fs"
import { expect, test } from "@playwright/test"
import { z } from "zod"
import { apiEnvelope } from "../src/schemas/apiEnvelope"
import {
  caseStudyPageSchema,
  caseStudySummarySchema,
} from "../src/schemas/caseStudyPage.schema"

/**
 * Saved copies of real API responses (GET /case-studies and
 * GET /case-studies/{slug}), so these tests never call the live API.
 */
const read = (name: string): unknown =>
  JSON.parse(readFileSync(`tests/fixtures/${name}`, "utf8"))

test.describe("case studies API contract", () => {
  test("every case study in GET /case-studies parses", () => {
    const list = apiEnvelope(z.array(z.unknown())).parse(
      read("case-studies.all.json"),
    ).data
    expect(list.length).toBeGreaterThan(0)
    for (const record of list) {
      const parsed = caseStudySummarySchema.safeParse(record)
      expect(parsed.error ? z.prettifyError(parsed.error) : "").toBe("")
    }
  })

  for (const slug of [
    "velora",
    "bluepeak-finance",
    "harbor-homes",
    "kestrel-academy",
    "lumora-clinics",
  ])
    test(`GET /case-studies/${slug} parses`, () => {
      const { data } = apiEnvelope(z.unknown()).parse(
        read(`case-studies.${slug}.json`),
      )
      const parsed = caseStudyPageSchema.safeParse(data)
      expect(parsed.error ? z.prettifyError(parsed.error) : "").toBe("")
      expect(parsed.data?.slug).toBe(slug)
    })
})
