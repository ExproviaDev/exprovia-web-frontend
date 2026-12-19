import Link from "next/link"
import { ContentImage } from "@/components/ui/ContentImage"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import {
  ServiceExplorer,
  type ExplorerItem,
} from "@/components/widgets/ServiceExplorer"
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
/** The most points and expertise chips a service shows. */
const MAX_POINTS = 4
const MAX_CHIPS = 4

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

function Check() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

/**
 * Homepage "Our services": the featured service categories from the API in
 * an explorer as wide as the page. Everything comes from the dashboard: the
 * picture (shown whole), colour, icon, text, the category's services as
 * points and its tags as expertise.
 */
export function ServicesGrid({ services }: { services: FeaturedService[] }) {
  if (!services.length) return null
  const total = pad(services.length)

  const items: ExplorerItem[] = services.map((service, i) => {
    const points = (
      service.services.length ? service.services : service.features
    ).slice(0, MAX_POINTS)
    const chips = service.tags.slice(0, MAX_CHIPS)
    return {
      id: service.id,
      title: service.title,
      color: service.color ?? toneColor[service.tone],
      art: (
        <div className={styles.shot}>
          {service.imageUrl ? (
            <ContentImage
              src={service.imageUrl}
              className={styles.photo}
              sizes="(max-width: 1024px) 92vw, 56vw"
              maxWidth={1600}
            />
          ) : (
            <span className={styles.icon}>
              <ServiceIcon name={service.icon} size={64} />
            </span>
          )}
        </div>
      ),
      overlay: (
        <div className={styles.overlay}>
          <span className={styles.badge}>
            <span className={styles.badgeIcon}>
              <ServiceIcon name={service.icon} size={18} />
            </span>
            {pad(i + 1)} <i>/ {total}</i>
          </span>
          {chips.length > 0 && (
            <ul className={styles.chips}>
              {chips.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
        </div>
      ),
      content: (
        <>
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
          <Link
            className={styles.go}
            href={service.href}
            aria-label={`Explore service: ${service.title}`}
          >
            Explore service
            <span className={styles.goIcon}>
              <Arrow />
            </span>
          </Link>
        </>
      ),
    }
  })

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

        <div data-reveal="rise">
          <ServiceExplorer items={items} />
        </div>

        <div className={styles.cta}>
          <Link className="btn pri lg" href={pages.services}>
            Explore all services
          </Link>
        </div>
      </div>
    </section>
  )
}
