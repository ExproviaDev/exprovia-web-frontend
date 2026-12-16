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
