/**
 * Converts a zod content contract to JSON Schema (draft 2020-12) in the form
 * the backend validates against: the shape the API sends, before defaults.
 */
import { z } from "zod"

type Json = { [key: string]: unknown }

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

export function zodToJsonSchema(schema: z.ZodType): Json {
  const json = z.toJSONSchema(schema, {
    io: "input",
    unrepresentable: "any",
    override: ({ zodSchema, jsonSchema }) => {
      // Optional fields and lists go through a preprocess step that treats
      // null and "" as missing. Describe the schema behind that step instead.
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
  relaxDefaults(json)
  return json
}
