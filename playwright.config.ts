import { cpSync, mkdirSync } from "node:fs"
import { defineConfig } from "@playwright/test"

const dev = process.env.PLAYWRIGHT_DEV === "1"
const port = Number(process.env.PLAYWRIGHT_PORT) || (dev ? 3000 : 3100)
const hostname = dev ? "localhost" : "127.0.0.1"
const baseURL = `http://${hostname}:${port}`

// The fixture API (tests/support/fixture-api.mjs). Not imported from
// tests/support: the Docker build leaves tests/ out but still type-checks this
// file. Keep the port and the key in step with tests/support/fixture-env.mjs.
const fixtureApiOrigin = `http://127.0.0.1:${Number(process.env.FIXTURE_API_PORT) || 4010}`

// The site's settings in tests. Content comes from the mocks, as in CI; the
// parts that only exist in the API (the header menus, Insights and the lead
// form) come from the fixture API. Values set here, empty ones included,
// override .env.local.
const fixtureEnv = {
  BACKEND_API_URL: `${fixtureApiOrigin}/api/v1/public`,
  SITE_API_KEY: "test-site-key",
  LIVE_CONTENT: "",
  NEXT_PUBLIC_USE_MOCK: "true",
}

// The standalone server needs public/ and the static files next to it. Copy
// them once, in the main process before the servers start: every test worker
// loads this file too, and copying while the server sends those files breaks
// downloads (aborted navigations, EPIPE on Windows).
if (!dev && process.env.TEST_WORKER_INDEX === undefined) {
  cpSync("public", ".next/standalone/public", { recursive: true })
  mkdirSync(".next/standalone/.next/static", { recursive: true })
  cpSync(".next/static", ".next/standalone/.next/static", { recursive: true })
}

export default defineConfig({
  testDir: "./tests",
  // One production server serves every browser, and each page load prefetches
  // many routes. With several browsers at once it can fall behind and time
  // out navigations, so CI runs the tests one at a time.
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  // The site runs against the fixture API (tests/support), never the real
  // backend. Build it without SITE_API_KEY first, as CI does: `npm run build`
  // in CI, or `npm run build:e2e` when .env.local has the key. Pages then
  // render on request with these settings.
  webServer: [
    {
      command: "node tests/support/fixture-api.mjs",
      url: `${fixtureApiOrigin}/health`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: dev
        ? `npm run dev -- --hostname ${hostname} --port ${port}`
        : "node .next/standalone/server.js",
      url: baseURL,
      env: { HOSTNAME: hostname, PORT: String(port), ...fixtureEnv },
      reuseExistingServer: !process.env.CI,
    },
  ],
})
