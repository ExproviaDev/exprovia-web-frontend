/**
 * Case study pages served while NEXT_PUBLIC_USE_MOCK is not "false". Each file
 * is an example of the JSON the content API returns for
 * GET /case-studies/{slug}; see docs/case-study/README.md.
 */
import velora from "./caseStudies/velora.json"

export const caseStudies: readonly unknown[] = [velora]
