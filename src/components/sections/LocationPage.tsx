import Link from "next/link"
import { JsonLd } from "@/components/ui/JsonLd"
import { anchors, paths } from "@/config/routes"
import { site } from "@/config/site"
import type { LocationPageResponse } from "@/types/api.types"
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd } from "@/utils/jsonLd"

/**
 * Localized landing page. Links to the service and case studies only when
 * those pages are published, as reported by the route.
 */
export function LocationPage({
  location,
  serviceHref,
  caseStudyHrefs,
}: {
  location: LocationPageResponse
  serviceHref?: string
  caseStudyHrefs: ReadonlyMap<string, string>
}) {
  const { service, unique_local_content: content } = location
  const path = paths.location(location.slug)

  return (
    <main id="main" tabIndex={-1}>
      {site.url && (
        <JsonLd
          data={[
            serviceJsonLd({
              name: `${service.title} in ${location.city_name}`,
              serviceType: service.title,
              description: location.seo_meta.meta_description,
              path,
            }),
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: location.city_name, path },
            ]),
            ...(location.faqs.length ? [faqJsonLd(location.faqs)] : []),
          ]}
        />
      )}

      <section className="sec" aria-labelledby="location-title">
        <div className="blob b-p" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted">
            <ol className="m-0 flex list-none flex-wrap gap-2 p-0">
              <li>
                <Link href="/" className="hover:text-brand">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-foreground">
                {location.city_name}
              </li>
            </ol>
          </nav>
          <span className="kick">
            {service.title} · {location.city_name}, {location.country_name}
          </span>
          <h1
            id="location-title"
            className="max-w-[18ch] text-[clamp(2.4rem,5vw,4.6rem)] leading-[1.04]!"
          >
            {location.localized_headline}
          </h1>
          <p className="lede mt-6 max-w-[60ch]!">{content.overview}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn pri lg" href={anchors.contact}>
              Book a free consultation
            </Link>
            {serviceHref && (
              <Link className="btn ghost lg" href={serviceHref}>
                About {service.title}
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="sec s-svc" aria-labelledby="market-title">
        <div className="wrap grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="kick">Local market</span>
            <h2 id="market-title" className="text-[clamp(1.9rem,3.6vw,3.2rem)]">
              {service.title} for businesses in {location.city_name}
            </h2>
          </div>
          <div className="grid gap-6">
            <p className="text-lg text-muted">{content.market_insights}</p>
            {service.features.length > 0 && (
              <ul className="tags m-0 list-none p-0">
                {service.features.map((feature) => (
                  <li key={feature}>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {location.local_case_studies.length > 0 && (
        <section className="sec" aria-labelledby="local-work-title">
          <div className="wrap">
            <div className="sh">
              <div>
                <span className="kick">Local work</span>
                <h2 id="local-work-title">Results near {location.city_name}</h2>
              </div>
            </div>
            <div className="g3">
              {location.local_case_studies.map((study) => {
                const href = caseStudyHrefs.get(study.slug)
                return (
                  <article key={study.id} className="card glass">
                    <span className="n">{study.industry}</span>
                    <h3>{study.title}</h3>
                    <p>{study.challenge}</p>
                    {href && (
                      <Link className="btn ghost sm self-start" href={href}>
                        Read the case study
                      </Link>
                    )}
                  </article>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {location.faqs.length > 0 && (
        <section className="sec s-faq" aria-labelledby="location-faq-title">
          <div className="wrap faq">
            <div className="sh">
              <div>
                <span className="kick">FAQ</span>
                <h2 id="location-faq-title">
                  Questions from {location.city_name}
                </h2>
              </div>
            </div>
            <div className="faq-l glass">
              {location.faqs.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
