import type { CaseStudyBlock } from "@/schemas/caseStudyPage.schema"

/** Visual emphasis for status, priority and severity values. */
export type CaseStudyTone =
  "critical" | "high" | "medium" | "low" | "positive" | "neutral"

/** The content block of one `type`, e.g. `BlockOf<"table">`. */
export type BlockOf<T extends CaseStudyBlock["type"]> = Extract<
  CaseStudyBlock,
  { type: T }
>
