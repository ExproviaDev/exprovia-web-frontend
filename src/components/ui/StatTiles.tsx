import type { ReactNode } from "react"
import { ServiceIcon, type IconName } from "@/components/ui/ServiceIcon"
import type { Tone } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./StatTiles.module.css"

export type StatTile = {
  value: ReactNode
  label: ReactNode
  icon: IconName
  /** The icon tile's colour; tiles take turns when it is left out. */
  tone?: Tone
}

const tones: readonly Tone[] = ["p", "t", "s"]

/**
 * The headline figures under a page hero: each one a glass tile with a
 * tinted icon, the number and a short label. Used on every page hero that
 * shows figures, so they all look the same.
 */
export function StatTiles({
  items,
  className,
}: {
  items: readonly StatTile[]
  className?: string
}) {
  if (!items.length) return null
  return (
    <dl className={cn(styles.tiles, className)}>
      {items.map(({ value, label, icon, tone }, index) => (
        <div
          key={index}
          className={cn("glass", styles.tile, `c-${tone ?? tones[index % 3]}`)}
        >
          <span className={styles.icon} aria-hidden="true">
            <ServiceIcon name={icon} size={20} />
          </span>
          <dt>{value}</dt>
          <dd>{label}</dd>
        </div>
      ))}
    </dl>
  )
}
