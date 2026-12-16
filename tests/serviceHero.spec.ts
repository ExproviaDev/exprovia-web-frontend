import { readFileSync } from "node:fs"
import { expect, test, type Page } from "@playwright/test"
import { servicePageSchema } from "../src/schemas/servicePage.schema"

// The fixture API gives two services hero media from the dashboard:
// AI Automation a video with a poster, Fixture service 1 a picture. Both
// reuse the AI Chatbots page, which also has a chat demo.
const videoPage = "/services/ai-agents/ai-automation"
const picturePage = "/services/ai-strategy-ops/fixture-service-1"

/** Answers the hero media's CDN requests with local files. */
async function serveMedia(page: Page) {
  const video = readFileSync("public/videos/home/ai_automation_web_720p60.mp4")
  const photo = readFileSync(
    "public/images/home/photo-1551434678-e076c223a692.jpg",
  )
  await page.route("https://res.cloudinary.com/fixture/**", (route) =>
    route.request().url().endsWith(".mp4")
      ? route.fulfill({ body: video, contentType: "video/mp4" })
      : route.fulfill({ body: photo, contentType: "image/jpeg" }),
  )
}

const minimalPage = {
  slug: "ai-automation",
  name: "AI Automation",
  title: "AI Automation",
  description: "Automation for growing teams.",
  cta: { label: "Book a call", href: "/#contact" },
  hero: { heading: "Automation that runs itself.", intro: "We build it." },
}
const parseHero = (hero: Record<string, unknown>) =>
  servicePageSchema.parse({
    ...minimalPage,
    hero: { ...minimalPage.hero, ...hero },
  }).hero

test("the service hero reads the dashboard's picture and video fields", () => {
  const video = parseHero({
    imageUrl: null,
    imageAlt: null,
    videoUrl: "https://res.cloudinary.com/x/video/upload/v1/hero.mp4",
    videoAlt: "A request moving between tools",
    videoPoster: null,
  })
  expect(video).toMatchObject({
    videoUrl: "https://res.cloudinary.com/x/video/upload/v1/hero.mp4",
    videoAlt: "A request moving between tools",
  })
  expect(video.imageUrl).toBeUndefined()
  expect(video.videoPoster).toBeUndefined()

  // Anything but an HTTPS link is dropped; the rest of the page still parses.
  for (const bad of [
    "http://cdn.test/a.mp4",
    "//cdn.test/a.mp4",
    "javascript:alert(1)",
    42,
  ]) {
    const hero = parseHero({ videoUrl: bad, imageUrl: bad, videoPoster: bad })
    expect(hero.videoUrl, String(bad)).toBeUndefined()
    expect(hero.imageUrl, String(bad)).toBeUndefined()
    expect(hero.videoPoster, String(bad)).toBeUndefined()
  }

  // An older backend sends none of the new keys.
  const old = parseHero({
    image: {
      src: "https://res.cloudinary.com/x/image/upload/v1/a.jpg",
      alt: "A",
    },
  })
  expect(old.image).toEqual({
    src: "https://res.cloudinary.com/x/image/upload/v1/a.jpg",
    alt: "A",
  })
  expect(old.videoUrl).toBeUndefined()
})

test("a service hero video plays muted and inline, with its poster", async ({
  page,
}) => {
  await serveMedia(page)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(videoPage)

  const hero = page.locator("section[aria-labelledby='service-title']")
  const video = hero.locator("video")
  await expect(video).toHaveCount(1)
  // The video takes the place of the chat demo.
  await expect(
    page.getByRole("group", { name: "Choose a chatbot scenario" }),
  ).toHaveCount(0)
  await expect(video).toHaveAttribute(
    "aria-label",
    "An automation moving a request between tools",
  )
  await expect(video).toHaveAttribute("preload", "metadata")
  await expect(video).toHaveAttribute("playsinline", "")
  await expect(video).toHaveAttribute("loop", "")
  await expect(video).toHaveJSProperty("muted", true)
  await expect(video).toHaveAttribute(
    "poster",
    /\/upload\/c_limit,w_1300,f_auto,q_auto\/v1\/hero-poster\.jpg$/,
  )
  await expect(video).not.toHaveAttribute("controls")
  await expect
    .poll(() =>
      video.evaluate((element: HTMLVideoElement) => element.currentTime),
    )
    .toBeGreaterThan(0)

  // Same 4:3 frame as a picture, also on a narrow phone.
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    const box = (await video.boundingBox())!
    expect(box.width / box.height).toBeCloseTo(4 / 3, 1)
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
  expect(errors).toEqual([])
})

test("with reduced motion the hero video waits, with controls", async ({
  page,
}) => {
  await serveMedia(page)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto(videoPage)
  const video = page.locator("section[aria-labelledby='service-title'] video")
  await expect(video).toHaveAttribute("controls")
  await page.waitForTimeout(500)
  expect(
    await video.evaluate((element: HTMLVideoElement) => ({
      paused: element.paused,
      time: element.currentTime,
    })),
  ).toEqual({ paused: true, time: 0 })
})

test("a service hero shows the dashboard's picture with its alt text", async ({
  page,
}) => {
  await serveMedia(page)
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(picturePage)
    const hero = page.locator("section[aria-labelledby='service-title']")
    await expect(hero.locator("video")).toHaveCount(0)
    const picture = hero.getByRole("img", {
      name: "A team reviewing an automation dashboard",
    })
    await expect(picture).toHaveAttribute(
      "src",
      /\/upload\/c_limit,w_1300,f_auto,q_auto\/v1\/hero\.jpg$/,
    )
    await expect
      .poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width)
  }
})
