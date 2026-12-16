import { expect, test } from "@playwright/test"
import { sizedImage } from "../src/utils/image"

const upload =
  "https://res.cloudinary.com/demo/image/upload/v1797336306/Image_45.jpg"

test("dashboard uploads load at the size their box needs", () => {
  // Cloudinary scales the photo down (never up) and picks format and quality.
  expect(sizedImage(upload, 800)).toBe(
    "https://res.cloudinary.com/demo/image/upload/c_limit,w_800,f_auto,q_auto/v1797336306/Image_45.jpg",
  )
  // Vector art, other hosts and the site's own files stay as they are.
  const svg = "https://res.cloudinary.com/demo/image/upload/v1/art.svg"
  expect(sizedImage(svg, 800)).toBe(svg)
  expect(sizedImage("https://example.com/a.jpg", 800)).toBe(
    "https://example.com/a.jpg",
  )
  expect(sizedImage("/images/home/a.jpg", 800)).toBe("/images/home/a.jpg")
})

test("a hero frame reads the shape of its upload", async () => {
  const { getImageSize } = await import("../src/services/imageSize")
  const asked: string[] = []
  const realFetch = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input)
    asked.push(url)
    if (url.includes("gone")) return new Response("missing", { status: 404 })
    if (url.includes("/fl_getinfo/"))
      return Response.json({ input: { width: 1254, height: 1254 } })
    if (url.endsWith("art.svg"))
      return new Response('<svg xmlns="x" viewBox="0 0 1200 1000"><g/></svg>')
    if (url.endsWith("sized.svg"))
      return new Response('<svg width="800" height="840"></svg>')
    throw new Error("unexpected " + url)
  }) as typeof fetch
  try {
    // A photo: Cloudinary's info for the original upload.
    expect(await getImageSize(upload)).toEqual({ width: 1254, height: 1254 })
    expect(asked).toEqual([
      "https://res.cloudinary.com/demo/image/upload/fl_getinfo/v1797336306/Image_45.jpg",
    ])
    // An SVG: its viewBox, else its width and height.
    expect(
      await getImageSize(
        "https://res.cloudinary.com/demo/image/upload/v1/art.svg",
      ),
    ).toEqual({ width: 1200, height: 1000 })
    expect(
      await getImageSize(
        "https://res.cloudinary.com/demo/image/upload/v1/sized.svg",
      ),
    ).toEqual({ width: 800, height: 840 })
    // Unknown: the frame keeps its default shape.
    expect(
      await getImageSize(
        "https://res.cloudinary.com/demo/image/upload/v1/gone.png",
      ),
    ).toBeUndefined()
    expect(await getImageSize("https://example.com/a.jpg")).toBeUndefined()
    expect(await getImageSize("/images/home/a.jpg")).toBeUndefined()
    globalThis.fetch = (async () => {
      throw new Error("offline")
    }) as typeof fetch
    expect(
      await getImageSize(
        "https://res.cloudinary.com/demo/image/upload/v2/b.jpg",
      ),
    ).toBeUndefined()
  } finally {
    globalThis.fetch = realFetch
  }
})
