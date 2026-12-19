/**
 * A local stand-in for the content API, for the test build and the
 * Playwright suite (see fixture-env.mjs for why).
 *
 *   node tests/support/fixture-api.mjs      (port FIXTURE_API_PORT, default 4010)
 *
 * It answers like the real API under /api/v1/public, from the saved
 * responses in tests/fixtures, and requires the fixture site key. Leads are
 * checked like the backend does and kept in memory, so tests can read what
 * the site sent: GET /__fixture/leads. Job applications (multipart, with a
 * CV) are kept the same way: GET /__fixture/applications.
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

/** An answer with cursor pagination: { data, meta }. `items` is the data. */
class Page {
  constructor(items, nextCursor) {
    this.items = items
    this.nextCursor = nextCursor
  }
}

/** Items per page when the site sends no `limit`, as the backend does. */
const DEFAULT_LIMIT = 12

const encodeCursor = (index) => Buffer.from(String(index)).toString("base64url")

/** A 400 like the backend's, naming the field it refused. */
class Invalid {
  constructor(path) {
    this.path = path
  }
}

/**
 * Cursor pagination as the backend does it: one page and meta.nextCursor,
 * twelve items without `limit`. The cursor here is just the next index,
 * base64url-encoded.
 */
function paginate(items, url) {
  const limit = Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT)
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
    end < items.length ? encodeCursor(end) : null,
  )
}

/**
 * The saved case studies, then seven generated ones, so /case-studies has
 * more than one page (nine a page). A generated one opens the first saved
 * page under its own slug.
 */
function caseStudyCards() {
  const saved = fixture("case-studies.all")
  const extra = Array.from({ length: 7 }, (_, index) => ({
    ...saved[saved.length - 1],
    slug: `fixture-case-study-${index + 1}`,
    client: `Fixture client ${index + 1}`,
    headline: `Fixture case study ${index + 1}`,
    featured: false,
  }))
  return [...saved, ...extra]
}

/**
 * Services whose saved page is the AI Chatbots one with a dashboard picture
 * or video in its hero, as the backend sends them: all five media keys, the
 * unset ones null. The links are HTTPS (the browser requests them, so tests
 * answer those requests); they skip the photo swap in fixture().
 */
const heroMedia = {
  "ai-automation": {
    name: "AI Automation",
    hero: {
      imageUrl: null,
      imageAlt: null,
      videoUrl: "https://res.cloudinary.com/fixture/video/upload/v1/hero.mp4",
      videoAlt: "An automation moving a request between tools",
      videoPoster:
        "https://res.cloudinary.com/fixture/image/upload/v1/hero-poster.jpg",
    },
  },
  "fixture-service-1": {
    name: "Fixture service 1",
    hero: {
      imageUrl: "https://res.cloudinary.com/fixture/image/upload/v1/hero.jpg",
      imageAlt: "A team reviewing an automation dashboard",
      videoUrl: null,
      videoAlt: null,
      videoPoster: null,
    },
  },
}

/** GET /service-pages/{slug}: the saved page, or one with hero media. */
function servicePage(slug) {
  const media = heroMedia[slug]
  if (!media) return fixture(`service-pages.${slug}`)
  const page = fixture("service-pages.ai-chatbots")
  return {
    ...page,
    slug,
    name: media.name,
    title: media.name,
    hero: { ...page.hero, ...media.hero },
  }
}

/** The category whose page has more than one page of services. */
const PAGED_CATEGORY = "ai-strategy-ops"

/** Thirteen generated services (no pages of their own) for PAGED_CATEGORY. */
const extraServices = Array.from({ length: 13 }, (_, index) => ({
  slug: `fixture-service-${index + 1}`,
  title: `Fixture service ${index + 1}`,
  shortDescription:
    "A generated service that fills the category for paging tests.",
  icon: null,
  cardPoints: ["Generated", "For paging"],
  pagePublished: false,
  isFeatured: false,
}))

/** The saved categories, PAGED_CATEGORY with its generated services. */
function serviceCategories() {
  return fixture("service-categories.all").map((category) =>
    category.slug === PAGED_CATEGORY
      ? { ...category, services: [...category.services, ...extraServices] }
      : category,
  )
}

/** The saved menu, naming PAGED_CATEGORY's generated services too. */
function serviceMenu() {
  return fixture("service-categories.menu").map((category) =>
    category.slug === PAGED_CATEGORY
      ? {
          ...category,
          services: [
            ...category.services,
            ...extraServices.map(({ slug, title }) => ({
              slug,
              name: title,
              hasPage: false,
            })),
          ],
        }
      : category,
  )
}

/** Like the backend, a paged list of categories names their first four services. */
const SERVICES_ON_A_CARD = 4

/** GET /service-categories: featured (saved as one answer) or every page. */
function serviceCategoryList(url) {
  if (url.searchParams.get("featured") === "true")
    return fixture("service-categories.featured")
  const page = paginate(serviceCategories(), url)
  if (!(page instanceof Page)) return page
  return new Page(
    page.items.map((category) => ({
      ...category,
      serviceCount: category.services.length,
      services: category.services.slice(0, SERVICES_ON_A_CARD),
    })),
    page.nextCursor,
  )
}

/**
 * The full record of one category: the listed one, with what its saved page
 * adds (its Overview), or undefined when there is no such category.
 */
function serviceCategory(slug) {
  const listed = serviceCategories().find((category) => category.slug === slug)
  return listed && { ...listed, ...fixture(`service-categories.${slug}`) }
}

/**
 * GET /service-categories/{slug}: the category with its first `limit`
 * services, `serviceCount` and the cursor for the rest.
 */
function serviceCategoryPage(slug, url) {
  const category = serviceCategory(slug)
  if (!category) return undefined
  const page = paginate(category.services, url)
  if (!(page instanceof Page)) return page
  return new Page(
    {
      ...category,
      serviceCount: category.services.length,
      services: page.items,
    },
    page.nextCursor,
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

// ───────── Careers ─────────
// The saved jobs were written on JOBS_SAVED_ON. Their dates move with today,
// so the open ones stay open (and "N days left" stays true), and the closed
// one stays closed within its 30 days, whenever the suite runs.
const JOBS_SAVED_ON = Date.UTC(2026, 11, 19)
const DAY = 86_400_000
/** A job past its closing day still shows, as "closed", this long. */
const CLOSED_SHOWN_DAYS = 30
const todayUtc = () => {
  const now = new Date()
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
}

function shiftDate(iso) {
  if (!iso) return iso
  const today = new Date()
  const offset =
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) -
    JOBS_SAVED_ON
  return new Date(Date.parse(`${iso}T00:00:00Z`) + offset)
    .toISOString()
    .slice(0, 10)
}

/**
 * Every job the site can see, full detail, with `status` and `daysLeft` as
 * the backend works them out: open until the end of the closing day (UTC),
 * then closed for 30 days, then gone.
 */
function careerJobs() {
  const today = todayUtc()
  return fixture("careers.jobs")
    .map((job) => {
      const closesAt = shiftDate(job.closesAt)
      const days = closesAt
        ? Math.round((Date.parse(`${closesAt}T00:00:00Z`) - today) / DAY)
        : null
      return {
        ...job,
        postedAt: shiftDate(job.postedAt),
        closesAt,
        status: days !== null && days < 0 ? "closed" : "open",
        daysLeft: days === null ? null : Math.max(0, days),
      }
    })
    .filter(
      (job) =>
        job.status === "open" ||
        (job.daysLeft === 0 &&
          todayUtc() - Date.parse(`${job.closesAt}T00:00:00Z`) <=
            CLOSED_SHOWN_DAYS * DAY),
    )
}

const detailOnly = [
  "about",
  "responsibilities",
  "requirements",
  "niceToHave",
  "seo",
]
const careerSummary = (job) =>
  Object.fromEntries(
    Object.entries(job).filter(([key]) => !detailOnly.includes(key)),
  )

const careerSorts = {
  newest: (a, b) => b.postedAt.localeCompare(a.postedAt),
  oldest: (a, b) => a.postedAt.localeCompare(b.postedAt),
  closing: (a, b) => (a.closesAt ?? "9999").localeCompare(b.closesAt ?? "9999"),
  title: (a, b) => a.title.localeCompare(b.title),
}

/** GET /careers/jobs: { items, nextCursor, total }, as the backend sends it. */
function careerJobList(url) {
  const params = url.searchParams
  const sort = params.get("sort") ?? "newest"
  if (!(sort in careerSorts)) return new Invalid("sort")
  const limit = Number(params.get("limit") ?? DEFAULT_LIMIT)
  if (!Number.isInteger(limit) || limit < 1 || limit > 100)
    return new Invalid("limit")
  const q = params.get("q")?.trim().toLowerCase()
  // The backend searches from 2 to 100 characters, every word in any field
  // of the card.
  if (q !== undefined && (q.length < 2 || q.length > 100))
    return new Invalid("q")
  const words = q ? q.split(/\s+/) : []
  const cardText = (job) =>
    [
      job.title,
      ...job.skills,
      departmentLabel(job.department),
      job.location,
      job.workplace,
      job.employment,
      job.level,
    ]
      .join(" ")
      .toLowerCase()
  const jobs = careerJobs()
    .filter(
      (job) =>
        (!params.get("department") ||
          job.department === params.get("department")) &&
        (!params.get("workplace") ||
          job.workplace === params.get("workplace")) &&
        (!params.get("employment") ||
          job.employment === params.get("employment")) &&
        job.slug !== params.get("exclude") &&
        words.every((word) => cardText(job).includes(word)) &&
        (job.status === "open" || params.get("closed") === "true"),
    )
    // Closed jobs always after the open ones.
    .sort(
      (a, b) =>
        Number(a.status === "closed") - Number(b.status === "closed") ||
        careerSorts[sort](a, b),
    )
  const cursor = params.get("cursor")
  const start = cursor ? Number(Buffer.from(cursor, "base64url").toString()) : 0
  if (!Number.isInteger(start) || start < 0 || start > jobs.length)
    return new Invalid("cursor")
  const end = start + limit
  return {
    items: jobs.slice(start, end).map(careerSummary),
    nextCursor: end < jobs.length ? encodeCursor(end) : null,
    total: jobs.length,
  }
}

/** GET /careers/stats: open jobs, the teams and remote roles among them, and
 * the four skills the most open jobs ask for. */
function careerStats() {
  const open = careerJobs().filter((job) => job.status === "open")
  const skills = new Map()
  for (const job of open)
    for (const skill of job.skills)
      skills.set(skill, (skills.get(skill) ?? 0) + 1)
  return {
    openJobs: open.length,
    hiringTeams: new Set(open.map((job) => job.department)).size,
    remoteJobs: open.filter((job) => job.workplace === "Remote").length,
    topSkills: [...skills]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 4)
      .map(([skill]) => skill),
  }
}

/** GET /careers/departments: each team with its open jobs. */
function careerDepartments() {
  const open = careerJobs().filter((job) => job.status === "open")
  return {
    items: fixture("careers.departments").items.map((team) => ({
      ...team,
      openJobs: open.filter((job) => job.department === team.id).length,
    })),
  }
}

const departmentLabel = (id) =>
  fixture("careers.departments").items.find((team) => team.id === id)?.label ??
  id

/** GET routes: path pattern → data, or undefined for a 404. */
const routes = [
  [/^\/careers\/jobs$/, (_, url) => careerJobList(url)],
  [
    /^\/careers\/jobs\/([a-z0-9-]+)$/,
    ([, slug]) => careerJobs().find((job) => job.slug === slug),
  ],
  [/^\/careers\/departments$/, () => careerDepartments()],
  [/^\/careers\/stats$/, () => careerStats()],
  [/^\/service-categories\/menu$/, () => serviceMenu()],
  [/^\/service-categories$/, (_, url) => serviceCategoryList(url)],
  [
    /^\/service-categories\/([a-z0-9-]+)$/,
    // The saved page (with its Overview), or the listed category.
    ([, slug], url) => serviceCategoryPage(slug, url),
  ],
  [
    /^\/service-categories\/([a-z0-9-]+)\/services$/,
    ([, slug], url) => {
      const category = serviceCategory(slug)
      return category && paginate(category.services, url)
    },
  ],
  [/^\/service-pages$/, () => fixture("service-pages.all")],
  [/^\/service-pages\/([a-z0-9-]+)$/, ([, slug]) => servicePage(slug)],
  [/^\/reviews$/, (_, url) => paginate(fixture("reviews.all"), url)],
  // The dashboard's homepage picks: here, the first six.
  [/^\/reviews\/featured$/, () => fixture("reviews.all").slice(0, 6)],
  [/^\/reviews\/summary$/, () => fixture("reviews.summary")],
  [/^\/locations$/, () => []],
  [/^\/solutions\/menu$/, () => fixture("solutions.menu")],
  [/^\/solutions$/, (_, url) => featuredOnly(fixture("solutions.all"), url)],
  [/^\/solutions\/([a-z0-9-]+)$/, ([, slug]) => fixture(`solutions.${slug}`)],
  [/^\/case-studies$/, (_, url) => paginate(caseStudyCards(), url)],
  [
    /^\/case-studies\/([a-z0-9-]+)$/,
    // The saved page, or a generated card on the first saved page.
    ([, slug]) => {
      const saved = fixture(`case-studies.${slug}`)
      if (saved) return saved
      const card = caseStudyCards().find((study) => study.slug === slug)
      const base =
        card && fixture(`case-studies.${fixture("case-studies.all")[0].slug}`)
      return base && { ...base, ...card, slug }
    },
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

/** Job applications the site sent, newest last (the CV's name and size only). */
const applications = []

/** POST /careers/applications: multipart fields and a CV file as `cv`. */
async function createApplication(request, response, buffer) {
  let form
  try {
    form = await new Request("http://fixture.local", {
      method: "POST",
      headers: { "content-type": request.headers["content-type"] ?? "" },
      body: buffer,
    }).formData()
  } catch {
    return fail(response, 400, "VALIDATION_ERROR", "Invalid multipart body")
  }
  const fields = {}
  for (const [name, value] of form)
    if (typeof value === "string") fields[name] = value
  const cv = form.get("cv")
  const valid =
    (fields.fullName ?? "").trim().length >= 2 &&
    /^[^@\s]+@[^@\s]+$/.test(fields.email ?? "") &&
    cv instanceof File &&
    cv.size > 0
  if (!valid)
    return fail(response, 400, "VALIDATION_ERROR", "Validation failed")
  if (fields.consent !== "true")
    return send(response, 400, {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        fields: { consent: "Consent is required" },
      },
    })
  if (!/\.(pdf|docx?)$/i.test(cv.name))
    return fail(
      response,
      415,
      "INVALID_FILE",
      "Upload your CV as a PDF, DOC or DOCX file.",
    )
  const job = fields.job || "open-application"
  const listed = careerJobs().find(({ slug }) => slug === job)
  if (job !== "open-application" && !listed)
    return fail(
      response,
      404,
      "JOB_CLOSED",
      "This job is no longer accepting applications.",
    )
  if (listed?.status === "closed")
    return fail(
      response,
      404,
      "JOB_CLOSED",
      `The application time for this job is over. It closed on ${new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${listed.closesAt}T00:00:00Z`))}.`,
    )
  // One application per email and job (the backend: within 30 days).
  const email = fields.email.toLowerCase()
  if (
    applications.some(
      (sent) =>
        (sent.fields.job || "open-application") === job &&
        sent.fields.email.toLowerCase() === email,
    )
  )
    return fail(
      response,
      409,
      "DUPLICATE_APPLICATION",
      "You have already applied for this job.",
    )
  const applicationId = `fixture-application-${applications.length + 1}`
  const reference = `EXP-2026-${String(applications.length + 1).padStart(5, "0")}`
  applications.push({
    applicationId,
    fields,
    cv: { name: cv.name, size: cv.size, type: cv.type },
    headers: {
      "x-forwarded-for": request.headers["x-forwarded-for"],
      "user-agent": request.headers["user-agent"],
    },
  })
  send(response, 201, { success: true, data: { id: applicationId, reference } })
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://fixture.local")
  if (url.pathname === "/health") return send(response, 200, { status: "ok" })
  if (url.pathname === "/__fixture/leads")
    return send(response, 200, { data: leads })
  if (url.pathname === "/__fixture/applications")
    return send(response, 200, { data: applications })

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
  if (request.method === "POST" && path === "/careers/applications") {
    const chunks = []
    request.on("data", (chunk) => chunks.push(chunk))
    request.on(
      "end",
      () => void createApplication(request, response, Buffer.concat(chunks)),
    )
    return
  }
  if (request.method === "GET")
    for (const [pattern, answer] of routes) {
      const match = path.match(pattern)
      if (!match) continue
      let data
      try {
        data = answer(match, url)
      } catch (error) {
        // A bug in a fixture answers 500 instead of stopping the server.
        console.error(`[fixture-api] GET ${path} failed.`, error)
        return fail(response, 500, "FIXTURE_ERROR", "Fixture failed")
      }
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
