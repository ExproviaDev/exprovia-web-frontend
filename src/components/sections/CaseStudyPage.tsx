import Image from "next/image"
import Link from "next/link"
import { anchors } from "@/config/routes"
import { SupportDemo } from "@/components/widgets/SupportDemo"
import { CaseStudyNavigation } from "@/components/widgets/CaseStudyNavigation"
import type { CaseStudy } from "@/types/api.types"
import styles from "./CaseStudyPage.module.css"

export function CaseStudyPage({ study }: { study: CaseStudy }) {
  const { demo } = study
  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <section className={styles.hero} aria-labelledby="case-title">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Case study</span>
          </nav>
          <div className={styles.heroGrid}>
            <div className={styles.intro}>
              <p className={styles.eyebrow}>
                {demo ? "Demonstration case study" : "Case study"}
              </p>
              <p className={styles.client}>{study.client}</p>
              <h1 id="case-title">{study.headline}</h1>
              <p className={styles.summary}>{study.summary}</p>
              <div className={styles.actions}>
                {demo && (
                  <a className="btn pri" href="#features">
                    Try the demo <span aria-hidden="true">↗</span>
                  </a>
                )}
                <a className="btn ghost" href="#results">
                  {demo ? "View modeled results" : "View results"}
                </a>
              </div>
            </div>
            <figure className={styles.cover}>
              <Image
                src={study.cover.src}
                alt={study.cover.alt}
                fill
                sizes="(max-width: 850px) 92vw, 46vw"
                preload
              />
              {demo && (
                <figcaption>Concept imagery · {study.client}</figcaption>
              )}
            </figure>
          </div>
          <dl className={styles.facts}>
            {study.facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <div className={`wrap ${styles.content}`}>
        <CaseStudyNavigation
          links={study.sections.map(({ id, label }) => ({ id, label }))}
        />
        <article className={styles.article} aria-label={study.client}>
          {study.sections.map(({ id, title, summary, points }, index) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`case-${id}`}
              className={styles.section}
            >
              <div className={styles.sectionTitle}>
                <span aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h2 id={`case-${id}`}>{title}</h2>
              </div>
              <p className={styles.sectionIntro}>{summary}</p>
              {id === "features" && demo && <SupportDemo />}
              {id === "solution" && (
                <figure className={styles.walkthrough}>
                  {study.video ? (
                    <video
                      controls
                      playsInline
                      preload="none"
                      poster={study.video.poster}
                      aria-label="Example workflow walkthrough"
                    >
                      <source src={study.video.src} type="video/mp4" />
                    </video>
                  ) : (
                    <div className={styles.videoPlaceholder}>
                      Project walkthrough video
                    </div>
                  )}
                  {study.video && (
                    <figcaption>{study.video.caption}</figcaption>
                  )}
                </figure>
              )}
              {id === "architecture" && demo && (
                <ol
                  className={styles.architecture}
                  aria-label="Proposed request flow"
                >
                  {[
                    "Storefront chat",
                    "Intent + permissions",
                    "Knowledge / order / ticket",
                    "Validated response",
                  ].map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
              {id === "results" && (
                <dl className={styles.metrics}>
                  {study.metrics.map(({ value, label, detail }) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                      <dd className={styles.metricDetail}>{detail}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <dl className={styles.points}>
                {points.map(([term, text]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <section className={styles.cta} aria-labelledby="case-contact">
            <h2 id="case-contact">
              Planning a support workflow for your store?
            </h2>
            <p>
              Discuss the workflows you want to automate and where your team
              needs to stay involved.
            </p>
            <Link className="btn pri" href={anchors.contact}>
              Discuss your project <span aria-hidden="true">↗</span>
            </Link>
          </section>
        </article>
      </div>
    </main>
  )
}
