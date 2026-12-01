import type { Metadata } from "next"
import { CaseStudyPage } from "@/features/case-studies/CaseStudyPage"
import { velora } from "@/features/case-studies/velora"

export const metadata: Metadata = {
  title: "Velora Commerce Case Study",
  description: velora.summary,
  robots: { index: false, follow: true },
  openGraph: {
    title: "Velora Commerce · Exprovia Case Study",
    description: velora.summary,
  },
}

export default function Page() {
  return <CaseStudyPage study={velora} demo />
}
