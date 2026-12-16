import { LeadCaptureForm } from "@/components/widgets/LeadCaptureForm"
import { site } from "@/config/site"

export function ContactSection() {
  return (
    <section className={"sec s-con"} id={"contact"} aria-labelledby={"h-con"}>
      <div className={"blob b-p"} />
      <div className={"blob b-s"} />
      <div className={"wrap con"}>
        <div className={"con-t"} data-reveal="rise">
          <span className={"kick"}>{"Contact us"}</span>
          <h2 id={"h-con"}>{"Tell us what you want to build."}</h2>
          <p>
            {
              "Book a free 30 minute consultation. You leave with clear, practical next steps, whether you work with us or not."
            }
          </p>
          <ul className={"con-l"}>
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
              {"Response within one business day"}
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
              {"NDA available on request"}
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
              {"No obligation and no hard sell"}
            </li>
          </ul>
        </div>
        <LeadCaptureForm email={site.email} />
      </div>
    </section>
  )
}
