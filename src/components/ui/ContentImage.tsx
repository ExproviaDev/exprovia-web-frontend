import Image from "next/image"
import { isRemote } from "@/utils/image"

/**
 * A picture uploaded in the dashboard, filling its (positioned) box. A
 * remote image is shown as it is; next/image only optimizes local ones.
 * Size and fit come from the caller's class.
 */
export function ContentImage({
  src,
  sizes,
  alt = "",
  className,
  preload,
}: {
  src: string
  sizes: string
  alt?: string
  className?: string
  preload?: boolean
}) {
  return (
    <Image
      fill
      src={src}
      alt={alt}
      sizes={sizes}
      preload={preload}
      unoptimized={isRemote(src)}
      className={className}
    />
  )
}
