/**
 * True for a full http(s) URL, such as an image uploaded through the
 * dashboard. next/image only optimizes images from this site, so a remote
 * image is passed through unoptimized instead of failing.
 */
export const isRemote = (src: string) => /^https?:\/\//i.test(src)

/** Uploads in the dashboard's Cloudinary account, before any transformation. */
const cloudinaryUpload =
  /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/i

/**
 * A dashboard upload at the size its box needs. Cloudinary scales the photo
 * down to `width` pixels (never up), and sends WebP or AVIF at an automatic
 * quality, so a card loads a light, sharp copy and a page hero a large one,
 * both from the same upload. Pass about twice the box's widest CSS width,
 * for sharp screens. SVGs and other URLs are returned unchanged.
 */
export function sizedImage(src: string, width: number) {
  const match = cloudinaryUpload.exec(src)
  if (!match || /\.svg(\?|$)/i.test(match[2])) return src
  return `${match[1]}c_limit,w_${Math.round(width)},f_auto,q_auto/${match[2]}`
}
