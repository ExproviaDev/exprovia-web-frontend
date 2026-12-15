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

/** A list answer with cursor pagination: { data, meta }. */
class Page {
  constructor(items, nextCursor) {
    this.items = items
    this.nextCursor = nextCursor
  }
}

/** A 400 like the backend's, naming the field it refused. */
class Invalid {
  constructor(path) {
    this.path = path
  }
}

/**
 * Cursor pagination as the backend does it: without `limit` every item (the
 * old answer, no meta); with it, one page and meta.nextCursor. The cursor
 * here is just the next index, base64url-encoded.
 */
function paginate(items, url) {
  if (!url.searchParams.has("limit")) return items
  const limit = Number(url.searchParams.get("limit"))
  if (!Number.isInteger(limit) || limit < 1 || limit > 100)
    return new Invalid("limit")
  const cursor = url.searchParams.get("cursor")
  let start = 0
  if (cursor !== null) {
    start = Number(Buffer.from(cursor, "base64url").toString())
    if (!Number.isInteger(start) || start < 0 || start > items.length)
      return new Invalid("cursor")
  }
  const end = start + limit
  return new Page(
    items.slice(start, end),
    end < items.length ? Buffer.from(String(end)).toString("base64url") : null,
  )
}

/**
 * The saved articles, then twelve older generated ones, so /insights has
 * more than one page. Newest first, like the backend.
 */
function insightCards() {
  const saved = fixture("insights.all")
  const topics = ["ai-agents", "automation-integrations", "web-development"]
  const extra = Array.from({ length: 12 }, (_, index) => ({
    ...saved[1],
    slug: `fixture-article-${index + 1}`,
    title: `Fixture article ${index + 1}`,
    excerpt: "A generated article that fills the list for paging tests.",
    category: topics[index % topics.length],
    publishedAt: `2026-11-${String(28 - index).padStart(2, "0")}`,
    featured: false,
  }))
  return [...saved, ...extra]
}

/** GET /insights with the backend's filters and paging. */
function insightsList(url) {
  let items = insightCards()
  const category = url.searchParams.get("category")
  if (category !== null) {
    if (!/^[a-z][a-z0-9-]*$/.test(category)) return new Invalid("category")
    items = items.filter((item) => item.category === category)
  }
  const featured = url.searchParams.get("featured")
  if (featured !== null) {
    if (featured !== "true" && featured !== "false")
      return new Invalid("featured")
    items = items.filter((item) => item.featured === (featured === "true"))
  }
  return paginate(items, url)
}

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
  [
    /^\/service-categories\/([a-z0-9-]+)$/,
    // The saved page (with its Overview), or the listed category.
    ([, slug]) =>
      fixture(`service-categories.${slug}`) ??
      fixture("service-categories.all").find(
        (category) => category.slug === slug,
      ),
  ],
  [/^\/service-pages$/, () => fixture("service-pages.all")],
  [
    /^\/service-pages\/([a-z0-9-]+)$/,
    ([, slug]) => fixture(`service-pages.${slug}`),
  ],
  [/^\/reviews$/, (_, url) => paginate(fixture("reviews.all"), url)],
  // The dashboard's homepage picks: here, the first six.
  [/^\/reviews\/featured$/, () => fixture("reviews.all").slice(0, 6)],
  [/^\/reviews\/summary$/, () => fixture("reviews.summary")],
  [/^\/work$/, (_, url) => featuredOnly(fixture("work.all"), url)],
  [/^\/locations$/, () => []],
  [/^\/solutions\/menu$/, () => fixture("solutions.menu")],
  [/^\/solutions$/, (_, url) => featuredOnly(fixture("solutions.all"), url)],
  [/^\/solutions\/([a-z0-9-]+)$/, ([, slug]) => fixture(`solutions.${slug}`)],
  [/^\/case-studies$/, () => fixture("case-studies.all")],
  [
    /^\/case-studies\/([a-z0-9-]+)$/,
    ([, slug]) => fixture(`case-studies.${slug}`),
  ],
  [/^\/insights$/, (_, url) => insightsList(url)],
  // The dashboard's homepage picks: here, the two saved articles.
  [/^\/home-insights$/, () => fixture("insights.all").slice(0, 2)],
  [
    /^\/insights\/([a-z0-9-]+)$/,
    // The saved article, or the listed card for one without a saved page.
    ([, slug]) =>
      fixture(`insights.${slug}`) ??
      insightCards().find((article) => article.slug === slug),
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
      if (data instanceof Invalid)
        return send(response, 400, {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: `Invalid ${data.path}`,
            details: [{ path: data.path }],
          },
        })
      if (data instanceof Page)
        return send(response, 200, {
          success: true,
          data: data.items,
          meta: {
            nextCursor: data.nextCursor,
            hasMore: data.nextCursor !== null,
          },
        })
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
