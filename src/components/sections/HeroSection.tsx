import Link from "next/link"
import { anchors } from "@/config/routes"
import { BackgroundVideo } from "@/components/ui/BackgroundVideo"
import { media } from "@/config/media"
import { ApprovalButton } from "@/components/widgets/ApprovalButton"

import type { BootstrapResponse } from "@/types/api.types"
import { StatsCounter } from "./StatsCounter"

export function HeroSection({
  homepage,
}: {
  homepage: BootstrapResponse["homepage"]
}) {
  const actions = homepage.hero_actions
  const mainStat = homepage.hero_stats[0]
  return (
    <section className={"hero"} id={"top"} aria-label={"Introduction"}>
      <div className={"blob b-p"} />
      <div className={"blob b-s"} />
      <div className={"blob b-t"} />
      <div className={"wrap"}>
        <div className={"bento"}>
          <div className={"bt glass bt-main"}>
            <span className={"kick"}>{"AI software development company"}</span>
            <h1>{homepage.hero_title}</h1>
            <p className={"sub"}>{homepage.hero_subtitle}</p>
            {actions && (
              <div className={"ctas"}>
                <Link className={"btn pri lg"} href={actions.consultation.href}>
                  {actions.consultation.label}
                </Link>
                <Link className={"btn ghost lg"} href={actions.secondary.href}>
                  {actions.secondary.label}
                </Link>
              </div>
            )}
            {mainStat && (
              <div className={"proof"}>
                <div className={"avs"} aria-hidden={"true"}>
                  <span>{"M"}</span>
                  <span>{"C"}</span>
                  <span>{"A"}</span>
                </div>
                <div>
                  <strong>{mainStat.label}</strong>
                  {actions && (
                    <Link href={actions.reviews.href}>
                      {actions.reviews.label}
                    </Link>
                  )}
                </div>
              </div>
            )}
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
                  <b>{"Lead qualification agent"}</b>
                </div>
                <span className={"live"}>{"Live"}</span>
              </div>
              <div className={"msg u st"}>
                {"“We need online booking for our 3 clinics. Can you help?”"}
              </div>
              <div className={"msg a st"}>
                {"Budget, timeline and current tools confirmed. Lead marked "}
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
                {"Synced to CRM with 3 meeting slots offered"}
              </div>
              <div className={"appr st"}>
                <span>
                  {"Follow up email ready. "}
                  <em>{"Needs your approval"}</em>
                </span>
                <ApprovalButton />
              </div>
            </div>
          </div>
          <StatsCounter stats={homepage.hero_stats} />
          <div className={"bt bt-sp"}>
            <small>{"Start small"}</small>
            <b>{"A 10 day AI Discovery Sprint"}</b>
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
