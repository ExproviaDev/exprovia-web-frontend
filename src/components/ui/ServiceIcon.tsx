import "server-only"
import Image from "next/image"
import { createElement } from "react"
import { iconFor, lucideIconName, type IconName } from "./iconNames"

export type { IconName }

/**
 * An icon by name: a react-icons/lu export name such as "LuShoppingCart", or
 * a legacy name such as "cart". A missing or unknown name draws `iconUrl`
 * when there is one, otherwise the default icon. It takes the text colour,
 * like the rest of the site's line icons.
 *
 * Server Components only: drawing any name needs every Lucide icon, which
 * must not reach the browser. Pass a Client Component the rendered icon
 * (`icon={<ServiceIcon name={name} />}`) instead.
 */
export function ServiceIcon({
  name,
  iconUrl,
  size = 22,
  strokeWidth = 1.7,
}: {
  name: IconName | null | undefined
  /** Legacy picture of the icon (solutions), for when `name` is unknown. */
  iconUrl?: string
  size?: number
  /** Lucide draws at 2; the site's icons use a lighter 1.7. */
  strokeWidth?: number
}) {
  if (iconUrl && !lucideIconName(name))
    return (
      <Image
        src={iconUrl}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        unoptimized
      />
    )
  // The icon is looked up, not created here, so render it with createElement.
  return createElement(iconFor(name), {
    "aria-hidden": true,
    size,
    strokeWidth,
  })
}
