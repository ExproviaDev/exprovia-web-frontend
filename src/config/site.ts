const origin =
  process.env.SITE_URL?.trim() || process.env.NEXT_PUBLIC_SITE_URL?.trim()

export const site = {
  name: "Exprovia",
  /** The registered company name, as on the logo. */
  legalName: "Exprovia LLC",
  title: "AI, Web and Mobile App Development Company | Exprovia",
  description:
    "Exprovia builds AI agents, business automation, websites and mobile apps for growing companies in the UK, USA and Europe. Book a free consultation.",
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
  /** Where the engineering team works: shown in the footer and on /company. */
  engineeringHub: {
    name: "Rajshahi Hi-Tech Park",
    full: "Rajshahi Hi-Tech Park, Rajshahi, Bangladesh",
  },
  indexable:
    Boolean(origin) &&
    process.env.NODE_ENV === "production" &&
    process.env.SITE_INDEXABLE === "true",
}
