import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { pages, paths } from "@/config/routes"
import type { ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { ContentImage } from "@/components/ui/ContentImage"
import { Arrow } from "./ServicePageParts"
import styles from "./ServiceCategoryOthers.module.css"

const toneClass = { p: "c-p", s: "c-s", t: "c-t" } as const

/** Service names a card lists before "+N more". */
const shownServices = 3

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`

/**
 * "More capabilities" on a category page: a card for every other category,
 * with its picture from the dashboard (when it has one), tagline and
 * first services. The whole card opens the category page.
 */
export function ServiceCategoryOthers({
  others,
}: {
  others: readonly ServicePillar[]
}) {
  if (others.length === 0) return null

  return (
    <section
      className={cn("sec", styles.section)}
      aria-labelledby="other-categories-title"
    >
      <div className="wrap">
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">More capabilities</span>
            <h2 id="other-categories-title">Explore what else we build.</h2>
          </div>
          <Link className="btn ghost" href={pages.services}>
            All services <Arrow />
          </Link>
        </div>
        <ul className={`${styles.cards} m-slide`} data-reveal-group>
          {others.map((other) => {
            const more = other.services.length - shownServices
            return (
              <li
                key={other.id}
                className={cn(toneClass[other.tone], styles.card)}
                data-reveal="fade"
              >
                <div className={styles.media} aria-hidden="true">
                  {/* the picture, or the icon when there is none, so the
                      icon never covers words on the picture */}
                  {other.imageUrl ? (
                    <ContentImage
                      src={other.imageUrl}
                      sizes="(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 30vw"
                      maxWidth={900}
                      className={styles.image}
                    />
                  ) : (
                    <span className={styles.icon}>
                      <ServiceIcon name={other.icon} size={20} />
                    </span>
                  )}
                  <span className={styles.count}>
                    {plural(other.services.length, "service")}
                  </span>
                </div>
                <div className={styles.body}>
                  <h3>
                    <Link
                      className={styles.link}
                      href={paths.serviceCategory(other.id)}
                    >
                      {other.title}
                    </Link>
                  </h3>
                  {(other.tagline || other.description) && (
                    <p className={styles.tagline}>
                      {other.tagline || other.description}
                    </p>
                  )}
                  {other.services.length > 0 && (
                    <ul
                      className={styles.chips}
                      aria-label={`${other.title} services`}
                    >
                      {other.services.slice(0, shownServices).map((service) => (
                        <li
                          key={service.id}
                          className={service.slug ? undefined : styles.soon}
                        >
                          {service.name}
                          {!service.slug && <small>Soon</small>}
                        </li>
                      ))}
                      {more > 0 && (
                        <li className={styles.more}>+{more} more</li>
                      )}
                    </ul>
                  )}
                  <span className={styles.cta} aria-hidden="true">
                    Explore {other.title} <Arrow />
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
