import Image from "next/image"
import { isRemote, sizedImage } from "@/utils/image"

/**
 * A picture uploaded in the dashboard, filling its (positioned) box. A
 * remote image is loaded at `maxWidth` pixels (see sizedImage); next/image
 * only optimizes local ones. Size and fit come from the caller's class.
 */
export function ContentImage({
  src,
  sizes,
  maxWidth,
  alt = "",
  className,
  preload,
}: {
  src: string
  sizes: string
  /** About twice the box's widest CSS width. */
  maxWidth: number
  alt?: string
  className?: string
  preload?: boolean
}) {
  return (
    <Image
      fill
      src={sizedImage(src, maxWidth)}
      alt={alt}
      sizes={sizes}
      preload={preload}
      unoptimized={isRemote(src)}
      className={className}
    />
  )
}
