import { expect, test } from "@playwright/test"

test("homepage anchors, media, metadata and 404", async ({ page, request }) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error")
      errors.push(`${message.text()} ${message.location().url}`)
  })
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })

  await page.goto("/")
  // Hero, trust, services, solutions, case studies, process, technology,
  // ways to work, why Exprovia, reviews, insights, contact and FAQ, in that
  // order.
  await expect(page.locator("main > section")).toHaveCount(13)
  expect(
    await page
      .locator("main > section[id]")
      .evaluateAll((sections) => sections.map((section) => section.id)),
  ).toEqual([
    "top",
    "services",
    "solutions",
    "case-studies",
    "process",
    "engagement",
    "why",
    "reviews",
    "insights",
    "contact",
  ])
  await expect(page.locator("h1")).toHaveCount(1)
  await expect(page).toHaveTitle(/Exprovia/)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /Exprovia/,
  )
  await expect(
    page.getByRole("banner").getByRole("img", { name: "Exprovia" }),
  ).toBeVisible()
  await expect(
    page.getByRole("contentinfo").getByRole("img", { name: "Exprovia" }),
  ).toBeVisible()
  const dead = await page
    .locator('a[href*="#"]:not([href="#"])')
    .evaluateAll((links) =>
      links
        .map((link) => new URL((link as HTMLAnchorElement).href))
        // Links such as /services#custom-ai-agents target another page.
        .filter((url) => url.pathname === location.pathname)
        .map((url) => url.hash.slice(1))
        .filter((id) => !document.getElementById(id)),
    )
  expect(dead).toEqual([])
  // The hero film.
  await expect(page.locator("video")).toHaveCount(1)
  // The cards come from the mocks or the live API, so check against the
  // rendered count rather than a fixed number.
  const serviceCards = await page.locator("#services article").count()
  expect(serviceCards).toBeGreaterThan(0)
  // Each panel shows its dashboard picture (or its icon without one), its
  // services from the API, and links to its category.
  expect(
    await page
      .locator("#services article")
      .evaluateAll((panels) =>
        panels.every((panel) =>
          panel.firstElementChild?.querySelector("img, svg"),
        ),
      ),
  ).toBe(true)
  await expect(page.locator("#services article ul").first()).not.toBeEmpty()
  await expect(
    page.getByRole("link", { name: /^Explore service: / }),
  ).toHaveCount(serviceCards)

  // Featured case studies link to their pages and to all of them.
  const cases = page.locator("#case-studies article")
  expect(await cases.count()).toBeGreaterThan(0)
  expect(await cases.count()).toBeLessThanOrEqual(6)
  for (const href of await page
    .locator("#case-studies article a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    expect(href).toMatch(/^\/case-studies\/[a-z0-9-]+$/)
  await expect(
    page.getByRole("link", { name: "View all case studies" }),
  ).toHaveAttribute("href", "/case-studies")
  expect(
    await page
      .locator("video")
      .evaluateAll((videos) =>
        videos.every((video) => !(video as HTMLVideoElement).currentSrc),
      ),
  ).toBe(true)
  for (const video of await page.locator("video").all()) {
    expect(
      (await request.get((await video.getAttribute("poster"))!)).ok(),
    ).toBe(true)
  }
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images, (image) => {
        image.loading = "eager"
        return image.decode().catch(() => {})
      }),
    )
  })
  expect(
    await page
      .locator("img")
      .evaluateAll((images) =>
        images
          .filter((image) => !(image as HTMLImageElement).naturalWidth)
          .map((image) => (image as HTMLImageElement).currentSrc),
      ),
  ).toEqual([])
  expect(errors).toEqual([])
  expect((await request.get("/robots.txt")).ok()).toBe(true)
  expect((await request.get("/sitemap.xml")).ok()).toBe(true)
  const missing = await request.get("/missing-page")
  expect(missing.status()).toBe(404)
  expect(await missing.text()).toContain("Page not found")
})

test("desktop menu hover, keyboard, Escape and outside click", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  const services = page.getByRole("button", { name: "Services" })
  const solutions = page.getByRole("button", { name: "Solutions" })
  await services.hover()
  await expect(services).toHaveAttribute("aria-expanded", "true")
  // The menu comes from the fixture API (tests/fixtures/service-categories.menu.json).
  const chatbots = page
    .locator("#panel-services")
    .getByRole("link", { name: "AI Chatbots", exact: true })
  await expect(chatbots).toBeVisible()
  await chatbots.hover()
  await expect(services).toHaveAttribute("aria-expanded", "true")
  await services.focus()
  await page.keyboard.press("Escape")
  await expect(services).toHaveAttribute("aria-expanded", "false")
  await solutions.focus()
  await page.keyboard.press("Enter")
  await expect(solutions).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Tab")
  await expect(page.locator("#panel-solutions a").first()).toBeFocused()
  // Click the page just below the full-width panel.
  const panel = await page.locator("#panel-solutions").boundingBox()
  await page.mouse.click(panel!.x + 40, panel!.y + panel!.height + 40)
  await expect(solutions).toHaveAttribute("aria-expanded", "false")
})

test("mobile navigation, FAQ and approval", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  const toggle = page.getByRole("button", { name: "Menu" })
  await toggle.click()
  await page.getByRole("button", { name: "Services" }).click()
  await page
    .locator("#panel-services")
    .getByRole("link", { name: "AI Chatbots", exact: true })
    .click()
  await expect(page).toHaveURL(/\/services\/ai-agents\/ai-chatbots$/)
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Services", exact: true })
    .click()
  await expect(page).toHaveURL(/\/services$/)
  const faq = page.locator(".faq-l details").nth(1)
  await faq.locator("summary").click()
  await expect(faq).toHaveAttribute("open", "")
  await page.goto("/")
  await page.getByRole("button", { name: "Approve", exact: true }).click()
  await expect(
    page.getByRole("button", { name: "Approved", exact: true }),
  ).toHaveAttribute("aria-pressed", "true")
  // The contact form is covered in tests/leadForm.spec.ts.
})

test("decorative video plays on screen and pauses for reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const hero = page.locator(".bt-vid video")
  await expect
    .poll(() =>
      hero.evaluate((video) => (video as HTMLVideoElement).currentTime),
    )
    .toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect
    .poll(() => hero.evaluate((video) => (video as HTMLVideoElement).paused))
    .toBe(true)
})

test("desktop hover survives the header gap and clears when leaving", async ({
  page,
}) => {
  // The menu closes 180 ms after the pointer leaves it. Control the page's
  // timers, so the result does not depend on how fast the machine moves the
  // pointer.
  await page.clock.install()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const services = page.getByRole("button", { name: "Services" })
  await expect(async () => {
    await page.mouse.move(5, 5)
    await services.hover()
    await expect(services).toHaveAttribute("aria-expanded", "true", {
      timeout: 300,
    })
  }).toPass()
  // A link in the second column, below the Services button, so the pointer
  // crosses only the gap between the header and the panel.
  const menuLink = page
    .locator("#panel-services")
    .getByRole("link", { name: "Custom Software", exact: true })
  const target = await menuLink.boundingBox()
  expect(target).not.toBeNull()
  // Stop time while the pointer crosses the gap: the close timer it starts
  // there must be cancelled once the pointer reaches the panel.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  await page.mouse.move(target!.x + 10, target!.y + 5, { steps: 6 })
  await page.clock.runFor(1000)
  await expect(services).toHaveAttribute("aria-expanded", "true")
  // Leave the full-width panel downward, onto the page.
  const panel = await page.locator("#panel-services").boundingBox()
  await page.mouse.move(30, panel!.y + panel!.height + 30)
  await page.clock.runFor(200)
  await expect(services).toHaveAttribute("aria-expanded", "false")
  await page.clock.resume()
})

test("mobile submenu scrolls and resets across the desktop breakpoint", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 650 })
  await page.goto("/")
  await page.getByRole("button", { name: "Menu" }).click()
  await page.getByRole("button", { name: "Services" }).click()
  const nav = page.getByRole("navigation", { name: "Main", exact: true })
  expect(
    await nav.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    ),
  ).toBe(true)
  const featured = nav.getByRole("link", { name: /AI Discovery Sprint/ })
  await featured.scrollIntoViewIfNeeded()
  await expect(featured).toBeInViewport()
  await page.setViewportSize({ width: 1024, height: 650 })
  await expect(page.getByRole("button", { name: "Services" })).toHaveAttribute(
    "aria-expanded",
    "false",
  )
  await page.setViewportSize({ width: 390, height: 650 })
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  )
})

test("homepage stays within the viewport at mobile, tablet and desktop widths", async ({
  page,
}) => {
  // The same sections at every width (Insights only when the API has some).
  await page.goto("/")
  const sectionCount = await page.locator("main > section").count()
  for (const width of [360, 390, 640, 768, 900, 901, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    await expect(page.locator("main > section")).toHaveCount(sectionCount)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})

test("header remains visible while scrolling and footer is reachable", async ({
  page,
}) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    const header = page.getByRole("banner")
    const footer = page.getByRole("contentinfo")
    await expect(header).toBeInViewport()
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    )
    await expect(footer).toBeInViewport()
    await expect(header).toBeInViewport()
    expect((await header.boundingBox())?.y).toBe(0)
  }
})

test("FAQ expands and collapses through intermediate heights", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
  const faq = page.locator(".faq-l details").nth(1)
  await faq.scrollIntoViewIfNeeded()
  const sizes = await faq.evaluate(async (item) => {
    const trigger = item.querySelector("summary")!
    async function sampleTransition() {
      trigger.click()
      const heights = []
      const start = performance.now()
      do {
        heights.push(item.getBoundingClientRect().height)
        await new Promise(requestAnimationFrame)
      } while (performance.now() - start < 430)
      heights.push(item.getBoundingClientRect().height)
      return heights
    }
    return { open: await sampleTransition(), close: await sampleTransition() }
  })
  for (const heights of [sizes.open, sizes.close]) {
    const [low, high] = [Math.min(...heights), Math.max(...heights)]
    expect(high - low).toBeGreaterThan(10)
    expect(
      heights.some((height) => height > low + 2 && height < high - 2),
    ).toBe(true)
  }
  await expect(faq).not.toHaveAttribute("open", "")
})

test("Velora case study is linked, responsive, and interactive", async ({
  page,
  request,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await page
    .getByRole("navigation", { name: "Main", exact: true })
    .getByRole("link", { name: "Case Studies", exact: true })
    .click()
  await expect(page).toHaveURL(/\/case-studies$/)
  await page
    .getByRole("main")
    .getByRole("link", { name: /^Velora Commerce:/ })
    .click()
  await expect(page).toHaveURL(/\/case-studies\/velora$/)
  await expect(page).toHaveTitle(/Velora Commerce Case Study/)
  const main = page.getByRole("main")
  const roadmap = main.getByRole("navigation", { name: "Case Study Roadmap" })
  const currentSection = roadmap.locator('[aria-current="location"]')
  await expect(currentSection).toContainText("Overview")
  // The section in view gets a soft tint and a bar at its side.
  await expect
    .poll(() =>
      currentSection.evaluate((link) => getComputedStyle(link).boxShadow),
    )
    .toContain("inset")
  // Each phase's summary carries its number, as "03".
  await roadmap
    .locator("summary", { hasText: "System Design & Development" })
    .click()
  await roadmap.getByRole("link", { name: "Architecture", exact: true }).click()
  await expect(page).toHaveURL(/#architecture$/)
  await expect(currentSection).toContainText("Architecture")
  await main
    .locator("#experience")
    .evaluate((section) => section.scrollIntoView({ block: "start" }))
  await expect(currentSection).toContainText("Experience")
  const article = main.getByRole("article")
  await expect(article.getByRole("heading", { level: 2 })).toHaveCount(6)
  expect(
    await article
      .locator("section[id]")
      .evaluateAll((sections) => sections.map((section) => section.id)),
  ).toEqual([
    "overview",
    "challenge",
    "requirements",
    "scope",
    "engineering",
    "goals",
    "risks",
    "strategy",
    "architecture",
    "stack",
    "experience",
    "implementation",
    "security",
    "testing",
    "performance",
    "deployment",
    "features",
    "results",
    "outcome",
    "roadmap",
    "contact",
  ])
  await expect(
    page.locator('meta[name="robots"][content="noindex, follow"]'),
  ).toHaveCount(1)
  await expect(
    main.getByRole("img", { name: /Lifestyle products/ }),
  ).toBeVisible()
  // Above the roadmap, product screens cycle on their own.
  const showcase = main.getByRole("region", {
    name: "Three screens, one support journey",
  })
  const currentScreen = showcase.locator('[aria-current="step"]')
  await expect(showcase.getByRole("button")).toHaveCount(3)
  await expect(showcase.getByRole("img")).toHaveCount(1)
  await expect(currentScreen).toContainText(
    "Storefront chat with verified order lookup",
  )
  for (const image of await showcase.locator("img").all()) {
    const src = await image.getAttribute("src")
    expect((await request.get(src!)).ok()).toBe(true)
  }
  // It advances only while on screen.
  await showcase.scrollIntoViewIfNeeded()
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await expect(currentScreen).toContainText(
    "Agent handoff with a redacted AI summary",
    { timeout: 10000 },
  )
  await expect(
    showcase.getByRole("img", { name: /Helpdesk ticket for a return/ }),
  ).toBeVisible()
  // Choosing a screen shows it and holds it past the usual interval.
  const dashboard = showcase.getByRole("button", {
    name: /Operations dashboard/,
  })
  await dashboard.click()
  await expect(dashboard).toHaveAttribute("aria-pressed", "true")
  await expect(currentScreen).toContainText("Operations dashboard")
  await page.waitForTimeout(6500)
  await expect(currentScreen).toContainText("Operations dashboard")
  await page.emulateMedia({ reducedMotion: "reduce" })
  // The walkthrough loops silently without controls and loads only on screen.
  const video = main.locator("video")
  await expect(video).not.toHaveAttribute("controls")
  await expect(video).toHaveAttribute("loop", "")
  await expect(video).toHaveJSProperty("muted", true)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await video.scrollIntoViewIfNeeded()
  await expect
    .poll(() => video.evaluate((element: HTMLVideoElement) => element.paused))
    .toBe(false)
  await expect
    .poll(() =>
      video.evaluate((element: HTMLVideoElement) => element.currentSrc),
    )
    .toContain(".mp4")
  const source = await video.evaluate(
    (element: HTMLVideoElement) => element.currentSrc,
  )
  expect((await request.head(source)).ok()).toBe(true)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect
    .poll(() => video.evaluate((element: HTMLVideoElement) => element.paused))
    .toBe(true)
  await main.getByRole("link", { name: "Try the Interactive Demo" }).click()
  await expect(page).toHaveURL(/#features$/)
  await expect(currentSection).toContainText("Features")
  for (const [name, text] of [
    ["Ask about returns", "30 days"],
    ["Talk to support", "VC-312"],
    ["Track an order", "V-1042"],
  ]) {
    const button = main.getByRole("button", { name, exact: true })
    await button.click()
    await expect(button).toHaveAttribute("aria-pressed", "true")
    await expect(button).toHaveCSS("background-color", "rgb(15, 254, 139)")
    await expect(main.getByText(text, { exact: false })).toBeVisible()
  }
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
  await page.setViewportSize({ width: 1024, height: 560 })
  await main
    .locator("#outcome")
    .evaluate((section) => section.scrollIntoView({ block: "start" }))
  await expect(currentSection).toContainText("outcome")
  await expect(currentSection).toBeInViewport()
  await page.setViewportSize({ width: 390, height: 844 })
  const mobileRoadmap = roadmap.getByRole("button", {
    name: "Case Study Roadmap",
  })
  await mobileRoadmap.focus()
  await page.keyboard.press("Enter")
  await expect(mobileRoadmap).toHaveAttribute("aria-expanded", "true")
  await roadmap.locator("summary", { hasText: "Strategy & Planning" }).click()
  const risks = roadmap.getByRole("link", { name: "Risk assessment" })
  await risks.focus()
  await page.keyboard.press("Enter")
  await expect(mobileRoadmap).toHaveAttribute("aria-expanded", "false")
  await expect(page).toHaveURL(/#risks$/)
  await expect(
    main.getByRole("heading", { name: /Risk Assessment/ }),
  ).toBeFocused()
  // The compact roadmap stays reachable and names the current section.
  await expect(mobileRoadmap).toContainText("Risk assessment")
  await expect(mobileRoadmap).toBeInViewport()
  await mobileRoadmap.click()
  await expect(mobileRoadmap).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Escape")
  await expect(mobileRoadmap).toHaveAttribute("aria-expanded", "false")
  await expect(mobileRoadmap).toBeFocused()
  await expect(
    main.getByRole("link", { name: "Discuss Your Project" }),
  ).toHaveAttribute("href", "/#contact")
  await expect(
    main.getByRole("link", { name: "Explore More Case Studies" }),
  ).toHaveAttribute("href", "/case-studies")
  await page.goto("/case-studies/velora#solution")
  await expect(roadmap.locator('[aria-current="location"]')).toHaveText(
    "Solution strategy",
  )
  await page.getByRole("button", { name: "Menu", exact: true }).click()
  await expect(
    page
      .getByRole("navigation", { name: "Main", exact: true })
      .getByRole("link", { name: "Case Studies", exact: true }),
  ).toBeVisible()
  expect(errors).toEqual([])
})

test("case study workflow tabs keep panel dimensions while switching", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/case-studies/velora#features")
  const demo = page
    .getByRole("group", { name: "Preview a support workflow" })
    .locator("..")
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => document.fonts.ready)
    const size = await demo.evaluate((node) => [
      node.getBoundingClientRect().width,
      node.getBoundingClientRect().height,
    ])
    for (const name of [
      "Ask about returns",
      "Talk to support",
      "Track an order",
    ]) {
      await demo.getByRole("button", { name, exact: true }).click()
      await expect(
        demo.getByRole("button", { name, exact: true }),
      ).toHaveAttribute("aria-pressed", "true")
      expect(
        await demo.evaluate((node) => [
          node.getBoundingClientRect().width,
          node.getBoundingClientRect().height,
        ]),
      ).toEqual(size)
    }
  }
})

test("site chat answers suggested and typed questions and restores focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 })
  await page.goto("/")
  const launcher = page.getByRole("button", {
    name: "Open Exprovia chat",
    exact: true,
  })
  await launcher.click()
  const chat = page.getByRole("dialog", { name: "Exprovia Assistant" })
  await expect(chat).toBeVisible()
  // Until the live assistant ships, the chat says so.
  await expect(chat.getByText(/under construction/)).toBeVisible()
  await expect(
    chat
      .getByRole("group", { name: "Suggested questions" })
      .getByRole("button"),
  ).toHaveCount(4)
  await chat
    .getByRole("button", {
      name: "Can you automate customer support?",
      exact: true,
    })
    .click()
  await expect(chat.getByRole("status", { name: /is typing/ })).toBeVisible()
  await expect(
    chat.getByRole("link", { name: "Try the chatbot demo" }),
  ).toBeVisible()
  await chat
    .getByRole("textbox", { name: "Your message" })
    .fill("What is the project budget?")
  await chat.getByRole("button", { name: "Send message" }).click()
  await expect(
    chat.getByRole("link", { name: "Discuss your budget" }),
  ).toBeVisible()
  expect(
    await chat.evaluate((node) => node.getBoundingClientRect().right),
  ).toBeLessThanOrEqual(390)
  await page.keyboard.press("Escape")
  await expect(chat).toHaveCount(0)
  await expect(launcher).toBeFocused()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Talk to our AI", exact: true })
    .click()
  await expect(chat).toBeVisible()
  await expect(
    chat.getByRole("link", { name: "Discuss your budget" }),
  ).toBeVisible()
})

test("services stack on desktop and swipe sideways on phones", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  const panels = page.locator("#services article")
  const count = await panels.count()
  expect(count).toBeGreaterThan(1)
  // Desktop: the deck holds still below the header while the cards stack
  // (not with reduced motion, which the suite uses by default).
  const deck = page.locator("#services [data-pinned]")
  await expect(deck).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await expect(deck).toHaveCount(1)
  await expect(page.getByRole("button", { name: "Next card" })).toBeHidden()
  // While the second card comes over the first, the first sinks and darkens.
  await page.evaluate(() => {
    const root = document.querySelector("#services [data-pinned]")!
    window.scrollTo(
      0,
      root.getBoundingClientRect().top + window.scrollY + innerHeight * 0.8,
    )
  })
  await expect
    .poll(() =>
      panels.first().evaluate((panel) => getComputedStyle(panel).transform),
    )
    .not.toBe("none")
  await expect
    .poll(() =>
      panels
        .first()
        .locator("[data-shade]")
        .evaluate((shade) => Number(getComputedStyle(shade).opacity)),
    )
    .toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect(deck).toHaveCount(0)
  await expect
    .poll(() =>
      panels.first().evaluate((panel) => getComputedStyle(panel).transform),
    )
    .toBe("none")

  // Phones: one row of cards with arrows and a dot per card, the closing
  // "Have a project in mind?" card included.
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  const row = page.getByRole("region", { name: "Our services" })
  await row.scrollIntoViewIfNeeded()
  expect(
    await row.evaluate((element) => element.scrollWidth > element.clientWidth),
  ).toBe(true)
  const dots = page
    .locator("#services")
    .getByRole("button", { name: /^Go to / })
  await expect(dots).toHaveCount(count + 1)
  await page.getByRole("button", { name: "Next card" }).click()
  await expect(dots.nth(1)).toHaveAttribute("aria-current", "true")
})

test("long card sections swipe sideways on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  for (const list of [
    "#process ol",
    "#engagement ul",
    "#why ul.m-slide",
    ".s-stack .m-slide",
  ]) {
    const row = page.locator(list).first()
    await row.scrollIntoViewIfNeeded()
    expect(
      await row.evaluate(
        (element) => element.scrollWidth > element.clientWidth,
      ),
      list,
    ).toBe(true)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  )
})

test("card grids on the other pages swipe sideways on phones", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  let rows = 0
  for (const path of ["/services", "/solutions", "/company", "/careers"]) {
    await page.goto(path)
    // Every row of three or more cards swipes; the page itself never does.
    const stuck = await page.evaluate(() =>
      [...document.querySelectorAll("main .m-slide")]
        .filter(
          (list) =>
            list.getClientRects().length > 0 && list.children.length >= 3,
        )
        .map((list) => list.scrollWidth > list.clientWidth),
    )
    rows += stuck.length
    expect(stuck, path).not.toContain(false)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBe(390)
  }
  expect(rows).toBeGreaterThan(3)
})

test("/#sprint leads to the AI Discovery Sprint in the ways to work with us", async ({
  page,
}) => {
  await page.goto("/")
  await expect(page.locator(".s-band")).toHaveCount(0)
  await expect(page.locator("footer #sprint")).toHaveCount(0)
  await expect(page.locator("#engagement #sprint")).toContainText(
    "AI Discovery Sprint",
  )
})

test("mobile reviews show one card at a time with carousel controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/#reviews")
  const track = page.locator("#review-slides")
  const review = track.locator("figure")
  const width = await track.evaluate((node) => node.clientWidth)
  expect(
    Math.abs((await review.first().boundingBox())!.width - width),
  ).toBeLessThan(2)
  const controls = page.getByRole("group", { name: "Review slides" })
  await expect(controls).toContainText("1 / 6")
  await controls.getByRole("button", { name: "Next review" }).click()
  await expect(controls).toContainText("2 / 6")
  await expect(review.nth(1)).toBeInViewport({ ratio: 0.95 })
  await controls.getByRole("button", { name: "Previous review" }).click()
  await expect(controls).toContainText("1 / 6")
  await expect(
    page.getByRole("link", { name: "View all reviews" }),
  ).toHaveAttribute("href", "/reviews")
})

test("AI Chatbots service has working examples, FAQ and consultation links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  // AI Chatbots is not in the API menu, so open its page directly.
  await page.goto("/services/ai-agents/ai-chatbots")
  await expect(page).toHaveTitle(/AI Chatbot Development/)
  const examples = page.getByRole("group", {
    name: "Choose a chatbot scenario",
  })
  const handoff = examples.getByRole("button", { name: "Human handoff" })
  await handoff.focus()
  await page.keyboard.press("Enter")
  await expect(handoff).toHaveAttribute("aria-pressed", "true")
  await expect(
    page.getByText("Conversation context ready for support"),
  ).toBeVisible()
  await page.getByRole("link", { name: "See what's included" }).click()
  await expect(page).toHaveURL(/#features$/)
  const question = page.getByText("What happens when the chatbot is unsure?")
  await question.click()
  await expect(question.locator("..")).toHaveAttribute("open", "")
  await expect(
    page.getByRole("link", { name: "View the case study" }),
  ).toHaveAttribute("href", "/case-studies/velora")

  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }

  await page.getByRole("link", { name: "Discuss your chatbot" }).click()
  await expect(page).toHaveURL(/\/#contact$/)
})

test("AI chatbots service page sections, anchors and responsive layout", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/services/ai-agents/ai-chatbots")
    await expect(page.locator("h1")).toHaveCount(1)
    await expect(page).toHaveTitle(/AI Chatbot Development/)
    for (const id of [
      "use-cases",
      "features",
      "how-it-works",
      "integrations",
      "process",
      "pricing",
      "faq",
    ]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1)
    }
    const dead = await page
      .locator('main a[href^="#"]')
      .evaluateAll((links) =>
        links
          .map((link) => link.getAttribute("href")!.slice(1))
          .filter((id) => !document.getElementById(id)),
      )
    expect(dead).toEqual([])
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(0)
  }
  await page.getByRole("button", { name: "Appointments", exact: true }).click()
  await expect(
    page.getByText("Slot checked against the live calendar"),
  ).toBeVisible()
  await page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link", { name: "Pricing" })
    .click()
  await expect(page).toHaveURL(/#pricing$/)
  await expect(
    page.getByRole("heading", { name: "Start small or go straight to launch" }),
  ).toBeInViewport()
  expect(errors).toEqual([])
})

test("dynamic routes and API route handlers", async ({ page, request }) => {
  const caseStudies = await request.get("/case-studies")
  expect(caseStudies.status()).toBe(200)
  await page.goto("/case-studies")
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
  await page
    .getByRole("main")
    .getByRole("link", { name: /^Velora Commerce:/ })
    .click()
  await expect(page).toHaveURL(/\/case-studies\/velora$/)

  // Only published slugs are built.
  for (const path of [
    "/services/not-a-service",
    "/case-studies/not-a-study",
    "/locations/london",
  ]) {
    expect((await request.get(path)).status()).toBe(404)
  }

  // Chat answers from the site assistant and validates input.
  const chat = await request.post("/api/chat", {
    data: { message: "How much does a project cost?" },
  })
  expect(chat.ok()).toBe(true)
  expect((await chat.json()).reply.text).toContain("Pricing")
  expect(
    (await request.post("/api/chat", { data: { message: "" } })).status(),
  ).toBe(400)

  // The revalidation webhook never runs without the configured secret.
  const revalidate = await request.post("/api/revalidate", {
    headers: { authorization: "Bearer wrong-secret" },
    data: { tags: ["bootstrap"] },
  })
  expect([401, 503]).toContain(revalidate.status())
  expect((await revalidate.json()).revalidated).toBe(false)
})

test("the header menu starts with Home and fits narrow desktops", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/company")
  const nav = page.getByRole("navigation", { name: "Main" })
  const items = nav.locator(":scope > ul > li > :is(a, button, .mt)")
  await expect(items.first()).toHaveText("Home")
  await expect(items.nth(1)).toHaveText(/Services/)
  await nav.getByRole("link", { name: "Home", exact: true }).click()
  await expect(page).toHaveURL(/\/$/, { timeout: 15_000 })

  for (const width of [1280, 1180, 1100, 1024, 960, 901]) {
    await page.setViewportSize({ width, height: 800 })
    const layout = await page.evaluate(() => {
      const box = (selector: string) =>
        document.querySelector(selector)!.getBoundingClientRect()
      const logo = box("header .logo img")
      const menu = box("#nav > ul")
      const actions = box("header .hcta")
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        logo: logo.width,
        overlap: logo.right > menu.left || menu.right > actions.left,
        // Every menu item stays on one line.
        wrapped: [
          ...document.querySelectorAll(
            "#nav > ul > li > :is(a, button), #nav > ul > li > .mt > *",
          ),
        ].some((item) => item.getBoundingClientRect().height > 40),
      }
    })
    expect(layout, `${width}px`).toEqual({
      overflow: false,
      logo: expect.any(Number),
      overlap: false,
      wrapped: false,
    })
    expect(layout.logo, `${width}px logo`).toBeGreaterThanOrEqual(120)
  }
})

test("Services and Solutions open their pages; the arrow opens the menu", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  const nav = page.getByRole("navigation", { name: "Main", exact: true })
  const services = nav.getByRole("link", { name: "Services", exact: true })
  const arrow = page.getByRole("button", { name: "Services menu" })

  // Hovering the name still opens the menu; clicking it opens the page.
  await services.hover()
  await expect(arrow).toHaveAttribute("aria-expanded", "true")
  await services.click()
  await expect(page).toHaveURL(/\/services$/)
  await expect(arrow).toHaveAttribute("aria-expanded", "false")
  await expect(services).toHaveAttribute("aria-current", "page")
  await nav.getByRole("link", { name: "Solutions", exact: true }).click()
  await expect(page).toHaveURL(/\/solutions$/)

  // The arrow opens the menu from the keyboard.
  await arrow.focus()
  await page.keyboard.press("Enter")
  await expect(arrow).toHaveAttribute("aria-expanded", "true")
  await page.keyboard.press("Escape")
  await expect(arrow).toHaveAttribute("aria-expanded", "false")

  // In the drawer the name opens the page and the arrow opens the list.
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  await page.getByRole("button", { name: "Menu" }).click()
  await arrow.click()
  await expect(arrow).toHaveAttribute("aria-expanded", "true")
  await expect(page.locator("#panel-services")).toBeVisible()
  const box = await arrow.boundingBox()
  expect(box!.width).toBeGreaterThanOrEqual(44)
  expect(box!.height).toBeGreaterThanOrEqual(44)
  // A tap on the other name, with this list open, still lands on it.
  await nav.getByRole("link", { name: "Solutions", exact: true }).click()
  await expect(page).toHaveURL(/\/solutions$/)
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  )
  expect(errors).toEqual([])
})

test("old Work URLs move to the case studies", async ({ request }) => {
  for (const from of ["/work", "/work/qa-store"]) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect(response.status(), from).toBe(308)
    const locations = response
      .headersArray()
      .filter(({ name }) => name.toLowerCase() === "location")
      .map(({ value }) => new URL(value, "http://site.test").pathname)
    expect(new Set(locations), from).toEqual(new Set(["/case-studies"]))
  }
})

test("the homepage has no portfolio section and answers buyers' questions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  await expect(page.locator("#work")).toHaveCount(0)
  await expect(page.getByText("Selected work", { exact: true })).toHaveCount(0)
  await expect(
    page.getByRole("heading", {
      level: 2,
      name: "AI, web and mobile app development under one roof",
    }),
  ).toBeVisible()
  await expect(page.locator(".faq-l details")).toHaveCount(11)
  const data = await page
    .locator("script[type='application/ld+json']")
    .allTextContents()
  const faq = data.find((text) => text.includes('"FAQPage"'))
  if (faq) expect(faq).toContain("What services does Exprovia offer?")
  // The footer names both locations.
  await expect(page.locator("footer")).toContainText("Rajshahi Hi-Tech Park")
})

test("the trust row shows client logos at an even, readable size", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    const row = page.getByRole("region", { name: "Trusted by", exact: true })
    // Each logo once for screen readers; the copy that loops is hidden.
    const named = row.locator("span:not([aria-hidden]) img")
    const count = await named.count()
    expect(count).toBeGreaterThan(0)
    await expect(row.locator("span[aria-hidden] img")).toHaveCount(count)
    for (const alt of await named.evaluateAll((images) =>
      images.map((image) => image.getAttribute("alt")),
    ))
      expect(alt?.trim()).toBeTruthy()
    // Every picture loads, and none is too large or too small to read. A very
    // wide wordmark may pass the usual width to stay readable.
    const sizes = await named.evaluateAll((images) =>
      (images as HTMLImageElement[]).map((image) => ({
        loaded: image.complete && image.naturalWidth > 0,
        width: image.getBoundingClientRect().width,
        height: image.getBoundingClientRect().height,
      })),
    )
    for (const size of sizes) {
      expect(size.height).toBeGreaterThanOrEqual(11)
      expect(size.height).toBeLessThanOrEqual(60)
      expect(size.width).toBeLessThanOrEqual(320)
    }
    await named.last().scrollIntoViewIfNeeded()
    await expect
      .poll(() =>
        named.evaluateAll((images) =>
          (images as HTMLImageElement[]).every(
            (image) => image.complete && image.naturalWidth > 0,
          ),
        ),
      )
      .toBe(true)
  }
})

test("the technology section shows every group with working logos", async ({
  page,
}) => {
  await page.goto("/")
  const section = page.getByRole("region", {
    name: "The technology behind our work",
  })
  await section.scrollIntoViewIfNeeded()
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    "AI and automation",
    "Web and design",
    "Back-end",
    "Databases",
    "Cloud and DevOps",
    "Mobile and desktop",
  ])
  await expect(section.getByRole("listitem")).toHaveCount(53)
  // Every brand logo is a real file that loads.
  const logos = section.locator("li img")
  await expect(logos).toHaveCount(47)
  await expect
    .poll(() =>
      logos.evaluateAll(
        (images) =>
          (images as HTMLImageElement[]).filter(
            (image) => !image.complete || image.naturalWidth === 0,
          ).length,
      ),
    )
    .toBe(0)
})

test("home solutions, case studies and insights move as designed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/")
  // Solutions: every row links to its page; pointing at a row shows it on
  // the stage beside the list.
  const solutions = page.locator("#solutions")
  const rows = solutions.locator("li")
  const count = await rows.count()
  expect(count).toBeGreaterThan(0)
  expect(count).toBeLessThanOrEqual(6)
  for (const href of await solutions
    .locator("li a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href"))))
    expect(href).toMatch(/^\/solutions\/[a-z0-9-]+$/)
  await expect(
    solutions.getByRole("link", { name: "View all solutions" }),
  ).toHaveAttribute("href", "/solutions")
  if (count > 1) {
    await rows.nth(1).hover()
    await expect(rows.nth(1)).toHaveAttribute("data-active")
    await expect(solutions.locator("[aria-hidden] [class*=count]")).toHaveText(
      /^02 \/ /,
    )
    // With motion allowed it moves on by itself, but not while the pointer
    // is on it. (The suite runs with reduced motion, which keeps it still.)
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.waitForTimeout(5600)
    await expect(rows.nth(1)).toHaveAttribute("data-active")
    await page.mouse.move(4, 4)
    await expect(rows.nth(2 % count)).toHaveAttribute("data-active", {
      timeout: 7000,
    })
    await page.emulateMedia({ reducedMotion: "reduce" })
  }
  // Case studies: the panels stick under the header as they stack.
  await expect(page.locator("#case-studies article").first()).toHaveCSS(
    "position",
    "sticky",
  )
  // Insights: three cards in view, and a button moves the row on. It goes
  // round: after the last card it slides on to the first, never back.
  const rail = page.getByRole("group", { name: "Insights" })
  const articles = await rail.locator("[data-real] article").count()
  if (articles > 3) {
    await rail.scrollIntoViewIfNeeded()
    await rail.hover()
    const left = () => rail.evaluate((element) => element.scrollLeft)
    const start = await left()
    const next = page.getByRole("button", { name: "Next articles" })
    await next.click()
    await expect.poll(left).toBeGreaterThan(start)
    for (let step = 1; step < articles; step++) {
      await page.waitForTimeout(700)
      await next.click()
    }
    await expect.poll(left).toBeCloseTo(start, -1)
    // The copies before and after the real cards are out of reach.
    await expect(rail.locator("[data-copy]")).toHaveAttribute("inert", "")
  }

  // Phones: solutions and case studies are rows to swipe.
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")
  for (const list of ["#solutions ul", "#case-studies [role=region]"]) {
    const row = page.locator(list).first()
    await row.scrollIntoViewIfNeeded()
    expect(
      await row.evaluate(
        (element) => element.scrollWidth > element.clientWidth,
      ),
      list,
    ).toBe(true)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  )
})
