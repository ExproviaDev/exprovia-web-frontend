import type { NextConfig } from "next"

const config: NextConfig = {
  poweredByHeader: false,
  // Emits .next/standalone with a minimal server.js for the Docker image.
  output: "standalone",
}
export default config
