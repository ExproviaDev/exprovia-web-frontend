import { defineConfig } from "@playwright/test"

const dev = process.env.PLAYWRIGHT_DEV === "1"
const port = Number(process.env.PLAYWRIGHT_PORT) || (dev ? 3000 : 3100)
const hostname = dev ? "localhost" : "127.0.0.1"
const baseURL = `http://${hostname}:${port}`

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    reducedMotion: "reduce",
  },
  webServer: {
    command: `npm run ${dev ? "dev" : "start"} -- --hostname ${hostname} --port ${port}`,
    url: baseURL,
    reuseExistingServer: true,
  },
})
