/**
 * Case study pages served while NEXT_PUBLIC_USE_MOCK is not "false". Each file
 * is an example of the JSON the content API returns for
 * GET /case-studies/{slug}; see docs/case-study/README.md.
 *
 * Velora is the full example. The others are short demo records that fill
 * the listing grid until real studies arrive from the API. Like Velora they
 * are marked `demo`, so they are labelled, noindex and kept out of the
 * sitemap.
 */
import bluepeak from "./caseStudies/bluepeak-finance.json"
import harbor from "./caseStudies/harbor-homes.json"
import kestrel from "./caseStudies/kestrel-academy.json"
import lumora from "./caseStudies/lumora-clinics.json"
import orbitly from "./caseStudies/orbitly-saas.json"
import velora from "./caseStudies/velora.json"

export const caseStudies: readonly unknown[] = [
  velora,
  lumora,
  bluepeak,
  harbor,
  kestrel,
  orbitly,
]
