import { expect, test } from "@playwright/test"

// src/components/ui/SmoothScroll.tsx: the eased wheel and in-page links.
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await page.goto("/")
})

const scrollY = (page: import("@playwright/test").Page) =>
  page.evaluate(() => Math.round(window.scrollY))

test("the wheel glides the page to where it was sent", async ({ page }) => {
  await page.mouse.move(700, 600)
  await page.mouse.wheel(0, 600)
  // Eased: part of the way at first, then all of it.
  await expect.poll(() => scrollY(page)).toBeGreaterThan(0)
  await expect.poll(() => scrollY(page)).toBe(600)
})

test("an open mega menu keeps the wheel from the page", async ({ page }) => {
  await page
    .getByRole("button", { name: /^Services/ })
    .first()
    .click()
  const box = await page.locator("#panel-services").boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.wheel(0, 400)
  await page.waitForTimeout(600)
  expect(await scrollY(page)).toBe(0)
})

test("in-page links glide there and move focus; top keeps the URL clean", async ({
  page,
}) => {
  const link = page.getByRole("link", { name: "Book a call" }).first()
  await link.focus()
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/#contact$/)
  await expect(page.locator("#contact")).toBeFocused()
  // It settles under the sticky header (scroll-padding-top: 100px).
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.round(
          document.getElementById("contact")!.getBoundingClientRect().top,
        ),
      ),
    )
    .toBe(100)

  await page.getByRole("link", { name: /Back to top/ }).click()
  await expect.poll(() => scrollY(page)).toBe(0)
  await expect(page).toHaveURL(/\/$/)
})
