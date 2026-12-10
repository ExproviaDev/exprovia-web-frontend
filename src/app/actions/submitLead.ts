"use server"

import { z } from "zod"
import { apiClient } from "@/services/apiClient"

const leadSchema = z.object({
  name: z.string().trim().min(2).max(255),
  email: z.email().max(255),
  serviceInterest: z.string().trim().min(1).max(100),
  goal: z.string().trim().min(2).max(5000),
  budget: z.string().trim().min(1).max(100),
  message: z.string().trim().min(5).max(5000),
  referral: z.string().trim().max(255).optional(),
  website: z.string().max(500).optional(),
  sourcePageUrl: z.url().max(2000),
  referrer: z.string().max(2000).optional(),
  utmSource: z.string().max(255).optional(),
  utmMedium: z.string().max(255).optional(),
  utmCampaign: z.string().max(255).optional(),
})

export async function submitLead(input: unknown) {
  const parsed = leadSchema.safeParse(input)
  if (!parsed.success)
    return { success: false, message: "Please check the form and try again." }

  const value = parsed.data
  try {
    await apiClient("/leads", {
      method: "POST",
      revalidate: false,
      body: JSON.stringify({
        fullName: value.name,
        email: value.email,
        serviceInterest: value.serviceInterest,
        goal: value.goal,
        budget: value.budget,
        message: value.message,
        sourcePageUrl: value.sourcePageUrl,
        referrer: value.referrer,
        utmSource: value.utmSource,
        utmMedium: value.utmMedium,
        utmCampaign: value.utmCampaign,
        extraFields: value.referral ? { referral: value.referral } : undefined,
        website: value.website,
      }),
    })
    return {
      success: true,
      message: "Thanks. We will be in touch within one business day.",
    }
  } catch {
    return {
      success: false,
      message:
        "We could not send your message. Please try again or email us directly.",
    }
  }
}
