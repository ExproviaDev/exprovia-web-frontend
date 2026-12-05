import type { CSSProperties } from "react"
import { BackgroundVideo } from "@/components/ui/BackgroundVideo"
import legacy from "../CaseStudyPage.module.css"
import { EvidenceTable, FactList, Workflow } from "./EngineeringParts"
import styles from "./EngineeringCaseStudy.module.css"
import type { BlockOf, CaseStudyTone } from "./types"

const likelihoods = ["High", "Medium", "Low"] as const
const impactScale = ["Low", "Medium", "High", "Critical"] as const

/** Heat for a matrix cell: exposure grows with likelihood and impact. */
function exposure(row: number, column: number, columns: number) {
  const score =
    (likelihoods.length - 1 - row) / (likelihoods.length - 1) +
    column / Math.max(1, columns - 1)
  const tone: CaseStudyTone =
    score < 0.5
      ? "low"
      : score < 1
        ? "medium"
        : score < 1.5
          ? "high"
          : "critical"
  return tone
}

export function RiskRegister({
  risks,
  matrixCaption,
  registerCaption,
}: BlockOf<"riskMatrix">) {
  // Impact columns span the lowest to the highest impact in the register.
  const used = risks.map(({ impact }) => impactScale.indexOf(impact))
  const impacts = impactScale.slice(Math.min(...used), Math.max(...used) + 1)
  return (
    <>
      <EvidenceTable
        caption={matrixCaption}
        matrix
        columns={["Likelihood", ...impacts]}
        cellTone={(row, column) => exposure(row, column, impacts.length)}
        rows={likelihoods.map((likelihood) => [
          likelihood,
          ...impacts.map(
            (impact) =>
              risks
                .filter(
                  (risk) =>
                    risk.likelihood === likelihood && risk.impact === impact,
                )
                .map(({ name }) => name)
                .join(", ") || "—",
          ),
        ])}
      />
      <EvidenceTable
        caption={registerCaption}
        columns={["Risk", "Severity", "Mitigation", "Recovery"]}
        badges={["Severity"]}
        rows={risks.map(({ name, severity, mitigation, recovery }) => [
          name,
          severity,
          mitigation,
          recovery,
        ])}
      />
    </>
  )
}

export function Decisions({ items }: BlockOf<"decisions">) {
  return items.map(
    ({ title, problem, options, approach, rationale, tradeoffs }, index) => (
      <details
        key={title}
        className={styles.disclosure}
        open={index === 0 || undefined}
      >
        <summary>{title}</summary>
        <FactList
          items={[
            { label: "Problem", detail: problem },
            { label: "Available options", detail: options },
            { label: "Selected approach", detail: approach },
            { label: "Rationale", detail: rationale },
            { label: "Trade-offs", detail: tradeoffs },
          ]}
        />
      </details>
    ),
  )
}

export function ArchitectureDiagram({
  caption,
  flow,
}: BlockOf<"architecture">) {
  let layer = 0
  return (
    <figure className={styles.system}>
      <figcaption>{caption}</figcaption>
      <ol className={styles.layers}>
        {flow.map((item, index) =>
          item.kind === "node" ? (
            <li key={index} className={styles.layer}>
              <span className={styles.layerNumber} aria-hidden="true">
                {String(++layer).padStart(2, "0")}
              </span>
              <div>
                <strong>{item.title}</strong>
                {item.detail && <p>{item.detail}</p>}
                {item.tags.length > 0 && (
                  <ul className={styles.tags} aria-label="Technologies">
                    {item.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ) : (
            <li key={index} className={styles.branchRow}>
              <ul
                className={styles.branches}
                style={{ "--branches": item.items.length } as CSSProperties}
              >
                {item.items.map(({ title, detail, steps }, branch) => (
                  <li key={title} data-branch={branch}>
                    <strong>{title}</strong>
                    {steps.length > 0 && (
                      <ol className={styles.branchSteps}>
                        {steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    )}
                    {detail && <p>{detail}</p>}
                  </li>
                ))}
              </ul>
            </li>
          ),
        )}
      </ol>
    </figure>
  )
}

export function Disclosure({
  summary,
  workflows,
  text,
}: BlockOf<"disclosure">) {
  return (
    <details className={styles.disclosure}>
      <summary>{summary}</summary>
      {workflows.map(({ label, steps }) => (
        <Workflow key={label} label={label} steps={steps} />
      ))}
      {text && <p>{text}</p>}
    </details>
  )
}

export function ChatWireframe({
  caption,
  assistantName,
  assistantStatus,
  greeting,
  shortcuts,
  placeholder,
  notes,
}: BlockOf<"chatWireframe">) {
  return (
    <figure
      className={styles.wireframe}
      data-notes={notes.length > 0 || undefined}
    >
      <figcaption>{caption}</figcaption>
      <div className={styles.chatFrame}>
        <div className={styles.chatHeader}>
          <span className={styles.chatAvatar} aria-hidden="true">
            {assistantName.charAt(0)}
          </span>
          <span>
            <strong>{assistantName}</strong>
            {assistantStatus && <small>{assistantStatus}</small>}
          </span>
        </div>
        <div className={styles.chatBody}>
          <p className={styles.chatBubble}>{greeting}</p>
          {shortcuts.length > 0 && (
            <ul className={styles.chatChips} aria-label="Shortcut actions">
              {shortcuts.map((shortcut) => (
                <li key={shortcut}>{shortcut}</li>
              ))}
            </ul>
          )}
        </div>
        <div className={styles.chatInput}>
          <span>{placeholder}</span>
          <span className={styles.chatSend} aria-hidden="true">
            ↑
          </span>
        </div>
      </div>
      {notes.length > 0 && (
        <ul className={styles.wireNotes}>
          {notes.map(({ title, detail }) => (
            <li key={title}>
              <strong>{title}</strong> {detail}
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}

export function AdminPreview({ caption, panels }: BlockOf<"adminPreview">) {
  return (
    <figure className={styles.admin}>
      <figcaption>{caption}</figcaption>
      <div>
        {panels.map(({ title, items }) => (
          <section key={title} aria-label={title}>
            <strong>{title}</strong>
            <dl>
              {items.map(({ label, status }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{status}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </figure>
  )
}

export function Distribution({ caption, segments }: BlockOf<"distribution">) {
  return (
    <figure className={styles.impact}>
      <figcaption>{caption}</figcaption>
      <div
        className={styles.impactBar}
        style={{
          gridTemplateColumns: segments
            .map(({ value }) => `${value}fr`)
            .join(" "),
        }}
        aria-hidden="true"
      >
        {segments.map(({ label }) => (
          <span key={label} />
        ))}
      </div>
      <ul>
        {segments.map(({ value, label }) => (
          <li key={label}>
            <strong>{value.toLocaleString("en-US")}</strong> {label}
          </li>
        ))}
      </ul>
    </figure>
  )
}

export function VideoBlock({
  src,
  poster,
  label,
  caption,
  description,
}: BlockOf<"video">) {
  return (
    <figure className={legacy.walkthrough}>
      <div className={styles.videoFrame}>
        <BackgroundVideo media={{ source: src, poster, label }} />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
      {description && (
        <details className={styles.disclosure}>
          <summary>Video description</summary>
          <p>{description}</p>
        </details>
      )}
    </figure>
  )
}
