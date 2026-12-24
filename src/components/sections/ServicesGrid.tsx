import Link from "next/link"
import type { CSSProperties } from "react"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ServiceStack } from "@/components/widgets/ServiceStack"
import { anchors, pages } from "@/config/routes"
import type { FeaturedService, Tone } from "@/types/api.types"
import styles from "./ServicesGrid.module.css"

const pad = (n: number) => String(n).padStart(2, "0")
const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`

/** The brand colour for a category without a colour of its own. */
const toneColor: Record<Tone, string> = {
  p: "var(--P)",
  s: "var(--S)",
  t: "var(--T)",
}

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

function ArrowUpRight() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  )
}

function Tick() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="11"
      height="11"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

/** One featured category: icon, name, tagline, text, services, tags, link. */
function ServiceCard({
  service,
  index,
}: {
  service: FeaturedService
  index: number
}) {
  const titleId = `svc-${service.id}`
  const more = service.serviceCount - service.services.length
  return (
    <article
      className={styles.card}
      data-card=""
      aria-labelledby={titleId}
      style={
        {
          "--a": service.color ?? toneColor[service.tone],
        } as CSSProperties
      }
    >
      <div className={styles.inner} data-inner="">
        <div className={styles.top}>
          <span className={styles.icon} aria-hidden="true">
            <ServiceIcon name={service.icon} size={24} />
          </span>
          {service.serviceCount > 0 && (
            <span className={styles.badge}>
              {plural(service.serviceCount, "service")}
            </span>
          )}
          <span className={styles.num} aria-hidden="true">
            {pad(index + 1)}
          </span>
        </div>

        <h3 id={titleId} className={styles.title}>
          {service.title}
        </h3>
        {service.tagline && <p className={styles.tagline}>{service.tagline}</p>}
        {service.description && (
          <p className={styles.text}>{service.description}</p>
        )}

        {service.services.length > 0 && (
          <div className={styles.get}>
            <p className={styles.label}>What you get</p>
            <ul className={styles.list}>
              {service.services.map(({ title, href }) => (
                <li key={title}>
                  <span className={styles.tick}>
                    <Tick />
                  </span>
                  {href ? (
                    <Link href={href} className={styles.service}>
                      {title}
                    </Link>
                  ) : (
                    <span className={styles.service}>{title}</span>
                  )}
                </li>
              ))}
              {more > 0 && (
                <li>
                  <span
                    className={`${styles.tick} ${styles.tickMore}`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                  <Link href={service.href} className={styles.service}>
                    {plural(more, "more service")}
                  </Link>
                </li>
              )}
            </ul>
          </div>
        )}

        <div className={styles.foot}>
          {service.tags.length > 0 && (
            <ul
              className={styles.chips}
              aria-label={`${service.title}: topics`}
            >
              {service.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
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
      </div>
      {/* Darkens the card while the next one lies on it (ServiceStack). */}
      <span className={styles.shade} data-shade="" aria-hidden="true" />
    </article>
  )
}

/** The closing card, after every category. */
function ProjectCard() {
  return (
    <aside
      className={`${styles.card} ${styles.end}`}
      data-card=""
      aria-labelledby="svc-end"
    >
      <div className={styles.inner} data-inner="">
        <p className={`${styles.label} ${styles.endLabel}`}>Next step</p>
        <h3 id="svc-end" className={styles.endTitle}>
          Have a project in mind?
        </h3>
        <p className={`${styles.text} ${styles.endText}`}>
          Tell us what you want to build, and we will suggest the right
          approach, timeline and budget.
        </p>
        <Link className={`${styles.go} ${styles.endGo}`} href={anchors.contact}>
          Book a free consultation
          <span className={styles.arr}>
            <Arrow />
          </span>
        </Link>
        <svg
          className={styles.endArrow}
          viewBox="0 0 120 60"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2 30h104M84 6l28 24-28 24"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className={styles.shade} data-shade="" aria-hidden="true" />
    </aside>
  )
}

/**
 * Homepage "Our services": the featured service categories from the API as
 * a deck of dark cards. On a laptop or desktop the section holds still while
 * the page scrolls, and each card rises over the one before, which steps back
 * into a stack; the column on the left shows which category is on top. After
 * the last category a closing card asks for the project. On phones and
 * tablets the cards are a swipeable row. Everything in a card comes from the
 * dashboard: the colour, icon, name, tagline, text, services and tags.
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
        <ServiceStack
          names={services.map(({ title }) => title)}
          intro={
            <>
              <span className="kick">Our services</span>
              <h2 id="h-svc" className={styles.heading}>
                AI, web and mobile app development under one roof
              </h2>
              <p className={styles.lede}>
                Start with one service, or combine them into a single platform
                built around your data, your systems and your team.
              </p>
              <div className={styles.links}>
                <Link className="btn pri" href={pages.services}>
                  Explore all services
                </Link>
                <Link className={styles.talk} href={anchors.contact}>
                  Not sure what you need? Let&apos;s talk
                  <ArrowUpRight />
                </Link>
              </div>
            </>
          }
        >
          {services.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} />
          ))}
          <ProjectCard />
        </ServiceStack>
      </div>
    </section>
  )
}
