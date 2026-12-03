import type { Metadata } from "next"
import { SolutionsPage } from "@/components/sections/SolutionsPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import {
  getSolutionGroups,
  getSolutionPageIndex,
} from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

const description =
  "AI, automation and software solutions by industry and business goal: lead generation, customer support, admin automation, e-commerce and more."
const canonical = site.url ? new URL(pages.solutions, site.url).href : undefined

export const metadata: Metadata = {
  title: "AI Solutions by Industry & Business Goal",
  description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    title: `Solutions | ${site.name}`,
    description,
    url: canonical,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `Solutions | ${site.name}`,
    description,
  },
}

export default async function SolutionsRoute() {
  const [solutions, groups] = await Promise.all([
    getSolutionPageIndex(),
    getSolutionGroups(),
  ])

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Solutions", path: pages.solutions },
            ]),
          ]}
        />
      )}
      <SolutionsPage solutions={solutions} groups={groups} />
    </>
  )
}
