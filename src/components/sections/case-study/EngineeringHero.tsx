import Image from "next/image"
import Link from "next/link"
import { paths } from "@/config/routes"
import type { CaseStudy } from "@/schemas/caseStudyPage.schema"
import { isRemote, sizedImage } from "@/utils/image"
import legacy from "../CaseStudyPage.module.css"
import styles from "./EngineeringCaseStudy.module.css"

export function EngineeringHero({ study }: { study: CaseStudy }) {
  const { hero } = study
  return (
    <header className={`${legacy.hero} ${styles.hero}`}>
      <div className="wrap">
        <div className={legacy.heroGrid}>
          <div className={legacy.intro}>
            {/* Inside the text column, so the picture beside it starts level
                with the breadcrumb and no space is left above it. */}
            <nav aria-label="Breadcrumb" className={legacy.breadcrumb}>
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href={paths.caseStudies}>Case studies</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{study.client}</span>
            </nav>
            <p className={legacy.eyebrow}>{hero.eyebrow}</p>
            <p className={legacy.client}>{study.client}</p>
            <h1 id="case-title">{hero.headline}</h1>
            <p className={legacy.summary}>{study.summary}</p>
            <div className={legacy.actions}>
              <a className="btn pri" href="#overview">
                Explore the Case Study
              </a>
              {hero.demoSectionId && (
                <a className="btn ghost" href={`#${hero.demoSectionId}`}>
                  Try the Interactive Demo
                </a>
              )}
            </div>
          </div>
          {/* The key numbers sit under the picture, so the two columns end
              close together whatever the length of the text. */}
          <div className={styles.heroSide}>
            <figure className={legacy.cover}>
              <Image
                src={sizedImage(study.cover.src, 1300)}
                alt={study.cover.alt}
                fill
                preload
                unoptimized={isRemote(study.cover.src)}
                sizes="(max-width: 850px) 92vw, 46vw"
              />
              {hero.coverCaption && (
                <figcaption>{hero.coverCaption}</figcaption>
              )}
            </figure>
            {study.metrics.length > 0 && (
              <div className={styles.heroStats}>
                <p>At a glance</p>
                <dl>
                  {study.metrics.slice(0, 3).map(({ value, label }) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
        {hero.facts.length > 0 && (
          <dl className={`${legacy.facts} ${styles.metadata}`}>
            {hero.facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </header>
  )
}
