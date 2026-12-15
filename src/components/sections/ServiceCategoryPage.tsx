import Link from "next/link"
import { JsonLd } from "@/components/ui/JsonLd"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { anchors, pages, paths } from "@/config/routes"
import { site } from "@/config/site"
import type { ServiceCategoryDetails } from "@/schemas/serviceCategory.schema"
import type { ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { breadcrumbJsonLd } from "@/utils/jsonLd"
import { ServiceCategoryOverview } from "./ServiceCategoryOverview"
import { Arrow } from "./ServicePageParts"
import { ServiceVisual } from "./ServiceVisual"
import overview from "./ServicesOverviewPage.module.css"
import styles from "./ServiceCategoryPage.module.css"

const toneClass = { p: "c-p", s: "c-s", t: "c-t" } as const

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`

/**
 * /services/category/{slug}: one service category (a capability) with all of
 * its services. A service with a published page links to it; the others
 * show as coming soon, with a way to ask about them.
 */
export function ServiceCategoryPage({
  category,
  details = category.details,
  others,
}: {
  category: ServicePillar
  /** The Overview below the hero; left out when there is none. */
  details?: ServiceCategoryDetails
  /** The other categories, for moving between them. */
  others: readonly ServicePillar[]
}) {
  const path = paths.serviceCategory(category.id)
  const { services } = category
  const guides = services.filter(({ slug }) => slug).length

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

      <section className={overview.hero} aria-labelledby="category-title">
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
          <div className={overview.heroGrid}>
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
              <dl className={overview.heroStats}>
                <div>
                  <dt>{services.length}</dt>
                  <dd>{services.length === 1 ? "service" : "services"}</dd>
                </div>
                {guides > 0 && (
                  <div>
                    <dt>{guides}</dt>
                    <dd>{guides === 1 ? "full guide" : "full guides"}</dd>
                  </div>
                )}
                <div>
                  <dt>10 days</dt>
                  <dd>to a working prototype</dd>
                </div>
              </dl>
              <div className={overview.actions}>
                {services.length > 0 && (
                  <a className="btn pri lg" href="#category-services">
                    See the {plural(services.length, "service")} <Arrow />
                  </a>
                )}
                <Link className="btn ghost lg" href={anchors.contact}>
                  Talk to an expert
                </Link>
              </div>
            </div>
            <div className={cn("glass", styles.visual)}>
              <ServiceVisual kind={category.visual} />
            </div>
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
                {services.length > 0
                  ? `${plural(services.length, "service")} to choose from.`
                  : "Services coming soon."}
              </h2>
            </div>
            <p className="lede">
              Open a service for its full guide: what it includes, how we build
              it and how a project starts. Start with one, or combine several
              into one connected system.
            </p>
          </div>

          {services.length > 0 ? (
            <ul className={styles.services}>
              {services.map((service, index) => (
                <li
                  key={service.id}
                  id={service.id}
                  className={cn(
                    styles.service,
                    service.slug ? styles.linked : styles.soon,
                  )}
                >
                  <div className={styles.serviceHead}>
                    <span className={styles.num}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {!service.slug && (
                      <span className={styles.badge}>Coming soon</span>
                    )}
                  </div>
                  <h3>
                    {service.slug ? (
                      <Link
                        className={styles.cardLink}
                        href={paths.service(service.slug)}
                      >
                        {service.name}
                      </Link>
                    ) : (
                      service.name
                    )}
                  </h3>
                  {service.summary && <p>{service.summary}</p>}
                  {service.includes.length > 0 && (
                    <ul
                      className={styles.includes}
                      aria-label={`${service.name} includes`}
                    >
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
                </li>
              ))}
            </ul>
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

      {others.length > 0 && (
        <section
          className={cn("sec", styles.othersSection)}
          aria-labelledby="other-categories-title"
        >
          <div className="wrap">
            <div className="sh">
              <div>
                <span className="kick">More capabilities</span>
                <h2 id="other-categories-title">Explore what else we build.</h2>
              </div>
              <Link className="btn ghost" href={pages.services}>
                All services <Arrow />
              </Link>
            </div>
            <ul className={styles.others}>
              {others.map((other) => (
                <li key={other.id} className={toneClass[other.tone]}>
                  <Link href={paths.serviceCategory(other.id)}>
                    <span className={styles.otherIcon}>
                      <ServiceIcon name={other.icon} size={20} />
                    </span>
                    <span className={styles.otherText}>
                      <b>{other.title}</b>
                      <small>{plural(other.services.length, "service")}</small>
                    </span>
                    <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  )
}
