import { LeadCaptureForm } from "@/components/widgets/LeadCaptureForm"
import { site } from "@/config/site"
import { getLeadFormOptions } from "@/services/leadForm"

export async function ContactSection() {
  const leadFormOptions = await getLeadFormOptions()
  return (
    <section className={"sec s-con"} id={"contact"} aria-labelledby={"h-con"}>
      <div className={"blob b-p"} />
      <div className={"blob b-s"} />
      <div className={"wrap con"}>
        <div className={"con-t"} data-reveal="rise">
          <span className={"kick"}>{"Let’s talk"}</span>
          <h2 id={"h-con"}>{"Tell us what slows your business down."}</h2>
          <p>
            {
              "A free 30-minute call. You leave with ideas you can use, whether you hire us or not."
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
              {"Reply within one business day"}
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
              {"Your idea stays confidential"}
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
              {"No pressure, no hard sell"}
            </li>
          </ul>
        </div>
        <LeadCaptureForm email={site.email} options={leadFormOptions} />
      </div>
    </section>
  )
}
