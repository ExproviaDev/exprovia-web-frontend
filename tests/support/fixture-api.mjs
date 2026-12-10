/**
 * A local stand-in for the content API, for the test build and the
 * Playwright suite (see fixture-env.mjs for why).
 *
 *   node tests/support/fixture-api.mjs      (port FIXTURE_API_PORT, default 4010)
 *
 * It answers like the real API under /api/v1/public, from the saved
 * responses in tests/fixtures, and requires the fixture site key. Leads are
 * checked like the backend does and kept in memory, so tests can read what
 * the site sent: GET /__fixture/leads.
 */
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { join } from "node:path"
import { fixtureApiPort, fixtureSiteKey } from "./fixture-env.mjs"

const fixtures = join(import.meta.dirname, "..", "fixtures")
const prefix = "/api/v1/public"

// The saved responses keep photos on a CDN; serve a local one instead, so
// the suite does not depend on the network.
const remotePhoto = /https:\/\/res\.cloudinary\.com\/[^"]+/g
const localPhoto = "/images/home/photo-1551434678-e076c223a692.jpg"

/** The `data` of a saved response, or undefined when there is no such file. */
function fixture(name) {
  const file = join(fixtures, `${name}.json`)
  if (!existsSync(file)) return undefined
  const json = JSON.parse(
    readFileSync(file, "utf8").replace(remotePhoto, localPhoto),
  )
  return json && typeof json === "object" && "data" in json ? json.data : json
}

const featuredOnly = (items, url) =>
  Array.isArray(items) && url.searchParams.get("featured") === "true"
    ? items.filter((item) => item.featured)
    : items

/** GET routes: path pattern → data, or undefined for a 404. */
const routes = [
  [/^\/service-categories\/menu$/, () => fixture("service-categories.menu")],
  [
    /^\/service-categories$/,
    (_, url) =>
      fixture(
        url.searchParams.get("featured") === "true"
          ? "service-categories.featured"
          : "service-categories.all",
      ),
  ],
  [/^\/solutions\/menu$/, () => fixture("solutions.menu")],
  [/^\/solutions$/, (_, url) => featuredOnly(fixture("solutions.all"), url)],
  [/^\/solutions\/([a-z0-9-]+)$/, ([, slug]) => fixture(`solutions.${slug}`)],
  [/^\/case-studies$/, () => fixture("case-studies.all")],
  [
    /^\/case-studies\/([a-z0-9-]+)$/,
    ([, slug]) => fixture(`case-studies.${slug}`),
  ],
  [/^\/insights$/, (_, url) => featuredOnly(fixture("insights.all"), url)],
  [
    /^\/insights\/([a-z0-9-]+)$/,
    // The saved article, or the listed card for one without a saved page.
    ([, slug]) =>
      fixture(`insights.${slug}`) ??
      fixture("insights.all").find((article) => article.slug === slug),
  ],
  [/^\/insight-categories$/, () => fixture("insight-categories")],
  [/^\/leads\/form-options$/, () => fixture("leads.form-options")],
]

/** Leads the site sent, newest last. */
const leads = []

function send(response, status, body, headers = {}) {
  response.writeHead(status, {
    "content-type": "application/json",
    ...headers,
  })
  response.end(JSON.stringify(body))
}

const fail = (response, status, code, message) =>
  send(response, status, { success: false, error: { code, message } })

/** POST /leads, with the backend's main checks. */
function createLead(request, response, text) {
  let body
  try {
    body = JSON.parse(text)
  } catch {
    return fail(response, 400, "VALIDATION_ERROR", "Invalid JSON body")
  }
  const valid =
    typeof body.fullName === "string" &&
    body.fullName.trim().length >= 2 &&
    typeof body.email === "string" &&
    /^[^@\s]+@[^@\s]+$/.test(body.email) &&
    typeof body.message === "string" &&
    body.message.trim().length >= 5 &&
    URL.canParse(body.sourcePageUrl ?? "")
  if (!valid)
    return fail(response, 400, "VALIDATION_ERROR", "Validation failed")
  if (body.website)
    return send(response, 201, {
      success: true,
      message: "Lead submitted successfully",
      leadId: "honeypot",
    })
  const options = fixture("leads.form-options")
  if (
    body.serviceInterest &&
    !options.serviceOptions.some(({ value }) => value === body.serviceInterest)
  )
    return fail(
      response,
      400,
      "BAD_REQUEST",
      "Select a service from the available options",
    )
  if (body.budget && !options.budgetOptions.includes(body.budget))
    return fail(
      response,
      400,
      "BAD_REQUEST",
      "Select a budget from the available options",
    )
  const leadId = `fixture-lead-${leads.length + 1}`
  leads.push({
    leadId,
    body,
    headers: {
      "x-forwarded-for": request.headers["x-forwarded-for"],
      "user-agent": request.headers["user-agent"],
    },
  })
  send(response, 201, {
    success: true,
    message: "Lead submitted successfully",
    leadId,
  })
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://fixture.local")
  if (url.pathname === "/health") return send(response, 200, { status: "ok" })
  if (url.pathname === "/__fixture/leads")
    return send(response, 200, { data: leads })

  if (!url.pathname.startsWith(prefix))
    return fail(response, 404, "NOT_FOUND", "Route not found")
  if (request.headers["x-site-key"] !== fixtureSiteKey)
    return fail(
      response,
      403,
      "INVALID_SITE_KEY",
      "Invalid or inactive site key",
    )
  const path = url.pathname.slice(prefix.length)

  if (request.method === "POST" && path === "/leads") {
    let text = ""
    request.setEncoding("utf8")
    request.on("data", (chunk) => (text += chunk))
    request.on("end", () => createLead(request, response, text))
    return
  }
  if (request.method === "GET")
    for (const [pattern, answer] of routes) {
      const match = path.match(pattern)
      if (!match) continue
      const data = answer(match, url)
      return data === undefined
        ? fail(response, 404, "NOT_FOUND", "Not found")
        : send(response, 200, { success: true, data })
    }
  console.warn(`[fixture-api] no fixture for ${request.method} ${path}`)
  fail(response, 404, "NOT_FOUND", "Route not found")
})

server.listen(fixtureApiPort, "127.0.0.1", () =>
  console.log(`[fixture-api] listening on http://127.0.0.1:${fixtureApiPort}`),
)
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.close(() => process.exit(0)))
