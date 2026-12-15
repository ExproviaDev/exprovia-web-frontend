import Link from "next/link"
import { anchors, paths } from "@/config/routes"
import type { CatalogService } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { Arrow } from "./ServicePageParts"
import styles from "./ServiceCategoryPage.module.css"

/**
 * A service card on its category page: number, name, text and what it
 * includes. One with a published page links to it; the others show as
 * coming soon, with a way to ask about them. Rendered on the server for the
 * first page and in the browser for the pages "Load more" brings.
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
  return (
    <>
      <div className={styles.serviceHead}>
        <span className={styles.num}>{String(index + 1).padStart(2, "0")}</span>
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
      {service.summary && <p>{service.summary}</p>}
      {service.includes.length > 0 && (
        <ul className={styles.includes} aria-label={`${service.name} includes`}>
          {service.includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {service.slug ? (
        <span className={styles.action} aria-hidden="true">
          Explore the service <Arrow />
        </span>
      ) : (
        <Link className={styles.ask} href={anchors.contact}>
          Ask about this service <Arrow />
        </Link>
      )}
    </>
  )
}

/** The card's list item classes: linked, or coming soon. */
export const serviceCardClass = (service: CatalogService) =>
  cn(styles.service, service.slug ? styles.linked : styles.soon)
