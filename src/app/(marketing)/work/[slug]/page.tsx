import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProjectDetailPage } from "@/components/sections/ProjectDetailPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages, paths } from "@/config/routes"
import { site } from "@/config/site"
import type { Project } from "@/schemas/projectPage.schema"
import { getProject, getProjects } from "@/services/contentService"
import { breadcrumbJsonLd } from "@/utils/jsonLd"

type Props = { params: Promise<{ slug: string }> }

/**
 * Published projects are built ahead of time. A project published later is
 * rendered on its first request, and an unknown slug is a 404.
 */
export const dynamicParams = true

export async function generateStaticParams() {
  const projects = await getProjects()
  return projects
    .filter(({ hasPage }) => hasPage)
    .map(({ id }) => ({ slug: id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug)
  if (!project) return {}
  const canonical = site.url
    ? new URL(paths.project(project.id), site.url).href
    : undefined
  const title = project.seo?.title ?? `${project.client} Project`
  const description = project.seo?.description ?? project.summary
  const cover =
    project.hero?.cover ??
    (project.visual.kind === "image"
      ? { src: project.visual.src, alt: project.visual.alt }
      : undefined)
  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "article",
      title: `${title} | ${site.name}`,
      description,
      url: canonical,
      siteName: site.name,
      images: cover ? [{ url: cover.src, alt: cover.alt }] : undefined,
    },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title: `${title} | ${site.name}`,
      description,
    },
  }
}

export default async function ProjectRoute({ params }: Props) {
  const [project, all] = await Promise.all([
    getProject((await params).slug),
    getProjects(),
  ])
  if (!project) notFound()

  // Related projects: listed ones first, then the next projects in order.
  const withPages = all.filter(({ hasPage }) => hasPage)
  const byId = new Map(withPages.map((item) => [item.id, item]))
  const related = project.related
    .map((id) => byId.get(id))
    .filter(
      (item): item is Project => item !== undefined && item.id !== project.id,
    )
  const start = withPages.findIndex(({ id }) => id === project.id)
  for (let step = 1; step < withPages.length && related.length < 3; step++) {
    const next = withPages[(start + step) % withPages.length]
    if (next && next.id !== project.id && !related.includes(next))
      related.push(next)
  }

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Work", path: pages.work },
              { name: project.client, path: paths.project(project.id) },
            ]),
          ]}
        />
      )}
      <ProjectDetailPage project={project} related={related.slice(0, 3)} />
    </>
  )
}
