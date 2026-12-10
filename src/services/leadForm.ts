import "server-only"

import { z } from "zod"
import { unwrapApiData } from "@/schemas/apiEnvelope"
import { apiClient } from "./apiClient"

const optionsSchema = z.object({
  serviceOptions: z.array(z.object({ value: z.string(), label: z.string() })),
  budgetOptions: z.array(z.string()),
})

export type LeadFormOptions = z.infer<typeof optionsSchema>

const fallback: LeadFormOptions = {
  serviceOptions: [{ value: "not-sure-yet", label: "Not sure yet" }],
  budgetOptions: ["Not sure yet"],
}

export async function getLeadFormOptions(): Promise<LeadFormOptions> {
  try {
    const response = await apiClient<unknown>("/leads/form-options", {
      tags: ["lead-form-options"],
      revalidate: 3600,
    })
    return optionsSchema.parse(unwrapApiData(response, "/leads/form-options"))
  } catch {
    return fallback
  }
}
