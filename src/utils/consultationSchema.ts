import { z } from "zod"

export const choices = {
  referral: [
    "Google search",
    "AI tool (ChatGPT, Perplexity…)",
    "Referral",
    "Other",
  ],
} as const

export const consultationSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100),
  email: z.email("Enter a valid business email.").max(254),
  serviceInterest: z
    .string()
    .min(1, "Choose a service or select Not sure yet."),
  goal: z.string().trim().min(2, "Tell us what you want to achieve.").max(5000),
  budget: z.string().min(1, "Choose a budget or select Not sure yet."),
  message: z.string().trim().min(5, "Add a short message.").max(5000),
  referral: z.enum(choices.referral),
})
