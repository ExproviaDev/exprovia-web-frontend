import Link from "next/link"
import { anchors, paths } from "@/config/routes"

export function IndustriesSection() {
  return (
    <section
      className={"sec s-ind"}
      id={"industries"}
      aria-labelledby={"h-ind"}
    >
      <div className={"blob b-p"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Industries"}</span>
            <h2 id={"h-ind"}>{"Built for how your industry works"}</h2>
          </div>
        </div>
        <div className={"g4"} data-reveal-group>
          <Link
            className={"ind glass c-p"}
            data-reveal="fade"
            href={paths.solution("ecommerce-retail")}
          >
            <b>{"E-commerce & Retail"}</b>
            <span>
              {
                "Shopping assistants, smart search, order tracking and returns help for WooCommerce and Shopify stores."
              }
            </span>
            <em>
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
            </em>
          </Link>
          <Link
            className={"ind glass c-s"}
            data-reveal="fade"
            href={paths.solution("real-estate-hospitality")}
          >
            <b>{"Real Estate & Hospitality"}</b>
            <span>
              {
                "Inquiry and voice agents that answer calls, qualify buyers and book viewings or stays around the clock."
              }
            </span>
            <em>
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
            </em>
          </Link>
          <Link
            className={"ind glass c-t"}
            data-reveal="fade"
            href={paths.solution("education-edtech")}
          >
            <b>{"Education & EdTech"}</b>
            <span>
              {
                "Exam platforms, learning portals and tutoring assistants that scale to thousands of students."
              }
            </span>
            <em>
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
            </em>
          </Link>
          <Link
            className={"ind glass c-p"}
            data-reveal="fade"
            href={paths.solution("professional-services")}
          >
            <b>{"Professional Services"}</b>
            <span>
              {
                "Client portals, intake automation and document AI for accounting, legal and consulting firms."
              }
            </span>
            <em>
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
            </em>
          </Link>
          <Link
            className={"ind glass c-s"}
            data-reveal="fade"
            href={paths.solution("home-field-services")}
          >
            <b>{"Home & Field Services"}</b>
            <span>
              {
                "Scheduling, dispatch, quoting and on-site invoicing apps for teams that work on the road."
              }
            </span>
            <em>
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
            </em>
          </Link>
          <Link
            className={"ind glass c-t"}
            data-reveal="fade"
            href={paths.solution("finance-fintech")}
          >
            <b>{"Finance & Fintech"}</b>
            <span>
              {
                "Reporting, analysis and compliance helpers that keep sensitive data secure and auditable."
              }
            </span>
            <em>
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
            </em>
          </Link>
          <Link
            className={"ind glass c-p"}
            data-reveal="fade"
            href={paths.solution("saas-startups")}
          >
            <b>{"SaaS & Startups"}</b>
            <span>
              {
                "AI MVPs and product features built fast, on architecture that can scale with your users."
              }
            </span>
            <em>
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
            </em>
          </Link>
          <Link
            className={"ind glass c-s x"}
            data-reveal="fade"
            href={anchors.contact}
          >
            <b>{"Not listed?"}</b>
            <span>
              {
                "Tell us about your business. If there is repetitive work, there is usually a smart way to automate it."
              }
            </span>
            <em>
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
            </em>
          </Link>
        </div>
      </div>
    </section>
  )
}
