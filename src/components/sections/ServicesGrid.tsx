import Image from "next/image"
import Link from "next/link"
import type { CSSProperties } from "react"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ServiceStack } from "@/components/widgets/ServiceStack"
import { pages } from "@/config/routes"
import { fallbackHomeService, homeServiceLooks } from "@/content/homeServices"
import type { FeaturedService } from "@/types/api.types"
import { fallbackServiceArt, serviceArt } from "./serviceArt"
import styles from "./ServicesGrid.module.css"

const pad = (n: number) => String(n).padStart(2, "0")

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
 * on phones). Each shows an illustration, the API's text and points, and
 * the tech stack from src/content/homeServices.ts.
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
            const look = homeServiceLooks[service.id] ?? fallbackHomeService
            return (
              <article
                key={service.id}
                className={styles.panel}
                style={
                  {
                    "--i": i,
                    "--a": look.accent.main,
                    "--as": look.accent.soft,
                    "--ad": look.accent.deep,
                  } as CSSProperties
                }
              >
                <div className={styles.art} aria-hidden="true">
                  <svg
                    viewBox="0 0 480 280"
                    focusable="false"
                    dangerouslySetInnerHTML={{
                      __html: serviceArt[service.id] ?? fallbackServiceArt,
                    }}
                  />
                </div>
                <div className={styles.info}>
                  <div className={styles.meta}>
                    <span className={styles.count}>
                      {pad(i + 1)} <i>/ {total}</i>
                    </span>
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  {service.features.length > 0 && (
                    <ul className={styles.points}>
                      {service.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                  )}
                  {look.tools.length > 0 && (
                    <div className={styles.tech}>
                      <span className={styles.label}>Tech stack</span>
                      <ul className={styles.chips}>
                        {look.tools.map((tool) => (
                          <li key={tool.name}>
                            {tool.logo ? (
                              <Image
                                src={`/icons/${tool.logo}.svg`}
                                alt=""
                                width={20}
                                height={20}
                                unoptimized
                              />
                            ) : (
                              <span className={styles.toolIcon} aria-hidden="true">
                                <ServiceIcon name={tool.icon} size={18} />
                              </span>
                            )}
                            {tool.name}
                          </li>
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
