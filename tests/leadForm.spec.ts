import { expect, test, type Page } from "@playwright/test"
import options from "./fixtures/leads.form-options.json" with { type: "json" }
import { fixtureApiOrigin } from "./support/fixture-env.mjs"

// The form talks only to this site's /api/leads routes, which call the
// backend with the server's site key. In tests the backend is the fixture API
// (tests/support/fixture-api.mjs), so no real lead is ever sent, and it keeps
// what it received for these checks.

type ReceivedLead = {
  leadId: string
  body: Record<string, unknown>
  headers: Record<string, string | undefined>
}

async function receivedLead(email: string): Promise<ReceivedLead | undefined> {
  const response = await fetch(`${fixtureApiOrigin}/__fixture/leads`)
  const { data } = (await response.json()) as { data: ReceivedLead[] }
  return data.findLast(({ body }) => body.email === email)
}

const uniqueEmail = (name: string) =>
  `${name}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`

async function openForm(page: Page, query = "") {
  await page.goto(`/${query}#contact`)
  return page.locator("#contact form")
}

const { serviceOptions, budgetOptions } = options.data
const service = serviceOptions[1]!
const budget = budgetOptions[1]!

test("loads the choices, validates, and sends the lead through /api/leads", async ({
  page,
}) => {
  const email = uniqueEmail("alex")
  const form = await openForm(page, "?utm_source=google&utm_campaign=winter")
  const serviceSelect = form.getByLabel("Main service")
  const budgetSelect = form.getByLabel("Budget")
  // Every backend option plus the "Select…" prompt.
  await expect(serviceSelect.locator("option")).toHaveCount(
    serviceOptions.length + 1,
  )
  await expect(budgetSelect.locator("option")).toHaveCount(
    budgetOptions.length + 1,
  )

  // Required fields are checked before anything is sent.
  const submit = form.getByRole("button", { name: "Book my free consultation" })
  await submit.click()
  await expect(form.getByText("Enter your full name.")).toBeVisible()
  await expect(form.getByText("Enter a valid email address.")).toBeVisible()
  await expect(form.getByText(/Tell us a little more/)).toBeVisible()
  await expect(form.getByLabel("Full name")).toBeFocused()

  await form.getByLabel("Full name").fill("Alex Morgan")
  await form.getByLabel("Business email").fill(email)
  await form.getByLabel("Phone (optional)").fill("+1 555 123 4567")
  await form.getByLabel("Company (optional)").fill("Example Inc.")
  await serviceSelect.selectOption(service.value)
  await budgetSelect.selectOption(budget)
  await form.getByLabel("Goal (optional)").fill("Automate order support")
  await form.getByLabel("Message").fill("Please contact me about the project.")
  await form.getByRole("checkbox").check()
  await submit.click()

  await expect(page.getByText("Thank you, your request is in.")).toBeVisible()
  const lead = await receivedLead(email)
  // The service is sent by value, the budget as the exact option text.
  expect(lead?.body).toMatchObject({
    fullName: "Alex Morgan",
    email,
    phone: "+1 555 123 4567",
    company: "Example Inc.",
    serviceInterest: service.value,
    budget,
    goal: "Automate order support",
    message: "Please contact me about the project.",
    marketingConsent: true,
    website: "",
    utmSource: "google",
    utmCampaign: "winter",
  })
  expect(lead?.body.sourcePageUrl).toContain("/?utm_source=google")
})

test("shows an error with retry when the choices fail to load", async ({
  page,
}) => {
  let calls = 0
  await page.route("**/api/leads/form-options", (route) => {
    calls++
    return calls === 1
      ? route.fulfill({
          status: 502,
          json: { success: false, error: { code: "UPSTREAM_ERROR" } },
        })
      : route.continue()
  })
  const form = await openForm(page)
  await expect(form.getByRole("alert")).toContainText(
    "couldn’t load the service and budget options",
  )
  await expect(form.getByLabel("Main service")).toBeDisabled()
  await form.getByRole("button", { name: "Try again" }).click()
  await expect(form.getByLabel("Main service")).toBeEnabled()
  await expect(form.getByRole("alert")).toHaveCount(0)
})

test("reloads the choices when the backend rejects a stale one", async ({
  page,
}) => {
  const email = uniqueEmail("stale")
  let optionLoads = 0
  // The form loaded its choices before the backend removed one of them:
  // the first answer still lists it, later ones come from the server.
  await page.route("**/api/leads/form-options", (route) => {
    optionLoads++
    if (optionLoads > 1) return route.continue()
    return route.fulfill({
      json: {
        success: true,
        data: {
          serviceOptions: [
            ...serviceOptions,
            { value: "retired-service", label: "Retired service" },
          ],
          budgetOptions,
        },
      },
    })
  })
  const form = await openForm(page)
  const serviceSelect = form.getByLabel("Main service")
  await expect(serviceSelect.locator("option")).toHaveCount(
    serviceOptions.length + 2,
  )
  await serviceSelect.selectOption("retired-service")
  await form.getByLabel("Full name").fill("Alex Morgan")
  await form.getByLabel("Business email").fill(email)
  await form.getByLabel("Message").fill("Hello there, let us talk.")
  await form.getByRole("button", { name: "Book my free consultation" }).click()

  await expect(form.getByRole("status")).toContainText(
    "Select a service from the available options. Please check your choices",
  )
  await expect.poll(() => optionLoads).toBe(2)
  await expect(
    serviceSelect.locator("option[value='retired-service']"),
  ).toHaveCount(0)
  expect(await receivedLead(email)).toBeUndefined()
})

test("/api/leads checks the fields and passes on the visitor", async ({
  request,
}) => {
  const invalid = await request.post("/api/leads", {
    data: { fullName: "A", email: "not-an-email" },
  })
  expect(invalid.status()).toBe(400)
  const { error } = await invalid.json()
  expect(error.code).toBe("VALIDATION_ERROR")
  expect(Object.keys(error.fields)).toEqual(
    expect.arrayContaining(["fullName", "email", "message", "sourcePageUrl"]),
  )

  const notJson = await request.post("/api/leads", {
    headers: { "content-type": "text/plain" },
    data: "fullName=Alex",
  })
  expect(notJson.status()).toBe(415)

  const email = uniqueEmail("api")
  const sent = await request.post("/api/leads", {
    headers: { "x-forwarded-for": "203.0.113.7", "user-agent": "lead-test" },
    data: {
      fullName: "Alex Morgan",
      email,
      message: "Please contact me about the project.",
      sourcePageUrl: "https://exprovia.com/#contact",
      marketingConsent: false,
      website: "",
    },
  })
  expect(sent.status()).toBe(201)
  expect(await sent.json()).toMatchObject({
    success: true,
    leadId: expect.stringMatching(/^fixture-lead-/),
  })
  // The fixture API only answers the site key, so the server sent it; the
  // visitor's IP and browser go along for the backend's rate limit.
  expect((await receivedLead(email))?.headers).toEqual({
    "x-forwarded-for": "203.0.113.7",
    "user-agent": "lead-test",
  })
})

test("contact form fits mobile and desktop widths", async ({ page }) => {
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const form = await openForm(page)
    await expect(form.getByLabel("Main service")).toBeEnabled()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})
