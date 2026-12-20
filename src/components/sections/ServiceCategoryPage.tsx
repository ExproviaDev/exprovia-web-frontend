import Link from "next/link"
import { JsonLd } from "@/components/ui/JsonLd"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { CategoryServiceList } from "@/components/widgets/CategoryServiceList"
import { anchors, pages, paths } from "@/config/routes"
import { site } from "@/config/site"
import type { ServiceCategoryDetails } from "@/schemas/serviceCategory.schema"
import type { ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { breadcrumbJsonLd } from "@/utils/jsonLd"
import { ServiceCategoryOthers } from "./ServiceCategoryOthers"
import { ServiceCategoryOverview } from "./ServiceCategoryOverview"
import { Arrow } from "./ServicePageParts"
import { ContentImage } from "@/components/ui/ContentImage"
import { MediaFrame } from "@/components/ui/MediaFrame"
import overview from "./ServicesOverviewPage.module.css"
import styles from "./ServiceCategoryPage.module.css"
import { StatTiles } from "@/components/ui/StatTiles"

const toneClass = { p: "c-p", s: "c-s", t: "c-t" } as const

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`

/**
 * /services/{slug}: one service category (a capability) with its services,
 * a page at a time. A service with a published page links to it; the
 * others show as coming soon, with a way to ask about them.
 */
export function ServiceCategoryPage({
  category,
  nextCursor = null,
  guides,
  details = category.details,
  others,
}: {
  /** The category with the first page of its services. */
  category: ServicePillar
  /** Where its next services start; null when all are shown. */
  nextCursor?: string | null
  /** How many of its services have a full guide (their own page). */
  guides: number
  /** The Overview below the hero; left out when there is none. */
  details?: ServiceCategoryDetails
  /** The other categories, for moving between them. */
  others: readonly ServicePillar[]
}) {
  const path = paths.serviceCategory(category.id)
  const total = category.serviceCount

  return (
    <main
      id="main"
      tabIndex={-1}
      className={cn(overview.page, toneClass[category.tone])}
    >
      {site.url && (
        <JsonLd
          data={breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Services", path: pages.services },
            { name: category.title, path },
          ])}
        />
      )}

      <section
        className={cn(overview.hero, styles.hero)}
        aria-labelledby="category-title"
      >
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-t" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={overview.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={pages.services}>Services</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{category.title}</li>
            </ol>
          </nav>
          <div className={cn(overview.heroGrid, styles.heroGrid)}>
            <div className={overview.heroCopy}>
              <span className="kick">
                <span className={styles.kickIcon}>
                  <ServiceIcon name={category.icon} size={16} />
                </span>
                {category.tagline || "Service category"}
              </span>
              <h1 id="category-title" className={styles.title}>
                {category.title}
              </h1>
              {category.description && <p>{category.description}</p>}
              <StatTiles
                items={[
                  {
                    value: total,
                    label: total === 1 ? "service" : "services",
                    icon: "LuLayoutGrid",
                    tone: "p",
                  },
                  // Services without a page yet are counted as coming soon.
                  ...(total > guides
                    ? [
                        {
                          value: total - guides,
                          label: "coming soon",
                          icon: "LuClock",
                          tone: "t" as const,
                        },
                      ]
                    : []),
                  {
                    value: "10 days",
                    label: "AI Discovery Sprint",
                    icon: "LuTimer",
                    tone: "s",
                  },
                ]}
              />
              <div className={overview.actions}>
                {total > 0 && (
                  <a className="btn pri lg" href="#category-services">
                    See the {plural(total, "service")} <Arrow />
                  </a>
                )}
                <Link className="btn ghost lg" href={anchors.contact}>
                  Talk to an expert
                </Link>
              </div>
            </div>
            {category.imageUrl && (
              <div className={styles.heroSide}>
                <MediaFrame
                  className={styles.visual}
                  shapeOf={category.imageUrl}
                >
                  <ContentImage
                    className={styles.image}
                    src={category.imageUrl}
                    sizes="(max-width: 1023px) 92vw, (max-width: 1599px) 46vw, 560px"
                    maxWidth={1300}
                    preload
                  />
                </MediaFrame>
              </div>
            )}
          </div>
        </div>
      </section>

      <ServiceCategoryOverview
        name={category.title}
        tags={category.tags}
        details={details}
      />

      <section
        id="category-services"
        className={cn("sec", styles.servicesSection)}
        aria-labelledby="category-services-title"
      >
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="kick">{category.title}</span>
              <h2 id="category-services-title">
                {total > 0
                  ? `${plural(total, "service")} to choose from.`
                  : "Services coming soon."}
              </h2>
            </div>
            <p className="lede">
              Open a service for its full guide: what it includes, how we build
              it and how a project starts. Start with one, or combine several
              into one connected system.
            </p>
          </div>

          {category.services.length > 0 ? (
            <CategoryServiceList
              categoryId={category.id}
              initial={{ items: [...category.services], nextCursor }}
              total={total}
            />
          ) : (
            <div className={styles.empty}>
              <p>
                We are writing up the services in {category.title}. Tell us what
                you need and we will point you to the right starting point.
              </p>
              <Link className="btn pri" href={anchors.contact}>
                Book a free consultation <Arrow />
              </Link>
            </div>
          )}
        </div>
      </section>

      <ServiceCategoryOthers others={others} />
    </main>
  )
}
