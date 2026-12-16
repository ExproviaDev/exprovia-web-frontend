import { expect, test } from "@playwright/test"
import { daysLeft, isOpen } from "../src/content/careers"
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
  const total = await rows.count()
  expect(total).toBeGreaterThan(3)
  await expect(board.getByRole("status").first()).toHaveText(
    `${total} open positions`,
  )

  // Every row opens its job page from its title and from Apply, and says
  // how long it stays open.
  for (const row of await rows.all()) {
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
  await board.getByRole("searchbox").fill("react native")
  await expect(rows).toHaveCount(1)
  await board.getByRole("searchbox").fill("cobol")
  await expect(rows).toHaveCount(0)
  await expect(board).toContainText("No positions match your search.")
  await board.getByRole("button", { name: "Show all positions" }).click()
  await expect(rows).toHaveCount(total)

  // The hero search filters the board and keeps the query in the URL.
  const hero = page.getByRole("search", { name: "Search jobs" })
  await hero.getByRole("searchbox").fill("python")
  await hero.getByRole("button", { name: /Search jobs/ }).click()
  await expect(page).toHaveURL(/\?q=python#open-positions$/)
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
  await page.keyboard.press("Enter")
  await expect(place).toHaveAttribute("aria-expanded", "false")
  await expect(place).toHaveAccessibleName("Workplace: Hybrid")
  expect(await rows.count()).toBeLessThan(total)
  for (const row of await rows.all()) await expect(row).toContainText("Hybrid")
  await page.keyboard.press("ArrowDown")
  await page.keyboard.press("Escape")
  await expect(place).toHaveAttribute("aria-expanded", "false")
  await expect(place).toHaveAccessibleName("Workplace: Hybrid")
  await board.getByRole("button", { name: "Clear filters" }).click()
  await expect(place).toHaveAccessibleName("Workplace: Any workplace")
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

  // Sample jobs stay out of search results, and the overview carries no
  // JobPosting structured data.
  // Streaming can briefly leave two robots tags; every one must say noindex.
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]').first(),
  ).toBeAttached()
  await expect(
    page.locator('meta[name="robots"]:not([content*="noindex"])'),
  ).toHaveCount(0)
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

test("a job counts down to its closing day and then closes", () => {
  const now = new Date("2027-01-20T18:30:00Z")
  expect(daysLeft("2027-01-31", now)).toBe(11)
  expect(daysLeft("2027-01-21", now)).toBe(1)
  expect(daysLeft("2027-01-20", now)).toBe(0)
  expect(daysLeft("2027-01-19", now)).toBe(-1)
  expect(isOpen({ closesAt: "2027-01-20" }, now)).toBe(true)
  expect(isOpen({ closesAt: "2027-01-19" }, now)).toBe(false)
  expect(isOpen({}, now)).toBe(true)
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
  // Streaming can briefly leave two robots tags; every one must say noindex.
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]').first(),
  ).toBeAttached()
  await expect(
    page.locator('meta[name="robots"]:not([content*="noindex"])'),
  ).toHaveCount(0)

  const response = await page.goto("/careers/not-a-real-job")
  expect(response?.status()).toBe(404)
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
  await form.getByLabel("Full name").fill("Jane Cooper")
  await form.getByLabel("Email").fill("jane@example.com")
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

  const all = await received()
  expect(all).toHaveLength(before + 1)
  const sent = all.at(-1)!
  expect(sent.fields).toMatchObject({
    job: "full-stack-engineer",
    jobTitle: "Full-Stack Engineer (Next.js & Node.js)",
    fullName: "Jane Cooper",
    email: "jane@example.com",
    linkedinUrl: "https://linkedin.com/in/jane",
    coverLetter: "I love Next.js.",
  })
  expect(sent.fields).not.toHaveProperty("website")
  expect(sent.cv).toMatchObject({
    name: "jane-cooper-cv.pdf",
    type: "application/pdf",
  })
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
})

test("careers pages fit mobile, tablet and desktop widths", async ({
  page,
}) => {
  for (const path of ["/careers", "/careers/senior-ai-engineer"]) {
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
