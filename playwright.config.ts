import { cpSync, mkdirSync } from "node:fs"
import { defineConfig } from "@playwright/test"

const dev = process.env.PLAYWRIGHT_DEV === "1"
const port = Number(process.env.PLAYWRIGHT_PORT) || (dev ? 3000 : 3100)
const hostname = dev ? "localhost" : "127.0.0.1"
const baseURL = `http://${hostname}:${port}`

if (!dev) {
  cpSync("public", ".next/standalone/public", { recursive: true })
  mkdirSync(".next/standalone/.next/static", { recursive: true })
  cpSync(".next/static", ".next/standalone/.next/static", { recursive: true })
}

export default defineConfig({
  testDir: "./tests",
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  webServer: {
    command: dev
      ? `npm run dev -- --hostname ${hostname} --port ${port}`
      : "node .next/standalone/server.js",
    url: baseURL,
    env: { HOSTNAME: hostname, PORT: String(port) },
    reuseExistingServer: !process.env.CI,
  },
})
