import { permanentRedirect } from "next/navigation"
import { paths } from "@/config/routes"

/**
 * The site no longer has a Work section. Its old URLs, /work and
 * /work/{slug}, still reached from old links and search results, move to the
 * case studies.
 */
export default function OldWorkRoute() {
  permanentRedirect(paths.caseStudies)
}
