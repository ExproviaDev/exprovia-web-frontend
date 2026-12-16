import type { ReactNode } from "react"
import { getImageSize } from "@/services/imageSize"

/**
 * A frame in the shape of the picture it holds, so any upload shows whole
 * and edge to edge, whatever its proportions: wide, square or tall. A tall
 * picture is narrowed to stay under `maxHeight`. When the size is unknown
 * (not a dashboard upload, or the lookup failed), the class's aspect-ratio
 * applies and the picture covers it.
 */
export async function MediaFrame({
  shapeOf,
  className,
  maxHeight = 600,
  children,
}: {
  /** The picture whose shape the frame takes (for a video, its poster). */
  shapeOf?: string
  className?: string
  maxHeight?: number
  children: ReactNode
}) {
  const size = shapeOf ? await getImageSize(shapeOf) : undefined
  return (
    <figure
      className={className}
      style={
        size && {
          aspectRatio: `${size.width} / ${size.height}`,
          width: `min(100%, ${Math.round((maxHeight * size.width) / size.height)}px)`,
          marginInline: "auto",
        }
      }
    >
      {children}
    </figure>
  )
}
