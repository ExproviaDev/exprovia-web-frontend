import Image from "next/image"
import type { CSSProperties } from "react"
import type { TrustedLogo } from "@/types/api.types"

/** The area, in px², a logo covers, so wide and square logos weigh alike. */
const LOGO_AREA = 3000
/** No logo shorter or taller than this, in px. */
const MIN_HEIGHT = 13
const MAX_HEIGHT = 42
/** No logo wider than this, in px, unless it would fall under MIN_HEIGHT. */
const MAX_WIDTH = 150
/** Seconds the row takes to pass one logo, so the speed stays even. */
const SECONDS_PER_LOGO = 3.5

/** The size a logo shows at on desktop; phones scale it down in CSS. */
function logoSize({ width, height }: TrustedLogo) {
  const ratio = width > 0 && height > 0 ? width / height : 3
  const h = Math.min(
    Math.max(Math.sqrt(LOGO_AREA / ratio), MIN_HEIGHT),
    MAX_HEIGHT,
  )
  const w = Math.min(h * ratio, Math.max(MAX_WIDTH, MIN_HEIGHT * ratio))
  return { width: Math.round(w), height: Math.round(w / ratio) }
}

/** Sets a figure such as "15 countries" in bold within the caption. */
function emphasiseCount(label: string) {
  const parts = label.split(/(\d+\+?\s+countries)/i)
  return parts.map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))
}

export function TrustSection({
  logos,
  label,
}: {
  logos: TrustedLogo[]
  label?: string
}) {
  if (!logos.length) return null
  return (
    <section className={"trust"} aria-label={"Trusted by"}>
      {label && (
        <div className={"trust-cap"}>
          <p>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="8.5" />
              <ellipse cx="12" cy="12" rx="3.6" ry="8.5" />
              <path d="M3.5 12h17" />
            </svg>
            <span>{emphasiseCount(label)}</span>
          </p>
        </div>
      )}
      <div className={"wrap"}>
        <div className={"mq"}>
          <div
            className={"logos"}
            style={
              {
                "--mq-duration": `${logos.length * SECONDS_PER_LOGO}s`,
              } as CSSProperties
            }
          >
            {[...logos, ...logos].map((logo, i) => {
              const size = logoSize(logo)
              return (
                <span
                  key={`${i}-${logo.id}`}
                  aria-hidden={i >= logos.length || undefined}
                >
                  {logo.logo_url ? (
                    <Image
                      src={logo.logo_url}
                      alt={i >= logos.length ? "" : logo.company_name}
                      width={size.width}
                      height={size.height}
                      style={
                        {
                          "--w": `${size.width}px`,
                          "--h": `${size.height}px`,
                        } as CSSProperties
                      }
                      // Small files; lazy loading would leave gaps as the
                      // row scrolls logos in from the clipped right edge.
                      loading="eager"
                      unoptimized={logo.logo_url.startsWith("https://")}
                    />
                  ) : (
                    logo.company_name
                  )}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
