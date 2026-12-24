import type { CSSProperties } from "react"
import { site } from "@/config/site"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { cn } from "@/utils/cn"
import type { ExtraSection } from "@/types/api.types"
import {
  Arrow,
  Check,
  columnsFor,
  Comparison,
  SectionHeading,
  SmartLink,
  tones,
} from "./ServicePageParts"
import styles from "./ServiceDetailPage.module.css"

const backgrounds = {
  plain: undefined,
  dotted: styles.dotted,
  lavender: styles.lavender,
  peach: styles.peach,
} as const

/**
 * Page-specific content block from `extraSections`. Each block type maps to
 * a layout that already exists on the page, so extra content always matches
 * the built-in sections.
 */
export function ServiceExtraSection({ block }: { block: ExtraSection }) {
  const titleId = `${block.id}-title`

  // The CTA block is a single panel, so it carries its own heading.
  if (block.type === "cta")
    return (
      <section
        id={block.id}
        className={cn("sec", backgrounds[block.background])}
        aria-labelledby={titleId}
      >
        <div className="wrap">
          <div
            className={cn(styles.proof, styles.blockFlush)}
            data-reveal="fade"
          >
            <div>
              {block.eyebrow && <span className="kick">{block.eyebrow}</span>}
              <h2 id={titleId}>{block.heading}</h2>
              {block.intro && <p>{block.intro}</p>}
              {block.items.length > 0 && (
                <ul>
                  {block.items.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}
            </div>
            <SmartLink href={block.link.href} className="btn pri">
              {block.link.label} <Arrow />
            </SmartLink>
          </div>
        </div>
      </section>
    )

  return (
    <section
      id={block.id}
      className={cn("sec", backgrounds[block.background])}
      aria-labelledby={titleId}
    >
      <div className="wrap">
        <SectionHeading
          id={titleId}
          eyebrow={block.eyebrow}
          heading={block.heading}
          intro={block.intro}
        />
        <ExtraBody block={block} />
      </div>
    </section>
  )
}

function ExtraBody({
  block,
}: {
  block: Exclude<ExtraSection, { type: "cta" }>
}) {
  switch (block.type) {
    case "cards":
      return (
        <div className="g3 m-slide" data-reveal-group>
          {block.items.map(({ icon, title, description, tags }, index) => (
            <article
              key={title}
              className={`card glass ${styles.useCase} ${tones[index % tones.length]}`}
              data-reveal="fade"
            >
              {icon && (
                <span className={styles.icon}>
                  <ServiceIcon name={icon} />
                </span>
              )}
              <h3>{title}</h3>
              <p>{description}</p>
              {tags.length > 0 && (
                <ul className={styles.tags} aria-label={`${title} details`}>
                  {tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      )
    case "checklist":
      return (
        <ul className={`${styles.checklist} glass`} data-reveal="fade">
          {block.items.map((item) => (
            <li key={item}>
              <span className={styles.tick}>
                <Check />
              </span>
              {item}
            </li>
          ))}
        </ul>
      )
    case "stats":
      return (
        <dl
          className={cn(styles.facts, styles.blockFlush, "glass")}
          style={
            { "--cols": columnsFor(block.items.length, 4) } as CSSProperties
          }
          data-reveal="fade"
        >
          {block.items.map(({ value, label }) => (
            <div key={`${value}-${label}`}>
              <dt>{value}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      )
    case "comparison":
      return (
        <Comparison
          styles={styles}
          labels={
            block.labels ?? { before: "Today", after: `With ${site.name}` }
          }
          items={block.items}
        />
      )
    case "text":
      return (
        <div className={styles.prose} data-reveal="fade">
          {block.items.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      )
  }
}
