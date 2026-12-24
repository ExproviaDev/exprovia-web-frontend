import Link from "next/link"
import { anchors, paths } from "@/config/routes"
import { ChatLink } from "@/components/widgets/ChatLink"
import type { CaseStudy, CaseStudyBlock } from "@/schemas/caseStudyPage.schema"
import legacy from "../CaseStudyPage.module.css"
import { ChatDemo } from "./ChatDemo"
import {
  AdminPreview,
  ArchitectureDiagram,
  ChatWireframe,
  Decisions,
  Disclosure,
  Distribution,
  RiskRegister,
  VideoBlock,
} from "./CaseStudyVisuals"
import {
  EvidenceTable,
  FactList,
  Milestones,
  Workflow,
} from "./EngineeringParts"
import styles from "./EngineeringCaseStudy.module.css"

function Metrics({ metrics }: Pick<CaseStudy, "metrics">) {
  return (
    <dl className={legacy.metrics}>
      {metrics.map(({ value, label, detail }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
          {detail && <dd className={legacy.metricDetail}>{detail}</dd>}
        </div>
      ))}
    </dl>
  )
}

function ContactActions() {
  return (
    <div className={legacy.actions}>
      <Link className="btn mint" href={anchors.contact}>
        Discuss Your Project
      </Link>
      <Link className="btn inv" href={anchors.contact}>
        Book a Consultation
      </Link>
      <ChatLink className="btn inv">Talk to Our AI</ChatLink>
      <Link className="btn inv" href={paths.caseStudies}>
        Explore More Case Studies
      </Link>
    </div>
  )
}

/** Draws one content block from the case study contract by its `type`. */
export function CaseStudyBlockView({
  block,
  study,
}: {
  block: CaseStudyBlock
  study: CaseStudy
}) {
  switch (block.type) {
    case "facts":
      return <FactList items={block.items} layout={block.layout} />
    case "table":
      return (
        <EvidenceTable
          caption={block.caption}
          columns={block.columns}
          rows={block.rows}
          badges={block.badgeColumns}
        />
      )
    case "workflow":
      return <Workflow label={block.label} steps={block.steps} />
    case "comparison":
      return (
        <div className={styles.split}>
          <Workflow tone="before" {...block.before} />
          <Workflow tone="after" {...block.after} />
        </div>
      )
    case "timeline":
      return <Milestones items={block.items} />
    case "paragraph":
      return <p className={styles.paragraph}>{block.text}</p>
    case "riskMatrix":
      return <RiskRegister {...block} />
    case "decisions":
      return <Decisions {...block} />
    case "architecture":
      return <ArchitectureDiagram {...block} />
    case "disclosure":
      return <Disclosure {...block} />
    case "chatWireframe":
      return <ChatWireframe {...block} />
    case "chatDemo":
      return <ChatDemo {...block} />
    case "adminPreview":
      return <AdminPreview {...block} />
    case "video":
      return <VideoBlock {...block} />
    case "metrics":
      return study.metrics.length > 0 && <Metrics metrics={study.metrics} />
    case "distribution":
      return <Distribution {...block} />
    case "cta":
      return <ContactActions />
  }
}
