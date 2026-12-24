import Image from "next/image"
import type { ReactNode } from "react"
import { isRemote, sizedImage } from "@/utils/image"
import legacy from "../CaseStudyPage.module.css"
import styles from "./EngineeringCaseStudy.module.css"
import type { CaseStudyPhase } from "@/schemas/caseStudyPage.schema"
import type { BlockOf, CaseStudyTone } from "./types"

const toneByValue: Record<string, CaseStudyTone> = {
  P0: "high",
  P1: "medium",
  Critical: "critical",
  High: "high",
  Medium: "medium",
  Low: "low",
  Proposed: "neutral",
  "Proposed for live product": "neutral",
  "Demonstrated with sample data": "positive",
  "Not yet measured": "low",
}

/** Maps a status, priority or severity value to its visual tone. */
export function toneFor(value: string): CaseStudyTone {
  return toneByValue[value] ?? "neutral"
}

export function Badge({
  tone,
  children,
}: {
  tone: CaseStudyTone
  children: ReactNode
}) {
  return (
    <span className={styles.badge} data-tone={tone}>
      {children}
    </span>
  )
}

export function PhaseHeader({
  phase,
  number,
}: {
  phase: CaseStudyPhase
  number: number
}) {
  const label = String(number).padStart(2, "0")
  return (
    <header className={styles.phase}>
      {/* The whole picture in its own shape, nothing cropped. Its size is
          unknown, so 16:9 holds its place until it loads; without one
          (null in the API) there is no frame at all. */}
      {phase.image && (
        <div className={styles.phasePicture}>
          <Image
            src={sizedImage(phase.image.src, 1800)}
            alt={phase.image.alt}
            width={1600}
            height={900}
            sizes="(min-width: 1100px) 900px, 92vw"
            unoptimized={isRemote(phase.image.src)}
          />
        </div>
      )}
      <span className={styles.phaseNumber} aria-hidden="true">
        {label}
      </span>
      <div>
        <p>
          Phase {label}
          <span aria-hidden="true"> · </span>
          <span className={styles.phaseCount}>
            {phase.sections.length}{" "}
            {phase.sections.length === 1 ? "section" : "sections"}
          </span>
        </p>
        <h2>{phase.title}</h2>
        {phase.summary && (
          <p className={styles.phaseSummary}>{phase.summary}</p>
        )}
      </div>
    </header>
  )
}

export function EngineeringSection({
  id,
  title,
  intro,
  kicker,
  children,
}: {
  id: string
  title: string
  intro?: string
  kicker?: string
  children?: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`heading-${id}`}
      className={styles.section}
    >
      {kicker && (
        <p className={styles.kicker} aria-hidden="true">
          {kicker}
        </p>
      )}
      <h3 id={`heading-${id}`} tabIndex={-1}>
        {title}
      </h3>
      {intro && <p className={legacy.sectionIntro}>{intro}</p>}
      {children}
    </section>
  )
}

export function FactList({
  items,
  layout = "list",
}: Pick<BlockOf<"facts">, "items"> & { layout?: "list" | "cards" }) {
  return (
    <dl
      className={
        layout === "cards" ? `${styles.factCards} m-slide` : styles.facts
      }
    >
      {items.map(({ label, detail }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  )
}

export function EvidenceTable({
  caption,
  columns,
  rows,
  matrix = false,
  badges = [],
  cellTone,
}: {
  caption: string
  columns: readonly string[]
  rows: readonly (readonly string[])[]
  matrix?: boolean
  /** Column names whose values render as tone badges. */
  badges?: readonly string[]
  /** Matrix only: tone for a populated cell by row and column index. */
  cellTone?: (row: number, column: number) => CaseStudyTone
}) {
  return (
    <div
      className={styles.tableRegion}
      tabIndex={0}
      role="region"
      aria-label={caption}
    >
      <table
        role="table"
        className={matrix ? styles.matrix : styles.adaptiveTable}
      >
        <caption>{caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => (
              <th key={column} scope="col" role="columnheader">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(([label, ...cells], rowIndex) => (
            <tr key={label} role="row">
              <th scope="row" role="rowheader">
                {label}
              </th>
              {cells.map((cell, index) => {
                const column = columns[index + 1] ?? ""
                const populated = matrix && cell !== "—"
                const tone =
                  !matrix && badges.includes(column) ? toneFor(cell) : undefined
                return (
                  <td
                    key={column}
                    role="cell"
                    data-populated={populated || undefined}
                    data-tone={
                      (populated && cellTone?.(rowIndex, index)) || undefined
                    }
                  >
                    {!matrix && (
                      <span className={styles.cellLabel} aria-hidden="true">
                        {column}
                      </span>
                    )}
                    {tone ? <Badge tone={tone}>{cell}</Badge> : cell}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Workflow({
  label,
  steps,
  tone,
}: {
  label: string
  steps: readonly string[]
  tone?: "before" | "after"
}) {
  return (
    <figure className={styles.flow} data-tone={tone}>
      <figcaption>
        {label}
        {tone && (
          <>
            {" "}
            <span className={styles.flowTag}>
              {tone === "before" ? "Today" : "Pilot"}
            </span>
          </>
        )}
      </figcaption>
      <ol>
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </figure>
  )
}

export function Milestones({ items }: Pick<BlockOf<"timeline">, "items">) {
  return (
    <ol className={styles.timeline}>
      {items.map(({ when, title, detail }) => (
        <li key={`${when ?? ""}${title}`}>
          <strong>
            {when && <span className={styles.when}>{when}</span>} {title}
          </strong>
          <p>{detail}</p>
        </li>
      ))}
    </ol>
  )
}
