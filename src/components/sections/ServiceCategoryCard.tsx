import Link from "next/link"
import type { ReactNode } from "react"
import { ContentImage } from "@/components/ui/ContentImage"
import { paths } from "@/config/routes"
import type { ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { Arrow } from "./ServicePageParts"
import styles from "./ServicesOverviewPage.module.css"

/** Services named on a card; the rest are counted as "+N more". */
const SHOWN_SERVICES = 4

/**
 * A capability card on /services: the category's dashboard picture, icon,
 * place in the list, tagline, text and first services, linking to its page.
 * Rendered on the server for the first page and in the browser for the
 * pages "Load more" brings, so the icon comes in ready-drawn.
 */
export function ServiceCategoryCardBody({
  pillar,
  index,
  total,
  icon,
}: {
  pillar: ServicePillar
  index: number
  /** How many categories there are, for "01 / 06". */
  total: number
  icon: ReactNode
}) {
  const shown = pillar.services.slice(0, SHOWN_SERVICES)
  const more = pillar.serviceCount - shown.length
  return (
    <>
      {pillar.imageUrl && (
        <div className={styles.categoryVisual}>
          <ContentImage
            className={styles.categoryImage}
            src={pillar.imageUrl}
            sizes="(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 30vw"
            maxWidth={900}
          />
        </div>
      )}
      <div className={styles.categoryBody}>
        <div className={styles.categoryHead}>
          <span className={styles.categoryIcon}>{icon}</span>
          <span className={styles.categoryCount}>
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(Math.max(total, index + 1)).padStart(2, "0")}
          </span>
        </div>
        <h3>
          <Link
            className={styles.categoryLink}
            href={paths.serviceCategory(pillar.id)}
          >
            {pillar.title}
          </Link>
        </h3>
        {pillar.tagline && (
          <p className={styles.categoryTagline}>{pillar.tagline}</p>
        )}
        {pillar.description && (
          <p className={styles.categoryText}>{pillar.description}</p>
        )}
        {shown.length > 0 && (
          <ul
            className={styles.categoryServices}
            aria-label={`${pillar.title} services`}
          >
            {shown.map((service) => (
              <li
                key={service.id}
                className={service.slug ? undefined : styles.categorySoon}
              >
                {service.name}
                {!service.slug && <small>Soon</small>}
              </li>
            ))}
            {more > 0 && <li>+{more} more</li>}
          </ul>
        )}
        <span className={styles.categoryAction} aria-hidden="true">
          View {pillar.serviceCount}{" "}
          {pillar.serviceCount === 1 ? "service" : "services"} <Arrow />
        </span>
      </div>
    </>
  )
}

/** The card's list item classes: the card look in the category's tone. */
export const categoryCardClass = (pillar: ServicePillar) =>
  cn(styles.category, `c-${pillar.tone}`)
