import Image from "next/image"
import { WorkwisePreview } from "./WorkwisePreview"
import Link from "next/link"
import { pages } from "@/config/routes"

export function CaseStudySpotlightSection() {
  return (
    <section
      className={"sec s-spot"}
      id={"spotlight"}
      aria-labelledby={"h-spot"}
    >
      <div className={"blob b-t"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Case study spotlight"}</span>
            <h2 id={"h-spot"}>
              {"How Workwise replaced spreadsheets with an AI-ready HR system"}
            </h2>
          </div>
        </div>
        <div className={"spot"}>
          <div className={"spot-v glass"} data-reveal="fade">
            <WorkwisePreview />
            <div className={"arch"} aria-label="Workwise architecture">
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/nextdotjs.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"Next.js"}
              </span>
              <em>{"→"}</em>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/nestjs.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"NestJS"}
              </span>
              <em>{"→"}</em>
              <span className={"ai"}>{"AI assistant"}</span>
              <em>{"→"}</em>
              <span className={"tech"}>
                <Image
                  unoptimized
                  src={"/icons/postgresql.svg"}
                  alt={""}
                  width={"20"}
                  height={"20"}
                  loading={"lazy"}
                />
                {"PostgreSQL"}
              </span>
            </div>
          </div>
          <div className={"spot-t"} data-reveal="rise">
            <h3>{"Workwise HR & workforce platform"}</h3>
            <div className={"blk glass"}>
              <h4>{"The challenge"}</h4>
              <p>
                {
                  "Attendance, leave and payroll lived in five separate spreadsheets. Every leave request and overtime claim went through email, and payroll took three full days of checking each month."
                }
              </p>
            </div>
            <div className={"blk glass"}>
              <h4>{"Our solution"}</h4>
              <p>
                {
                  "One web platform for HR, managers and staff, with automated approval flows, live attendance tracking and an AI assistant that answers policy questions in plain language."
                }
              </p>
            </div>
            <div className={"res"}>
              <div className={"glass c-p"}>
                <b>{"80%"}</b>
                <span>{"less manual data entry"}</span>
              </div>
              <div className={"glass c-s"}>
                <b>{"4 hrs"}</b>
                <span>{"payroll prep, down from 3 days"}</span>
              </div>
              <div className={"glass c-t"}>
                <b>{"100%"}</b>
                <span>{"approvals tracked"}</span>
              </div>
            </div>
            <Link className={"btn pri"} href={pages.caseStudies}>
              {"Browse case studies"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
