/**
 * `npm run build:e2e`: `next build` as CI runs it, without the site key or
 * live content, even when .env.local has them. Without a key the pages render
 * on request (see src/app/layout.tsx), so the tests can serve them with the
 * fixture API (playwright.config.ts).
 *
 * Next.js keeps a variable that is already set, even to "", over .env.local.
 */
import { spawn } from "node:child_process"
import { createRequire } from "node:module"

const next = createRequire(import.meta.url).resolve("next/dist/bin/next")
const child = spawn(process.execPath, [next, "build"], {
  stdio: "inherit",
  env: {
    ...process.env,
    SITE_API_KEY: "",
    BACKEND_API_URL: "",
    LIVE_CONTENT: "",
    NEXT_PUBLIC_USE_MOCK: "",
  },
})
child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)))
