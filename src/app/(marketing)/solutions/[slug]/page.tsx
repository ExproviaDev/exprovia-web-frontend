import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  SolutionDetailPage,
  type SolutionService,
} from "@/components/sections/SolutionDetailPage"
import { JsonLd } from "@/components/ui/JsonLd"
import { pages, paths } from "@/config/routes"
import { site } from "@/config/site"
import { pageTitle } from "@/utils/title"
import {
  getServiceCatalog,
  getSolutionGroups,
  getSolutionPage,
  getSolutionPageIndex,
} from "@/services/contentService"
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/utils/jsonLd"

type Props = { params: Promise<{ slug: string }> }

/**
 * Published solutions are built ahead; a solution published later is
 * rendered on its first visit, so new pages need no rebuild. An unknown or
 * unpublished slug is a 404.
 */
export const dynamicParams = true

export async function generateStaticParams() {
  const solutions = await getSolutionPageIndex()
  return solutions.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const solution = await getSolutionPage((await params).slug)
  if (!solution) return {}
  const canonical = site.url
    ? new URL(paths.solution(solution.slug), site.url).href
    : undefined
  const title = pageTitle(solution.seo?.title ?? `${solution.name} Solutions`)
  const description = solution.seo?.description ?? solution.summary
  return {
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    openGraph: {
      type: "website",
      title: `${title} | ${site.name}`,
      description,
      url: canonical,
      siteName: site.name,
    },
    twitter: { card: "summary", title: `${title} | ${site.name}`, description },
  }
}

export default async function SolutionRoute({ params }: Props) {
  const slug = (await params).slug
  const [solution, index, catalog, groups] = await Promise.all([
    getSolutionPage(slug),
    getSolutionPageIndex(),
    getServiceCatalog(),
    getSolutionGroups(),
  ])
  if (!solution) notFound()

  // Resolve catalog service ids; unknown ids are skipped.
  const catalogServices = new Map(
    catalog.flatMap((pillar) =>
      pillar.services.map((service) => [service.id, { service, pillar }]),
    ),
  )
  const services: SolutionService[] = solution.serviceIds.flatMap((id) => {
    const match = catalogServices.get(id)
    if (!match) return []
    const { service, pillar } = match
    return [
      {
        id,
        name: service.name,
        summary: service.summary,
        // Its own page, else its card on its category's page.
        href: service.slug
          ? paths.service(pillar.id, service.slug)
          : `${paths.serviceCategory(pillar.id)}#${service.id}`,
        icon: pillar.icon,
        tone: pillar.tone,
      },
    ]
  })

  // Related solutions: listed ones first, then others from the same group.
  const bySlug = new Map(index.map((item) => [item.slug, item]))
  const related = solution.related
    .map((item) => bySlug.get(item))
    .filter((item) => item !== undefined)
    .filter((item) => item.slug !== solution.slug)
  for (const item of index) {
    if (related.length >= 3) break
    if (
      item.group === solution.group &&
      item.slug !== solution.slug &&
      !related.includes(item)
    )
      related.push(item)
  }

  return (
    <>
      {site.url && (
        <JsonLd
          data={[
            serviceJsonLd({
              name: solution.name,
              serviceType: "AI solution",
              description: solution.summary,
              path: paths.solution(solution.slug),
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Solutions", path: pages.solutions },
              { name: solution.name, path: paths.solution(solution.slug) },
            ]),
            ...(solution.faqs ? [faqJsonLd(solution.faqs.items)] : []),
          ]}
        />
      )}
      <SolutionDetailPage
        solution={solution}
        services={services}
        related={related.slice(0, 3)}
        groups={groups}
      />
    </>
  )
}
