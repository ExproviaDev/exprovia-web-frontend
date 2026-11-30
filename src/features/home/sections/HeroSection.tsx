import Link from "next/link"
import { anchors } from "@/config/routes"
import { BackgroundVideo } from "@/components/media/BackgroundVideo"
import { media } from "@/data/media"
import { ApprovalButton } from "@/features/home/ApprovalButton"

export function HeroSection() {
  return (
    <section className={"hero"} id={"top"} aria-label={"Introduction"}>
      <div className={"blob b-p"} />
      <div className={"blob b-s"} />
      <div className={"blob b-t"} />
      <div className={"wrap"}>
        <div className={"bento"}>
          <div className={"bt glass bt-main"}>
            <span className={"kick"}>
              {"AI-Powered Software Development Agency"}
            </span>
            <h1>
              {
                "AI agents, automation & web systems that do the work for your business."
              }
            </h1>
            <p className={"sub"}>
              {
                "We design, build and run AI-powered websites, agents and integrations — from strategy to a live system your team trusts."
              }
            </p>
            <div className={"ctas"}>
              <Link className={"btn pri lg"} href={anchors.contact}>
                {"Book a free consultation"}
              </Link>
              <Link className={"btn ghost lg"} href={anchors.ai}>
                {"See our AI in action"}
              </Link>
            </div>
            <div className={"proof"}>
              <div className={"avs"} aria-hidden={"true"}>
                <span>{"M"}</span>
                <span>{"C"}</span>
                <span>{"A"}</span>
              </div>
              <div>
                <strong>{"4.9 ★ rating"}</strong>
                <Link href={anchors.reviews}>{"from 593+ client reviews"}</Link>
              </div>
            </div>
          </div>
          <div className={"bt bt-vid"}>
            <BackgroundVideo media={media.hero} />
            <span className={"vtag glass"}>
              {"Building live systems every week"}
            </span>
          </div>
          <div className={"bt glass bt-ag"}>
            <div className={"agent"}>
              <div className={"ag-top"}>
                <div>
                  <small>{"Example workflow"}</small>
                  <b>{"Lead Qualifier Agent"}</b>
                </div>
                <span className={"live"}>{"Live"}</span>
              </div>
              <div className={"msg u st"}>
                {"“We need online booking for our 3 clinics. Can you help?”"}
              </div>
              <div className={"msg a st"}>
                {"Asked about budget, timeline and tools. Lead marked "}
                <strong>{"qualified"}</strong>
                {"."}
              </div>
              <div className={"ok st"}>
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
                {"Synced to CRM · 3 slots proposed"}
              </div>
              <div className={"appr st"}>
                <span>
                  {"Send follow-up? "}
                  <em>{"Needs approval"}</em>
                </span>
                <ApprovalButton />
              </div>
            </div>
          </div>
          <div className={"bt bt-st"}>
            <b>
              <span className={"count"} data-to={"593"}>
                {"593"}
              </span>
              {"+"}
            </b>
            <span>
              {
                "client reviews with a 4.9 ★ average, from projects across the UK, USA, Germany and Australia."
              }
            </span>
          </div>
          <div className={"bt bt-sp"}>
            <small>{"Start small"}</small>
            <b>{"AI Discovery Sprint in 10 days"}</b>
            <Link
              className={"round"}
              href={anchors.sprint}
              aria-label={"Learn about the AI Discovery Sprint"}
            >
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
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
