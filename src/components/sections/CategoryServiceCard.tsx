import Link from "next/link"
import { anchors, paths } from "@/config/routes"
import type { CatalogService } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { Glyph, GlyphCluster, glyphFor } from "./serviceGlyphs"
import { Arrow } from "./ServicePageParts"
import styles from "./ServiceCategoryPage.module.css"

/** The four card styles, in turn: dark, light, tinted, deep. */
const variants = [styles.v0, styles.v1, styles.v2, styles.v3] as const

/**
 * A service card on its category page: a large number, the name beside a
 * cluster of icons, the text and what it includes. One with a published
 * page links to it; the others show as coming soon, with a way to ask
 * about them. Rendered on the server for the first page and in the browser
 * for the pages "Load more" brings.
 */
export function CategoryServiceCardBody({
  service,
  index,
  categoryId,
}: {
  service: CatalogService
  index: number
  categoryId: string
}) {
  const features = service.includes.map((item) => ({
    item,
    icon: glyphFor(item),
  }))
  return (
    <>
      <div className={styles.top}>
        <div className={styles.titleCol}>
          <div className={styles.serviceHead}>
            <span className={styles.num} aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            {!service.slug && <span className={styles.badge}>Coming soon</span>}
          </div>
          <h3>
            {service.slug ? (
              <Link
                className={styles.cardLink}
                href={paths.service(categoryId, service.slug)}
              >
                {service.name}
              </Link>
            ) : (
              service.name
            )}
          </h3>
        </div>
        <GlyphCluster
          className={styles.glyph}
          main={glyphFor(service.name, "spark")}
          satellites={features.map(({ icon }) => icon)}
          layout={index}
        />
      </div>
      {service.summary && <p>{service.summary}</p>}
      {features.length > 0 && (
        <ul className={styles.includes} aria-label={`${service.name} includes`}>
          {features.map(({ item, icon }) => (
            <li key={item}>
              <span className={styles.fi}>
                <Glyph name={icon} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      )}
      {service.slug ? (
        <span className={styles.action} aria-hidden="true">
          Explore the service
          <span className={styles.arr}>
            <Arrow />
          </span>
        </span>
      ) : (
        <Link className={styles.ask} href={anchors.contact}>
          Ask about this service <Arrow />
        </Link>
      )}
    </>
  )
}

/** The card's list item classes: its style, and linked or coming soon. */
export const serviceCardClass = (service: CatalogService, index: number) =>
  cn(
    styles.service,
    variants[index % variants.length],
    service.slug ? styles.linked : styles.soon,
  )
