import Image from "next/image"
import { isRemote } from "@/utils/image"
import { BackgroundVideo } from "@/components/ui/BackgroundVideo"
import { media } from "@/config/media"
import type { Project } from "@/types/api.types"

/** Device mockups and media at the top of a project card (`.case`). */

function WorkwiseMockup() {
  return (
    <div className={"laptop"} aria-hidden={"true"}>
      <div className={"scr"}>
        <div className={"ui-side"}>
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className={"ui-main"}>
          <div className={"ui-row"}>
            <div className={"ui-s"}>
              <b>{"Headcount 248"}</b>
              <i />
            </div>
            <div className={"ui-s"}>
              <b>{"Present 231"}</b>
              <i />
            </div>
            <div className={"ui-s"}>
              <b>{"On leave 17"}</b>
              <i />
            </div>
          </div>
          <div className={"ui-row f"}>
            <div className={"ui-c"}>
              {["38%", "60%", "50%", "78%", "62%", "86%", "72%", "94%"].map(
                (height, index) => (
                  <span key={index} style={{ height }} />
                ),
              )}
            </div>
            <div className={"ui-l side"}>
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
      </div>
      <div className={"base"} />
    </div>
  )
}

function FixflowMockup() {
  return (
    <>
      <div className={"phone"} aria-hidden={"true"}>
        <div className={"pscr"}>
          <div className={"ui-t"}>
            {"Today’s jobs "}
            <em>{"6"}</em>
          </div>
          <div className={"job hot"}>
            <b>{"AC repair · 9:30"}</b>
            <i />
          </div>
          <div className={"job"}>
            <b>{"Boiler check · 11:00"}</b>
            <i />
          </div>
          <div className={"job"}>
            <b>{"Install · 14:00"}</b>
            <i />
          </div>
          <div className={"job"}>
            <b>{"Quote visit · 16:30"}</b>
            <i />
          </div>
        </div>
      </div>
      <div className={"phone p2"} aria-hidden={"true"}>
        <div className={"pscr"}>
          <div className={"ui-t"}>{"Route"}</div>
          <div className={"map"} />
          <div className={"job"}>
            <b>{"Next stop · 2.4 km"}</b>
            <i />
          </div>
        </div>
      </div>
    </>
  )
}

function ExamlyMockup() {
  return (
    <div className={"laptop"} aria-hidden={"true"}>
      <div className={"scr"}>
        <div className={"ui-main w"}>
          <div className={"ui-t"}>
            {"Question 12 of 40 "}
            <em>{"18:42 left"}</em>
          </div>
          <div className={"ui-l"}>
            <i />
            <i />
          </div>
          <div className={"opt"}>{"A. Photosynthesis"}</div>
          <div className={"opt sel"}>{"B. Cellular respiration"}</div>
          <div className={"opt"}>{"C. Fermentation"}</div>
          <div className={"opt"}>{"D. Osmosis"}</div>
        </div>
      </div>
      <div className={"base"} />
    </div>
  )
}

const mockups = {
  workwise: WorkwiseMockup,
  fixflow: FixflowMockup,
  examly: ExamlyMockup,
}

export function ProjectStage({ project }: { project: Project }) {
  const { visual, overlay, tone } = project
  const caption = (
    <div className={"ov glass"}>
      <b>{overlay.title}</b>
      <span>{overlay.text}</span>
    </div>
  )

  if (visual.kind === "mockup") {
    const Mockup = mockups[visual.mockup]
    return (
      <div className={`stage st-${tone}`}>
        <Mockup />
        {caption}
      </div>
    )
  }

  return (
    <div className={"stage photo"}>
      {visual.kind === "image" ? (
        <Image
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
          src={visual.src}
          alt={visual.alt}
          loading={"lazy"}
          unoptimized={isRemote(visual.src)}
        />
      ) : (
        <BackgroundVideo media={media.featuredWork} />
      )}
      {caption}
    </div>
  )
}
