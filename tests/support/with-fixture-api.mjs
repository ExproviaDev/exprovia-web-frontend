/**
 * Runs a command (usually `next build`) against the fixture API:
 *
 *   node tests/support/with-fixture-api.mjs next build
 *
 * Starts the fixture API unless one is already running, runs the command
 * with the fixture environment (see fixture-env.mjs), then stops the API.
 * `npm run build:e2e` uses it, so the pages are prerendered with the same
 * menus and articles the tests expect.
 */
import { spawn } from "node:child_process"
import { join } from "node:path"
import { fixtureApiOrigin, fixtureEnv } from "./fixture-env.mjs"

const [command, ...args] = process.argv.slice(2)
if (!command) {
  console.error(
    "Usage: node tests/support/with-fixture-api.mjs <command> [args]",
  )
  process.exit(2)
}

const healthy = () =>
  fetch(`${fixtureApiOrigin}/health`).then(
    (response) => response.ok,
    () => false,
  )

let api
if (!(await healthy())) {
  api = spawn(
    process.execPath,
    [join(import.meta.dirname, "fixture-api.mjs")],
    {
      stdio: "inherit",
    },
  )
  const deadline = Date.now() + 10_000
  while (!(await healthy())) {
    if (Date.now() > deadline) {
      console.error("The fixture API did not start.")
      api.kill()
      process.exit(1)
    }
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
}

const options = { stdio: "inherit", env: { ...process.env, ...fixtureEnv } }
// npm adds node_modules/.bin to PATH; Windows needs a shell for .cmd files.
const child =
  process.platform === "win32"
    ? spawn([command, ...args].join(" "), { ...options, shell: true })
    : spawn(command, args, options)
child.on("exit", (code, signal) => {
  api?.kill()
  process.exit(code ?? (signal ? 1 : 0))
})
