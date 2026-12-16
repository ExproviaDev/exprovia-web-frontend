import { cache } from "react"

/** Server only: the size of a dashboard upload, read from Cloudinary. */

export type ImageSize = { width: number; height: number }

const cloudinaryUpload =
  /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/i

/** Uploads are versioned, so a size never changes: keep it once fetched. */
const lookup = (): RequestInit => ({
  cache: "force-cache",
  signal: AbortSignal.timeout(3000),
})

const positive = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value > 0

const sizeOf = (width: unknown, height: unknown): ImageSize | undefined =>
  positive(width) && positive(height)
    ? { width: width as number, height: height as number }
    : undefined

/** An SVG's size from its viewBox, else its width and height. */
function svgSize(svg: string) {
  const root = /<svg\b[^>]*>/i.exec(svg)?.[0] ?? ""
  const box = /\bviewBox\s*=\s*["']([^"']+)["']/i
    .exec(root)?.[1]
    .trim()
    .split(/[\s,]+/)
    .map(Number)
  if (box?.length === 4) return sizeOf(box[2], box[3])
  const length = (name: string) =>
    Number(new RegExp(`\\b${name}\\s*=\\s*["']([\\d.]+)`, "i").exec(root)?.[1])
  return sizeOf(length("width"), length("height"))
}

/**
 * The pixel size of a picture uploaded in the dashboard, so its frame can
 * take the picture's own shape: Cloudinary's info for a photo, the viewBox
 * of an SVG. Undefined for other URLs or when the lookup fails; the caller
 * then uses a default shape.
 */
export const getImageSize = cache(
  async (src: string): Promise<ImageSize | undefined> => {
    const match = cloudinaryUpload.exec(src)
    if (!match) return undefined
    try {
      if (/\.svg(\?|$)/i.test(match[2])) {
        const response = await fetch(src, lookup())
        return response.ok ? svgSize(await response.text()) : undefined
      }
      const response = await fetch(
        `${match[1]}fl_getinfo/${match[2]}`,
        lookup(),
      )
      if (!response.ok) return undefined
      const info = (await response.json()) as {
        input?: { width?: unknown; height?: unknown }
      }
      return sizeOf(info.input?.width, info.input?.height)
    } catch {
      return undefined
    }
  },
)
