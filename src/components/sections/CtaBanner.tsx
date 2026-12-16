import Link from "next/link"
import { anchors } from "@/config/routes"

export function CtaBanner() {
  return (
    <section className={"sec s-band"} id={"sprint"} aria-labelledby={"h-band"}>
      <div className={"wrap"}>
        <div className={"band"} data-reveal="fade">
          <div className={"band-vid"} aria-hidden="true" />
          <div className={"band-in"} data-reveal="fade">
            <div>
              <span className={"kick"}>{"AI Discovery Sprint"}</span>
              <h2 id={"h-band"}>
                {
                  "Not sure where AI fits in your business? Find out in 10 days."
                }
              </h2>
              <p>
                {
                  "A prioritized use case map, a working prototype and a costed implementation roadmap. Fixed price from $1,500."
                }
              </p>
              <ul className={"band-l"} data-reveal="fade">
                <li>
                  <svg
                    width={"16"}
                    height={"16"}
                    viewBox={"0 0 24 24"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeWidth={"2.6"}
                    aria-hidden={"true"}
                  >
                    <path d={"M5 12l5 5L20 7"} />
                  </svg>
                  {"Use case map"}
                </li>
                <li>
                  <svg
                    width={"16"}
                    height={"16"}
                    viewBox={"0 0 24 24"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeWidth={"2.6"}
                    aria-hidden={"true"}
                  >
                    <path d={"M5 12l5 5L20 7"} />
                  </svg>
                  {"Working prototype"}
                </li>
                <li>
                  <svg
                    width={"16"}
                    height={"16"}
                    viewBox={"0 0 24 24"}
                    fill={"none"}
                    stroke={"currentColor"}
                    strokeWidth={"2.6"}
                    aria-hidden={"true"}
                  >
                    <path d={"M5 12l5 5L20 7"} />
                  </svg>
                  {"Costed roadmap"}
                </li>
              </ul>
            </div>
            <Link className={"btn inv lg"} href={anchors.contact}>
              {"Book a Discovery Sprint"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
