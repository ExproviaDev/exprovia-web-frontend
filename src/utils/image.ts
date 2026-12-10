/**
 * True for a full http(s) URL, such as an image uploaded through the
 * dashboard. next/image only optimizes images from this site, so a remote
 * image is passed through unoptimized instead of failing.
 */
export const isRemote = (src: string) => /^https?:\/\//i.test(src)
