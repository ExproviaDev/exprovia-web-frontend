import Link from "next/link"
import type { CSSProperties } from "react"
import { ContentImage } from "@/components/ui/ContentImage"
import { MediaFrame } from "@/components/ui/MediaFrame"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ServiceStack } from "@/components/widgets/ServiceStack"
import { pages } from "@/config/routes"
import type { FeaturedService, Tone } from "@/types/api.types"
import styles from "./ServicesGrid.module.css"

const pad = (n: number) => String(n).padStart(2, "0")

/** The brand colour for a category without a colour of its own. */
const toneColor: Record<Tone, string> = {
  p: "var(--P)",
  s: "var(--S)",
  t: "var(--T)",
}
/** The most points and chips that fit a panel. */
const MAX_POINTS = 4
const MAX_CHIPS = 5

function Arrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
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

/**
 * Homepage "Our services": the featured service categories from the API as
 * large panels that stack over each other while scrolling (a swipeable row
 * on phones). Everything in a panel comes from the dashboard: the picture,
 * colour, text, the category's services as points and its tags as chips.
 */
export function ServicesGrid({ services }: { services: FeaturedService[] }) {
  if (!services.length) return null
  const total = pad(services.length)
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
            <h2 id="h-svc">AI, web and mobile app development under one roof</h2>
          </div>
          <p className="lede">
            Start with one service, or combine them into a single platform built
            around your data, your systems and your team.
          </p>
        </div>

        <ServiceStack names={services.map(({ title }) => title)}>
          {services.map((service, i) => {
            const points = (
              service.services.length ? service.services : service.features
            ).slice(0, MAX_POINTS)
            const chips = service.tags.slice(0, MAX_CHIPS)
            return (
              <article
                key={service.id}
                className={styles.panel}
                style={
                  {
                    "--i": i,
                    "--a": service.color ?? toneColor[service.tone],
                  } as CSSProperties
                }
              >
                <div className={styles.art}>
                  {service.imageUrl ? (
                    <>
                      {/* a soft, blurred copy fills the space around it */}
                      <span className={styles.backdrop} aria-hidden="true">
                        <ContentImage
                          src={service.imageUrl}
                          sizes="160px"
                          maxWidth={320}
                        />
                      </span>
                      {/* the whole picture, in a frame of its own shape */}
                      <MediaFrame
                        shapeOf={service.imageUrl}
                        className={styles.frame}
                        maxHeight={540}
                      >
                        <ContentImage
                          src={service.imageUrl}
                          alt={service.title}
                          className={styles.photo}
                          sizes="(max-width: 900px) 86vw, 620px"
                          maxWidth={1240}
                        />
                      </MediaFrame>
                    </>
                  ) : (
                    <span className={styles.icon} aria-hidden="true">
                      <ServiceIcon name={service.icon} size={56} />
                    </span>
                  )}
                </div>
                <div className={styles.info}>
                  <div className={styles.meta}>
                    <span className={styles.count}>
                      {pad(i + 1)} <i>/ {total}</i>
                    </span>
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  {points.length > 0 && (
                    <ul className={styles.points}>
                      {points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                  {chips.length > 0 && (
                    <div className={styles.tech}>
                      <span className={styles.label}>Expertise</span>
                      <ul className={styles.chips}>
                        {chips.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <Link
                    className={styles.go}
                    href={service.href}
                    aria-label={`Explore service: ${service.title}`}
                  >
                    Explore service
                    <span className={styles.arr}>
                      <Arrow />
                    </span>
                  </Link>
                </div>
                <span className={styles.shade} data-shade aria-hidden="true" />
              </article>
            )
          })}
        </ServiceStack>

        <div className={styles.cta}>
          <Link className="btn pri lg" href={pages.services}>
            Explore all services
          </Link>
        </div>
      </div>
    </section>
  )
}
