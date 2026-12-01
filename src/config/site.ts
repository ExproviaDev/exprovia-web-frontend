const origin =
  process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim()

export const site = {
  name: "Exprovia",
  title: "AI Software Development Agency | AI Agents & Automation – Exprovia",
  description:
    "Exprovia designs, builds and runs AI agents, automation, AI-powered websites and integrations.",
  url: origin ? new URL(origin) : undefined,
  email: process.env.SITE_EMAIL?.trim(),
  indexable:
    Boolean(origin) &&
    process.env.NODE_ENV === "production" &&
    process.env.SITE_INDEXABLE === "true",
}
