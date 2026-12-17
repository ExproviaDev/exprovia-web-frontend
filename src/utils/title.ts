import { site } from "@/config/site"

const brandSuffix = new RegExp(
  `\\s*[|\\-–—·:]\\s*${site.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`,
  "i",
)

/**
 * A page title from the dashboard without a trailing "| Exprovia". The
 * root layout's title template adds the brand, so a title that already
 * ends with it would show "| Exprovia | Exprovia" in the browser tab.
 */
export const pageTitle = (title: string) => {
  const trimmed = title.replace(brandSuffix, "").trim()
  return trimmed || title
}
