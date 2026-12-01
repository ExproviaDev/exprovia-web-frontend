import type { ReactNode } from "react"
import { ScrollReveal } from "@/components/ui/ScrollReveal"

/**
 * Marketing pages. The root layout supplies the header, footer and chat
 * widget for every page, including the 404. This layout adds behaviour that
 * only marketing pages use: the scroll reveal for `data-reveal` elements.
 */
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <ScrollReveal />
    </>
  )
}
