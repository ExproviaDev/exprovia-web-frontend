import type { CSSProperties } from "react"
import Link from "next/link"
import { ContentImage } from "@/components/ui/ContentImage"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { anchors, pages } from "@/config/routes"
import type { FeaturedService, Tone } from "@/types/api.types"
import styles from "./ServicesGrid.module.css"

/** The brand colour for a category without a colour of its own. */
const toneColor: Record<Tone, string> = {
  p: "var(--P)",
  s: "var(--S)",
  t: "var(--T)",
}
/** The most points a service card lists. */
const MAX_POINTS = 3

function Arrow({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  )
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

/**
 * Homepage "Our services": the featured service categories from the API as
 * wide cards, two to a row. Everything comes from the dashboard: the picture
 * (shown whole), colour, icon, text and the category's services as points.
 * The whole card links to the category.
 */
export function ServicesGrid({ services }: { services: FeaturedService[] }) {
  if (!services.length) return null

  return (
    <section
      className={`sec ${styles.section}`}
      id="services"
      aria-labelledby="h-svc"
    >
      <div className="wrap">
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">Our services</span>
            <h2 id="h-svc">
              AI, web and mobile app development under one roof
            </h2>
          </div>
          <p className="lede">
            Start with one service, or combine them into a single platform built
            around your data, your systems and your team.
          </p>
        </div>

        <ul className={`${styles.grid} m-slide`} data-reveal-group>
          {services.map((service) => {
            const points = (
              service.services.length ? service.services : service.features
            ).slice(0, MAX_POINTS)
            return (
              <li
                key={service.id}
                data-reveal="fade"
                style={
                  {
                    "--a": service.color ?? toneColor[service.tone],
                  } as CSSProperties
                }
              >
                <article className={styles.card} data-spotlight>
                  <div className={styles.media} aria-hidden="true">
                    <div className={styles.shot}>
                      {service.imageUrl ? (
                        <ContentImage
                          src={service.imageUrl}
                          className={styles.photo}
                          sizes="(max-width: 660px) 84vw, (max-width: 1100px) 44vw, 300px"
                          maxWidth={900}
                        />
                      ) : (
                        <span className={styles.art}>
                          <ServiceIcon name={service.icon} size={64} />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className={styles.body}>
                    <div className={styles.top}>
                      <span className={styles.icon}>
                        <ServiceIcon name={service.icon} size={22} />
                      </span>
                      <h3 className={styles.title}>
                        <Link className={styles.link} href={service.href}>
                          {service.title}
                        </Link>
                      </h3>
                      <span className={styles.go} aria-hidden="true">
                        <Arrow size={17} />
                      </span>
                    </div>
                    <p className={styles.text}>{service.description}</p>
                    {points.length > 0 && (
                      <ul className={styles.points}>
                        {points.map((point) => (
                          <li key={point}>
                            <Check />
                            {point}
                          </li>
                        ))}
                      </ul>
                    )}
                    <span className={styles.more} aria-hidden="true">
                      View details
                      <Arrow size={14} />
                    </span>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>

        <div className={styles.cta} data-reveal="rise">
          <Link className="btn pri lg" href={pages.services}>
            Explore all services
            <Arrow />
          </Link>
          <span className={styles.rule} aria-hidden="true" />
          <Link className={styles.talk} href={anchors.contact}>
            Talk to our team
            <Arrow size={14} />
          </Link>
        </div>
      </div>
    </section>
  )
}
