import type { NextConfig } from "next"

const config: NextConfig = {
  poweredByHeader: false,
  redirects() {
    return [
      // The Velora case study moved to /case-studies/[slug].
      {
        source: "/case-studies",
        destination: "/case-studies/velora",
        permanent: true,
      },
    ]
  },
}
export default config
