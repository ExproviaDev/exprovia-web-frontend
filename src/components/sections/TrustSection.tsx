import Image from "next/image"
import type { TrustedLogo } from "@/types/api.types"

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
      <div className={"wrap"}>
        {label && <p>{label}</p>}
        <div className={"mq"}>
          <div className={"logos"}>
            {[...logos, ...logos].map((logo, i) => (
              <span
                key={`${i}-${logo.id}`}
                aria-hidden={i >= logos.length || undefined}
              >
                {logo.logo_url ? (
                  <Image
                    src={logo.logo_url}
                    alt={logo.company_name}
                    width={logo.width}
                    height={logo.height}
                    unoptimized={logo.logo_url.startsWith("https://")}
                  />
                ) : (
                  logo.company_name
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
