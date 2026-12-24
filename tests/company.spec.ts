import { expect, test } from "@playwright/test"

test("header Company link opens the company page", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })

  await page.goto("/")
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Company", exact: true })
    .click()
  await expect(page).toHaveURL(/\/company$/)
  await expect(page).toHaveTitle(/About Exprovia/)
  await expect(
    page.getByRole("heading", { level: 1, name: /AI and software partner/ }),
  ).toBeVisible()
  await expect(
    page
      .getByRole("navigation", { name: "Breadcrumb" })
      .locator("[aria-current]"),
  ).toHaveText("Company")

  // The mission and approach, the six principles and the six teams.
  await expect(page.locator("#values ul").first().locator("li")).toHaveCount(2)
  await expect(
    page.getByRole("list", { name: "Our principles" }).getByRole("listitem"),
  ).toHaveCount(6)
  await expect(page.locator("#team li")).toHaveCount(6)
  // The page repeats no homepage section.
  for (const id of ["why", "process", "engagement", "reviews", "h-stack"])
    await expect(page.locator(`#${id}`)).toHaveCount(0)
  // A table of contents leads to each part of the page.
  const chapters = page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link")
  await expect(chapters).toHaveCount(7)
  for (const href of await chapters.evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  ))
    await expect(page.locator(href!)).toHaveCount(1)
  await expect(
    page.getByRole("list", { name: "Client countries" }).getByRole("listitem"),
  ).toHaveCount(5)

  // Capabilities link to their category pages.
  await page
    .locator("#story")
    .getByRole("link", { name: /AI Commerce/ })
    .click()
  await expect(page).toHaveURL(/\/services\/ai-commerce$/)

  // The footer links here too.
  await page.goto("/")
  await expect(
    page.getByRole("link", { name: "About Exprovia" }),
  ).toHaveAttribute("href", "/company")
  expect(errors).toEqual([])
})

test("company page shows its locations, ownership and company details", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/company")

  // No portfolio section, and no client names until clients approve them.
  await expect(page.locator("#selected-work")).toHaveCount(0)
  await expect(page.locator("#locations")).not.toContainText("Northwind")

  // The head office and the engineering hub.
  const clients = page.locator("#locations")
  await expect(clients).toContainText("Head office")
  await expect(clients).toContainText("5900 Balcones Drive, Ste 100")
  await expect(clients).toContainText(
    "Rajshahi Hi-Tech Park, Rajshahi, Bangladesh",
  )
  await expect(
    page.getByRole("link", { name: /See everything we build/ }),
  ).toHaveAttribute("href", "/services")

  // The hero's facts name the company and where it works.
  await expect(page.locator("main dl").first()).toContainText("Exprovia LLC")
  await expect(page.locator("main dl").first()).toContainText(
    "Rajshahi, Bangladesh",
  )

  // Results and careers lead to their pages.
  const proof = page.locator("#proof")
  await expect(
    proof.getByRole("link", { name: /Read client reviews/ }),
  ).toHaveAttribute("href", "/reviews")
  await expect(
    proof.getByRole("link", { name: "See case studies" }),
  ).toHaveAttribute("href", "/case-studies")
  await expect(
    page.locator("#careers").getByRole("link", { name: /See open positions/ }),
  ).toHaveAttribute("href", "/careers")

  await expect(page.locator("#security li")).toHaveCount(5)
  await expect(page.locator("#security")).toContainText(
    "client data is never used to train AI models",
  )

  const contact = page.locator("#get-in-touch")
  await expect(contact).toContainText("Exprovia LLC")
  await expect(contact.locator("address")).toHaveText(
    "5900 Balcones Drive, Ste 100, Austin, TX 78731",
  )
  await expect(
    contact.getByRole("link", { name: "info@exprovia.com" }),
  ).toHaveAttribute("href", "mailto:info@exprovia.com")
  await expect(
    contact.getByRole("link", { name: /Book a free consultation/ }),
  ).toHaveAttribute("href", "/#contact")

  // Talk to our AI opens the chat instead of leaving the page.
  await contact.getByRole("link", { name: "Talk to our AI" }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(page).toHaveURL(/\/company/)

  // With a site URL, the organization data names the company and its logo.
  const data = await page
    .locator("script[type='application/ld+json']")
    .allTextContents()
  const organization = data.find((text) => text.includes('"Organization"'))
  if (organization) {
    expect(organization).toContain('"legalName":"Exprovia LLC"')
    expect(organization).toContain("/brand/exprovia-logo.svg")
    expect(organization).toContain('"areaServed":["GB","US","DE","AU","CA"]')
  }
  expect(errors).toEqual([])
})

test("company page fits mobile, tablet and desktop widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/company")
  await expect(
    page.getByRole("heading", { level: 1, name: /AI and software partner/ }),
  ).toBeVisible()
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})
