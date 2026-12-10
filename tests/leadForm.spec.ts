import { expect, test, type Page, type Route } from "@playwright/test"

// The contact form calls the backend from the browser. These tests answer
// those calls themselves, so no real lead is ever sent.

const options = {
  success: true,
  data: {
    serviceOptions: [
      { value: "ai-agents-automation", label: "AI Agents & Automation" },
      { value: "not-sure-yet", label: "Not sure yet" },
    ],
    budgetOptions: ["$5k–$20k", "$20k–$50k", "Not sure yet"],
  },
}

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type, x-site-key, accept",
  "access-control-allow-methods": "GET, POST, OPTIONS",
}

function reply(route: Route, status: number, body?: unknown) {
  if (route.request().method() === "OPTIONS")
    return route.fulfill({ status: 204, headers: cors })
  return route.fulfill({
    status,
    headers: { ...cors, "content-type": "application/json" },
    body: JSON.stringify(body),
  })
}

async function openForm(page: Page) {
  await page.goto("/?utm_source=google&utm_campaign=winter#contact")
  return page.locator("#contact form")
}

test("loads options, validates, and sends the lead", async ({ page }) => {
  const sent: unknown[] = []
  await page.route("**/leads/form-options", (route) =>
    reply(route, 200, options),
  )
  await page.route("**/leads", (route) => {
    if (route.request().method() === "POST")
      sent.push(route.request().postDataJSON())
    return reply(route, 201, {
      success: true,
      message: "Lead submitted successfully",
      leadId: "lead-1",
    })
  })

  const form = await openForm(page)
  const service = form.getByLabel("Main service")
  await expect(service.locator("option")).toHaveCount(3)
  await expect(form.getByLabel("Budget").locator("option")).toHaveCount(4)

  // Required fields first.
  await form.getByRole("button", { name: "Book my free consultation" }).click()
  await expect(form.getByText("Enter your full name.")).toBeVisible()
  await expect(form.getByText("Enter a valid email address.")).toBeVisible()
  await expect(form.getByText(/Tell us a little more/)).toBeVisible()
  await expect(form.getByLabel("Full name")).toBeFocused()
  expect(sent).toEqual([])

  await form.getByLabel("Full name").fill("Alex Morgan")
  await form.getByLabel("Business email").fill("alex@example.com")
  await form.getByLabel("Phone (optional)").fill("+1 555 123 4567")
  await service.selectOption("ai-agents-automation")
  await form.getByLabel("Budget").selectOption("$20k–$50k")
  await form.getByLabel("Goal (optional)").fill("Automate order support")
  await form.getByLabel("Message").fill("Please contact me about the project.")
  await form.getByRole("checkbox").check()
  await form.getByRole("button", { name: "Book my free consultation" }).click()

  await expect(page.getByText("Thank you, your request is in.")).toBeVisible()
  expect(sent).toHaveLength(1)
  expect(sent[0]).toMatchObject({
    fullName: "Alex Morgan",
    email: "alex@example.com",
    phone: "+1 555 123 4567",
    serviceInterest: "ai-agents-automation",
    budget: "$20k–$50k",
    goal: "Automate order support",
    message: "Please contact me about the project.",
    marketingConsent: true,
    website: "",
    utmSource: "google",
    utmCampaign: "winter",
  })
  expect((sent[0] as { sourcePageUrl: string }).sourcePageUrl).toContain(
    "/?utm_source=google",
  )
})

test("shows an error with retry when options fail", async ({ page }) => {
  let calls = 0
  await page.route("**/leads/form-options", (route) => {
    if (route.request().method() !== "OPTIONS") calls++
    return calls === 1
      ? reply(route, 500, { success: false })
      : reply(route, 200, options)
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

test("reloads options after a stale choice is rejected", async ({ page }) => {
  let optionCalls = 0
  await page.route("**/leads/form-options", (route) => {
    if (route.request().method() !== "OPTIONS") optionCalls++
    return reply(route, 200, options)
  })
  await page.route("**/leads", (route) =>
    reply(route, 400, {
      success: false,
      error: {
        code: "BAD_REQUEST",
        message: "Select a service from the available options",
      },
    }),
  )
  const form = await openForm(page)
  await expect(form.getByLabel("Main service").locator("option")).toHaveCount(3)
  await form.getByLabel("Full name").fill("Alex Morgan")
  await form.getByLabel("Business email").fill("alex@example.com")
  await form.getByLabel("Message").fill("Hello there, let us talk.")
  await form.getByRole("button", { name: "Book my free consultation" }).click()
  await expect(form.getByRole("status")).toContainText(
    "Select a service from the available options",
  )
  await expect.poll(() => optionCalls).toBe(2)
})

test("contact form fits mobile and desktop widths", async ({ page }) => {
  await page.route("**/leads/form-options", (route) =>
    reply(route, 200, options),
  )
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await openForm(page)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})
