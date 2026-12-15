const origin =
  process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim()

export const site = {
  name: "Exprovia",
  /** The registered company name, as on the logo. */
  legalName: "Exprovia LLC",
  title: "AI Software Development Agency | AI Agents & Automation – Exprovia",
  description:
    "Exprovia designs, builds and runs AI agents, automation, AI-powered websites and integrations.",
  url: origin ? new URL(origin) : undefined,
  /** Contact email. SITE_EMAIL overrides it, e.g. for a staging site. */
  email: process.env.SITE_EMAIL?.trim() || "info@exprovia.com",
  /** Office address: shown in the footer and sent to search engines. */
  address: {
    street: "5900 Balcones Drive, Ste 100",
    city: "Austin",
    region: "TX",
    postalCode: "78731",
    country: "US",
    /** The address on one line, as shown on the site. */
    full: "5900 Balcones Drive, Ste 100, Austin, TX 78731",
  },
  indexable:
    Boolean(origin) &&
    process.env.NODE_ENV === "production" &&
    process.env.SITE_INDEXABLE === "true",
}
