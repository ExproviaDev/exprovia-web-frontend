import { ContentImage } from "@/components/ui/ContentImage"
import Link from "next/link"
import { pages } from "@/config/routes"
import type { FeaturedService } from "@/types/api.types"

const numberWords = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
]

/** "Six ways…" for six cards; the heading follows however many there are. */
function headingFor(count: number) {
  const word = numberWords[count] ?? String(count)
  return count === 1
    ? "One way we put AI to work in your business"
    : `${word} ways we put AI to work in your business`
}

export function ServicesGrid({ services }: { services: FeaturedService[] }) {
  if (!services.length) return null
  return (
    <section className={"sec s-svc"} id={"services"} aria-labelledby={"h-svc"}>
      <div className={"blob b-p"} />
      <div className={"blob b-t"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"What we build"}</span>
            <h2 id={"h-svc"}>{headingFor(services.length)}</h2>
          </div>
          <p className={"lede"}>
            {
              "From a single chatbot to a full AI-ready platform — pick one pillar or combine them."
            }
          </p>
        </div>
        <div className={"g3"} data-reveal-group>
          {services.map((service) => (
            <Link
              key={service.id}
              className={`svc glass c-${service.tone}`}
              data-reveal="fade"
              href={service.href}
            >
              {service.imageUrl && (
                <div className={"media"}>
                  <ContentImage
                    className={"art"}
                    src={service.imageUrl}
                    sizes="(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 30vw"
                  />
                </div>
              )}
              <div className={"svc-b"}>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className={"tags"}>
                  {service.features.map((feature) => (
                    <span key={feature}>{feature}</span>
                  ))}
                </div>
                <span className={"go"}>
                  {"Explore "}
                  <svg
                    width={"18"}
                    height={"18"}
                    viewBox={"0 0 24 24"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeWidth={"2"}
                    aria-hidden={"true"}
                  >
                    <path d={"M7 17L17 7M9 7h8v8"} />
                  </svg>
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className="more">
          <Link className="btn pri" href={pages.services}>
            Explore all services
          </Link>
        </div>
      </div>
    </section>
  )
}
