import { paths } from "@/config/routes"
import { site } from "@/config/site"
import { JsonLd } from "@/components/ui/JsonLd"
import type { CaseStudy } from "@/schemas/caseStudyPage.schema"
import type { CaseStudySummary } from "@/types/api.types"
import legacy from "../CaseStudyPage.module.css"
import { CaseStudyBlockView } from "./CaseStudyBlocks"
import { CaseStudyGlance } from "./CaseStudyGlance"
import { EngineeringHero } from "./EngineeringHero"
import { EngineeringNavigation } from "./EngineeringNavigation"
import { EngineeringSection, PhaseHeader } from "./EngineeringParts"
import { MoreCaseStudies } from "./MoreCaseStudies"
import { ProductShowcase } from "./ProductShowcase"
import styles from "./EngineeringCaseStudy.module.css"

/**
 * A case study page drawn entirely from its content record: phases hold
 * sections, and sections hold typed blocks (see caseStudyPage.schema.ts).
 * Top to bottom: the hero (text and cover), the project at a glance
 * (numbers and facts), the product screens, the roadmap beside the phases,
 * and more case studies.
 */
export function EngineeringCaseStudyPage({
  study,
  more = [],
}: {
  study: CaseStudy
  /** Other case studies, shown as cards at the end. */
  more?: readonly CaseStudySummary[]
}) {
  return (
    <main id="main" tabIndex={-1} className={`${legacy.page} ${styles.page}`}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `${study.client} · ${study.hero.eyebrow}`,
          description: study.summary,
          publisher: { "@type": "Organization", name: site.name },
          ...(site.url && {
            url: new URL(paths.caseStudy(study.slug), site.url).href,
            image: new URL(study.cover.src, site.url).href,
          }),
        }}
      />
      <EngineeringHero study={study} />
      <CaseStudyGlance study={study} />
      {study.showcase && <ProductShowcase showcase={study.showcase} />}
      <div className={`wrap ${legacy.content} ${styles.layout}`}>
        <EngineeringNavigation
          phases={study.phases.map(({ title, sections }) => ({
            title,
            sections: sections.map(({ id, navLabel }) => ({
              id,
              label: navLabel,
            })),
          }))}
        />
        <article className={legacy.article} aria-label={study.client}>
          {study.phases.map((phase, index) => (
            <div key={phase.title} className={styles.phaseGroup}>
              <PhaseHeader phase={phase} number={index + 1} />
              {phase.sections.map((section, sectionIndex) => {
                const cta = section.blocks.some(({ type }) => type === "cta")
                return (
                  <div
                    key={section.id}
                    className={cta ? `${legacy.cta} ${styles.cta}` : undefined}
                  >
                    {section.aliases.map((alias) => (
                      <span key={alias} id={alias} className={styles.alias} />
                    ))}
                    <EngineeringSection
                      id={section.id}
                      title={section.title}
                      intro={section.intro}
                      kicker={
                        cta ? undefined : `${index + 1}.${sectionIndex + 1}`
                      }
                    >
                      {section.blocks.map((block, blockIndex) => (
                        <CaseStudyBlockView
                          key={blockIndex}
                          block={block}
                          study={study}
                        />
                      ))}
                    </EngineeringSection>
                  </div>
                )
              })}
            </div>
          ))}
        </article>
      </div>
      <MoreCaseStudies studies={more} />
    </main>
  )
}
