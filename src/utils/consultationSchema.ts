import { z } from "zod"

export const choices = {
  goal: [
    "Automate work with AI",
    "Build a website or app",
    "Add AI to my store",
    "Something else",
  ],
  budget: ["$1k – $5k", "$5k – $15k", "$15k+", "Not sure yet"],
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
  goal: z.enum(choices.goal),
  budget: z.enum(choices.budget),
  referral: z.enum(choices.referral),
})
