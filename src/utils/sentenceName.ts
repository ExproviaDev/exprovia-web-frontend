/** Proper nouns that keep their capital inside a sentence. */
const properNouns = new Set([
  "Android",
  "Apple",
  "Claude",
  "Electron",
  "Figma",
  "Flutter",
  "Google",
  "Kotlin",
  "Linux",
  "Make",
  "Native",
  "React",
  "Shopify",
  "Stripe",
  "Swift",
  "Windows",
  "Zapier",
])

/** A word that keeps its capitals: an acronym, a brand or a proper noun. */
const keepsCase = (word: string) =>
  /[A-Z].*[A-Z]|^[a-z]+[A-Z]|\d/.test(word) || properNouns.has(word)

/**
 * A Title Case name as it reads inside a sentence: "CRM and ERP Software"
 * becomes "CRM and ERP software", "Stripe Billing and Admin Dashboards"
 * becomes "Stripe billing and admin dashboards".
 */
export const sentenceName = (name: string) =>
  name.replace(/[A-Za-z][\w.]*(?:-[\w.]+)*/g, (word) =>
    word
      .split("-")
      .map((part) => (keepsCase(part) ? part : part.toLowerCase()))
      .join("-"),
  )

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/**
 * Repairs a heading that carries the service name in lower case, as the
 * backend's default headings do ("Where crm and erp software make a
 * difference"): the name gets its acronyms and brands back, and a name that
 * is not plural takes "makes".
 */
export function repairNameInHeading(heading: string, name: string) {
  const lower = name.toLowerCase()
  if (!heading.toLowerCase().includes(lower) || lower === name) return heading
  const proper = sentenceName(name)
  const plural = /s$/i.test(name.trim())
  return heading
    .replace(new RegExp(escape(lower), "g"), proper)
    .replace(
      new RegExp(`^Where ${escape(proper)} make a difference`),
      `Where ${proper} ${plural ? "make" : "makes"} a difference`,
    )
}
