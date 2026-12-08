import type { Metadata } from "next"
import { WorkPage } from "@/components/sections/WorkPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages } from "@/config/routes"
import { site } from "@/config/site"
import { projectCapabilities } from "@/mocks/projects.mock"
import { getCaseStudy, getProjects } from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

const description =
  "Explore AI agents, web platforms, mobile apps and automation Exprovia has built, with the results each project delivered."
const canonical = site.url ? new URL(pages.work, site.url).href : undefined

export const metadata: Metadata = {
  title: "Our Work: AI, Web & Automation Projects",
  description,
  alternates: canonical ? { canonical } : undefined,
  openGraph: {
    type: "website",
    title: `Our Work | ${site.name}`,
    description,
    url: canonical,
    siteName: site.name,
  },
  twitter: {
    card: "summary",
    title: `Our Work | ${site.name}`,
    description,
  },
}

export default async function WorkRoute() {
  const [projects, featuredStudy] = await Promise.all([
    getProjects(),
    getCaseStudy("velora"),
  ])

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Work", path: pages.work },
            ]),
          ]}
        />
      )}
      <WorkPage
        projects={projects}
        capabilities={projectCapabilities}
        featuredStudy={featuredStudy}
      />
    </>
  )
}
