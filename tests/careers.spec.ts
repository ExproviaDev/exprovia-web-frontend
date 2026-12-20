import { expect, test } from "@playwright/test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { jobSchema } from "../src/schemas/career.schema"
import { jobPostingJsonLd } from "../src/utils/jobPosting"
import { fixtureApiOrigin } from "./support/fixture-env.mjs"

type Received = {
  fields: Record<string, string>
  cv: { name: string; size: number; type: string }
}

/** Applications the fixture API received (never the real backend). */
async function received(): Promise<Received[]> {
  const response = await fetch(`${fixtureApiOrigin}/__fixture/applications`)
  return ((await response.json()) as { data: Received[] }).data
}

test("header Careers link opens the careers page", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/")
  const nav = page.getByRole("navigation", { name: "Main", exact: true })
  await nav.getByRole("link", { name: "Careers", exact: true }).click()
  await expect(page).toHaveURL(/\/careers$/)
  await expect(page).toHaveTitle(/^Careers: AI Engineering and Design Jobs/)
  await expect(
    page.getByRole("heading", { level: 1, name: /Build the future of AI/ }),
  ).toBeVisible()
  await expect(
    nav.getByRole("link", { name: "Careers", exact: true }),
  ).toHaveAttribute("aria-current", "page")
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("[aria-current]"),
  ).toHaveText("Careers")
  expect(errors).toEqual([])
})

test("job board searches and filters the open positions", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/careers")
  const board = page.locator("#open-positions")
  const rows = board.locator("article")
  const openRows = board.locator('li[data-status="open"] article')
  const total = await rows.count()
  const open = await openRows.count()
  // The API's answer to a search with this in its query, shown on the board.
  const answered = (part: string) => {
    const response = page.waitForResponse(
      (answer) =>
        answer.url().includes("/api/careers/jobs?") &&
        answer.url().includes(part),
    )
    return async () => {
      await response
      await expect(board.locator("ul[aria-busy]").first()).toHaveAttribute(
        "aria-busy",
        "false",
      )
    }
  }
  expect(open).toBeGreaterThan(3)
  // A job closed in the last 30 days is listed after the open ones.
  await expect(board.locator('li[data-status="closed"]')).toHaveCount(1)
  expect(total).toBe(open + 1)
  await expect(board.locator("li[data-status]").last()).toHaveAttribute(
    "data-status",
    "closed",
  )
  // Only open positions count, here and in the hero.
  await expect(board.getByRole("status").first()).toHaveText(
    `${open} open positions`,
  )
  await expect(
    board.getByRole("button", { name: `All teams ${open}` }),
  ).toBeVisible()
  await expect(page.getByLabel("Careers at a glance")).toContainText(
    `${open}open positions`,
  )

  // A closed job says so, with no Apply.
  const closedRow = rows.last()
  await expect(closedRow).toContainText("Closed")
  await expect(closedRow).not.toContainText(/days? left/)
  await expect(closedRow.getByRole("link")).toHaveCount(1)

  // Every open row opens its job page from its title and from Apply, and
  // says how long it stays open.
  for (const row of await openRows.all()) {
    const href = await row
      .getByRole("heading")
      .getByRole("link")
      .getAttribute("href")
    expect(href).toMatch(/^\/careers\/[a-z0-9-]+$/)
    await expect(
      row.getByRole("link", { name: /^Apply for / }),
    ).toHaveAttribute("href", href!)
    await expect(row.getByRole("link")).toHaveCount(2)
    await expect(row).toContainText(/\d+ days? left|Last day to apply/)
  }

  // A team chip narrows the list; pressing it again clears it.
  const design = board.getByRole("button", { name: /^Design \d+$/ })
  await design.click()
  await expect(design).toHaveAttribute("aria-pressed", "true")
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText("Product Designer")
  await design.click()
  await expect(rows).toHaveCount(total)

  // The search matches skills too; no match offers a way back.
  // The search runs on the API, not in the browser.
  const asked = page.waitForRequest(
    (request) =>
      request.url().includes("/api/careers/jobs?") &&
      request.url().includes("q=react+native"),
  )
  await board.getByRole("searchbox").fill("react native")
  await asked
  await expect(rows).toHaveCount(1)
  await board.getByRole("searchbox").fill("cobol")
  await expect(rows).toHaveCount(0)
  await expect(board).toContainText("No positions match your search.")
  await board.getByRole("button", { name: "Show all positions" }).click()
  await expect(rows).toHaveCount(total)

  // The hero search filters the board and keeps the query in the URL.
  const hero = page.getByRole("search", { name: "Search jobs" })
  await hero.getByRole("searchbox").fill("python")
  const python = answered("q=python")
  await hero.getByRole("button", { name: /Search jobs/ }).click()
  await expect(page).toHaveURL(/\?q=python#open-positions$/)
  await python()
  await expect(board.getByRole("searchbox")).toHaveValue("python")
  expect(await rows.count()).toBeLessThan(total)
  for (const row of await rows.all()) await expect(row).toContainText(/python/i)

  // A popular search runs the same way.
  await page.getByRole("button", { name: "TypeScript", exact: true }).click()
  await expect(page).toHaveURL(/\?q=TypeScript#open-positions$/)
  await expect(board.getByRole("searchbox")).toHaveValue("TypeScript")
  await board.getByRole("button", { name: "Clear search" }).click()
  await expect(rows).toHaveCount(total)

  // The hero's pickers choose a team (and a workplace) for the search.
  await hero.getByRole("searchbox").fill("")
  const teamPicker = hero.getByRole("combobox", { name: /^Team:/ })
  await expect(teamPicker).toHaveAccessibleName("Team: All teams")
  await teamPicker.click()
  await expect(page.getByRole("listbox", { name: "Team" })).toBeVisible()
  await page.getByRole("option", { name: "Design" }).click()
  await expect(page.getByRole("listbox", { name: "Team" })).toBeHidden()
  await expect(teamPicker).toHaveAccessibleName("Team: Design")
  await hero.getByRole("button", { name: /Search jobs/ }).click()
  await expect(page).toHaveURL(/\?team=design#open-positions$/)
  await expect(rows).toHaveCount(1)
  await board.getByRole("button", { name: "Clear filters" }).click()
  await expect(rows).toHaveCount(total)

  // The board's pickers work from the keyboard: Enter opens the list, the
  // arrows move, Enter picks; Escape closes without a change.
  const place = board.getByRole("combobox", { name: /^Workplace:/ })
  await place.focus()
  await page.keyboard.press("Enter")
  await expect(place).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("ArrowDown")
  const hybrid = answered("workplace=Hybrid")
  await page.keyboard.press("Enter")
  await expect(place).toHaveAttribute("aria-expanded", "false")
  await expect(place).toHaveAccessibleName("Workplace: Hybrid")
  await hybrid()
  expect(await rows.count()).toBeLessThan(total)
  for (const row of await rows.all()) await expect(row).toContainText("Hybrid")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Escape")
  await expect(place).toHaveAttribute("aria-expanded", "false")
  await expect(place).toHaveAccessibleName("Workplace: Hybrid")
  await board.getByRole("button", { name: "Clear filters" }).click()
  await expect(place).toHaveAccessibleName("Workplace: Any workplace")
  await expect(rows).toHaveCount(total)

  // A team without an open job gets no chip.
  await expect(board.getByRole("button", { name: /^Sales/ })).toHaveCount(0)

  // The order: newest first, or A–Z, or the one closing soonest first; the
  // closed job stays last.
  const titles = () => openRows.getByRole("heading").allTextContents()
  const sortBy = board.getByRole("combobox", { name: /^Sort by:/ })
  await expect(sortBy).toHaveAccessibleName("Sort by: Newest")
  await sortBy.click()
  const byTitle = answered("sort=title")
  await page.getByRole("option", { name: "A–Z" }).click()
  await expect(page).toHaveURL(/\?sort=title#open-positions$/)
  await byTitle()
  const sorted = await titles()
  expect(sorted).toEqual(
    [...sorted].sort((a, b) =>
      a.localeCompare(b, "en", { sensitivity: "base" }),
    ),
  )
  await sortBy.click()
  const closing = answered("sort=closing")
  await page.getByRole("option", { name: "Closing soon" }).click()
  await closing()
  await expect(rows.last()).toContainText("Closed")
  const left = (
    await openRows
      .getByText(/^(\d+ days? left|Last day to apply)$/)
      .allTextContents()
  ).map((text) => (text.startsWith("Last") ? 0 : parseInt(text)))
  expect(left).toHaveLength(open)
  expect(left).toEqual([...left].sort((a, b) => a - b))
  await sortBy.click()
  await page.getByRole("option", { name: "Newest" }).click()
  await expect(rows).toHaveCount(total)

  // The open application is still an email away.
  await expect(
    board.getByRole("link", { name: /Send an open application/ }),
  ).toHaveAttribute(
    "href",
    "mailto:info@exprovia.com?subject=Open%20application",
  )

  await expect(page.locator("#benefits li")).toHaveCount(8)
  await expect(page.locator("#why-exprovia li")).toHaveCount(3)
  await expect(page.locator("#our-values li")).toHaveCount(6)
  await expect(page.locator("#hiring-process ol > li")).toHaveCount(4)
  // The track ends at the offer.
  await expect(
    page.locator("#hiring-process").getByText("Your offer").first(),
  ).toBeVisible()
  await expect(page.locator("#careers-faq details")).toHaveCount(4)

  // Each job carries JobPosting structured data on its own page; the
  // overview carries none.
  const data = await page
    .locator("script[type='application/ld+json']")
    .allTextContents()
  expect(data.join("")).not.toContain("JobPosting")

  // Apply now opens the job page.
  const first = rows.first()
  const target = await first
    .getByRole("heading")
    .getByRole("link")
    .getAttribute("href")
  await first.getByRole("link", { name: /^Apply for / }).click()
  await expect(page).toHaveURL(new RegExp(`${target}$`))
})

test("the board shows the API's answer for every search", async ({
  page,
  request,
}) => {
  // The site's search route passes the query to the backend's own search.
  const search = async (query: string) => {
    const response = await request.get(`/api/careers/jobs?${query}`)
    return {
      status: response.status(),
      body: (await response.json()) as {
        data: {
          items: {
            slug: string
            title: string
            status: string
            skills: string[]
          }[]
          nextCursor: string | null
          total: number
        }
      },
    }
  }
  const design = await search("department=design")
  expect(design.status).toBe(200)
  expect(design.body.data.items.map(({ slug }) => slug)).toEqual([
    "product-designer",
  ])
  expect(design.body.data.total).toBe(1)
  expect(design.body.data.nextCursor).toBeNull()
  const python = await search("q=python")
  expect(python.body.data.items.length).toBeGreaterThan(0)
  for (const job of python.body.data.items)
    expect([job.title, ...job.skills].join(" ")).toMatch(/python/i)
  // Every word, in any field of the card: a skill and a team here.
  const words = await search("q=python+design")
  expect(words.status).toBe(200)
  expect(words.body.data.total).toBe(0)
  const byTitle = (await search("sort=title")).body.data.items
  const open = byTitle.filter((job) => job.status === "open")
  expect(byTitle.slice(0, open.length)).toEqual(open)
  expect(open.map(({ title }) => title)).toEqual(
    open.map(({ title }) => title).sort((a, b) => a.localeCompare(b)),
  )
  expect((await search("q=a")).status).toBe(400)
  expect((await search("sort=random")).status).toBe(400)
  expect((await search("cursor=not%20a%20cursor")).status).toBe(400)

  // Whatever the API answers is what the board lists: it filters nothing
  // itself, and asks the API for the next page with its cursor.
  const apiJob = (slug: string, title: string) => ({
    slug,
    title,
    department: "design",
    location: "Anywhere",
    workplace: "Remote",
    employment: "Contract",
    level: "Senior",
    salary: null,
    urgent: false,
    skills: [],
    status: "open",
    posted: "Dec 1, 2026",
  })
  await page.route("**/api/careers/jobs?*", (route) => {
    const cursor = new URL(route.request().url()).searchParams.get("cursor")
    return route.fulfill({
      json: {
        success: true,
        data: cursor
          ? {
              total: 2,
              nextCursor: null,
              items: [apiJob("next-from-the-api", "Next Page From The API")],
            }
          : {
              total: 2,
              nextCursor: "page-2",
              items: [apiJob("from-the-api", "Only From The API")],
            },
      },
    })
  })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/careers")
  const board = page.locator("#open-positions")
  await board.getByRole("searchbox").fill("zz-no-such-words")
  await expect(board.locator("article")).toHaveCount(1)
  await expect(board.locator("article")).toContainText("Only From The API")
  await expect(board.getByRole("status").first()).toHaveText(
    /^Showing 1 of 2 positions/,
  )
  const nextPage = page.waitForRequest((request) =>
    request.url().includes("cursor=page-2"),
  )
  await board
    .getByRole("button", { name: "Show more positions (1 more)" })
    .click()
  expect(new URL((await nextPage).url()).searchParams.get("q")).toBe(
    "zz-no-such-words",
  )
  await expect(board.locator("article")).toHaveCount(2)
  await expect(board.locator("article").last()).toContainText(
    "Next Page From The API",
  )
  await expect(board.getByRole("status").first()).toHaveText(
    /^Showing 2 of 2 positions/,
  )
  await expect(board.getByRole("button", { name: /^Show more/ })).toHaveCount(0)

  // When the API fails, the board says so and can ask again.
  await page.unroute("**/api/careers/jobs?*")
  await page.route("**/api/careers/jobs?*", (route) =>
    route.fulfill({ status: 502, json: { success: false } }),
  )
  await board.getByRole("searchbox").fill("other words")
  await expect(board.getByRole("status").first()).toContainText(
    "We couldn’t load the positions.",
  )
  await expect(board.getByRole("button", { name: "Try again" })).toBeVisible()
})

test("a closed job keeps its page for 30 days, without the form", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const response = await page.goto("/careers/qa-engineer")
  expect(response?.status()).toBe(200)
  const hero = page.locator("main > section").first()
  await expect(hero).toContainText("Closed")
  await expect(hero).not.toContainText("Hiring fast")
  await expect(
    page.getByRole("link", { name: /Apply for this job/ }),
  ).toHaveCount(0)
  await expect(page.getByRole("link", { name: /^Apply now/ })).toHaveCount(0)
  await expect(page.getByRole("form", { name: /^Apply for / })).toHaveCount(0)
  await expect(
    page.getByRole("heading", { name: "Applications for this job are closed" }),
  ).toBeVisible()
  await expect(
    page.getByRole("complementary", { name: "Job overview" }),
  ).toContainText("Applications for this job are closed.")
  // Only open jobs are offered instead.
  const others = page.getByRole("region", { name: "Other open positions" })
  await expect(others.getByRole("link").first()).toBeVisible()
  await expect(others).not.toContainText("QA Engineer")

  // Applying anyway: the backend refuses, and its reason reaches the form.
  const late = await request.post("/api/careers/applications", {
    multipart: {
      job: "qa-engineer",
      fullName: "Jane Cooper",
      email: "jane@example.com",
      consent: "on",
      cv: {
        name: "cv.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF"),
      },
    },
  })
  expect(late.status()).toBe(404)
  expect(await late.json()).toMatchObject({
    error: {
      code: "JOB_CLOSED",
      message: expect.stringMatching(
        /^The application time for this job is over\. It closed on [A-Z][a-z]+ \d{1,2}, \d{4}\.$/,
      ),
    },
  })
})

test("a job page describes the role and opens unknown jobs as 404", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/careers")
  await page
    .locator("#open-positions article")
    .first()
    .getByRole("heading")
    .getByRole("link")
    .click()
  await expect(page).toHaveURL(/\/careers\/[a-z0-9-]+$/)
  const title = await page.getByRole("heading", { level: 1 }).textContent()
  await expect(page).toHaveTitle(
    new RegExp(`^${title!.replace(/[()]/g, "\\$&")}`),
  )
  await expect(
    page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", {
      name: "Careers",
    }),
  ).toHaveAttribute("href", "/careers")
  for (const heading of [
    "About the role",
    "What you’ll do",
    "What you’ll bring",
    "Job overview",
  ])
    await expect(page.getByRole("heading", { name: heading })).toBeVisible()
  await expect(
    page.getByRole("form", { name: `Apply for ${title}` }),
  ).toBeAttached()

  const response = await page.goto("/careers/not-a-real-job")
  expect(response?.status()).toBe(404)
})

test("each job's JobPosting comes from its API fields", () => {
  const saved = (
    JSON.parse(
      readFileSync(join(__dirname, "fixtures/careers.jobs.json"), "utf8"),
    ) as { data: unknown[] }
  ).data.map((job) => jobSchema.parse(job))
  const posting = (slug: string) =>
    jobPostingJsonLd(saved.find((job) => job.slug === slug)!)

  expect(posting("full-stack-engineer")).toMatchObject({
    title: "Full-Stack Engineer (Next.js & Node.js)",
    employmentType: "FULL_TIME",
    validThrough: "2027-01-24",
    baseSalary: {
      currency: "USD",
      value: { minValue: 75000, maxValue: 105000, unitText: "YEAR" },
    },
    jobLocation: {
      address: {
        addressLocality: "Austin",
        addressRegion: "TX",
        addressCountry: "US",
      },
    },
  })

  // A remote job names the countries it is open to, and no place.
  const remote = posting("product-designer")
  expect(remote).toMatchObject({ jobLocationType: "TELECOMMUTE" })
  expect(remote).not.toHaveProperty("jobLocation")
  expect(remote.applicantLocationRequirements).toEqual(
    ["US", "CA", "GB", "DE"].map((name) => ({ "@type": "Country", name })),
  )

  // No salary and no closing date: neither is claimed.
  const open = jobSchema.parse({
    ...saved.find((job) => job.slug === "mobile-engineer"),
    closesAt: null,
  })
  expect(jobPostingJsonLd(open)).not.toHaveProperty("baseSalary")
  expect(jobPostingJsonLd(open)).not.toHaveProperty("validThrough")
})

test("a job page fits its long location and hides a missing salary", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/careers/product-designer")
  await expect(page.locator("main")).toContainText(
    "United States, Canada and 2 more (US Eastern Time, UTC-5/-4)",
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  )

  await page.goto("/careers/mobile-engineer")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await expect(
    page.getByRole("complementary", { name: "Job overview" }),
  ).not.toContainText("Salary")
})

test("the application form checks the fields and sends the CV", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/careers/full-stack-engineer#apply")
  const form = page.getByRole("form", { name: /^Apply for / })

  // Nothing filled in: the errors show on the fields, the first gets focus.
  await form.getByRole("button", { name: "Submit application" }).click()
  await expect(form.getByLabel("Full name")).toBeFocused()
  await expect(form).toContainText("Enter your full name.")
  await expect(form).toContainText("Attach your CV.")
  await expect(form).toContainText("Agree so we can process your application.")

  // A file that is not a CV is refused before sending.
  const cv = form.locator('input[type="file"]')
  await cv.setInputFiles({
    name: "photo.png",
    mimeType: "image/png",
    buffer: Buffer.from("png"),
  })
  await expect(form).toContainText("Use a PDF or Word file.")

  const before = (await received()).length
  // A new address each run: the backend takes one application per email.
  const email = `jane+${Date.now()}@example.com`
  await form.getByLabel("Full name").fill("Jane Cooper")
  await form.getByLabel("Email").fill(email)
  await form
    .getByLabel("LinkedIn (optional)")
    .fill("https://linkedin.com/in/jane")
  await cv.setInputFiles({
    name: "jane-cooper-cv.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 test cv"),
  })
  await expect(form).toContainText("jane-cooper-cv.pdf")
  await form.getByLabel("Why this role? (optional)").fill("I love Next.js.")
  await form.getByRole("checkbox").check()
  await form.getByRole("button", { name: "Submit application" }).click()
  await expect(
    page.getByText("Thank you, your application is in."),
  ).toBeVisible()
  await expect(page.getByText(/Your reference: EXP-2026-\d{5}/)).toBeVisible()

  const all = await received()
  expect(all).toHaveLength(before + 1)
  const sent = all.at(-1)!
  expect(sent.fields).toMatchObject({
    job: "full-stack-engineer",
    fullName: "Jane Cooper",
    email,
    consent: "true",
    linkedinUrl: "https://linkedin.com/in/jane",
    coverLetter: "I love Next.js.",
  })
  expect(sent.fields).not.toHaveProperty("website")
  expect(sent.fields).not.toHaveProperty("jobTitle")
  expect(sent.cv).toMatchObject({
    name: "jane-cooper-cv.pdf",
    type: "application/pdf",
  })

  // A second application for the same job says why it was refused.
  await page.getByRole("button", { name: "Send another application" }).click()
  await form.getByLabel("Full name").fill("Jane Cooper")
  await form.getByLabel("Email").fill(email)
  await cv.setInputFiles({
    name: "jane-cooper-cv.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4 test cv"),
  })
  await form.getByRole("checkbox").check()
  await form.getByRole("button", { name: "Submit application" }).click()
  await expect(form).toContainText("You have already applied for this job.")
  expect(await received()).toHaveLength(before + 1)
})

test("the application route refuses other sites and bad requests", async ({
  request,
}) => {
  const crossSite = await request.post("/api/careers/applications", {
    headers: { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
    multipart: { job: "full-stack-engineer" },
  })
  expect(crossSite.status()).toBe(403)

  const json = await request.post("/api/careers/applications", {
    data: { job: "full-stack-engineer" },
  })
  expect(json.status()).toBe(415)

  const closed = await request.post("/api/careers/applications", {
    multipart: {
      job: "no-such-job",
      fullName: "Jane Cooper",
      email: "jane@example.com",
      consent: "on",
      cv: {
        name: "cv.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.from("%PDF"),
      },
    },
  })
  expect(closed.status()).toBe(404)
  expect(await closed.json()).toMatchObject({
    success: false,
    error: { code: "JOB_CLOSED" },
  })
})

test("careers pages fit mobile, tablet and desktop widths", async ({
  page,
}) => {
  for (const path of [
    "/careers",
    "/careers/senior-ai-engineer",
    "/careers/qa-engineer",
  ]) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(path)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width)
    }
  }
})
