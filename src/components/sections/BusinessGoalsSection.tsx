import Image from "next/image"
import Link from "next/link"
import { paths } from "@/config/routes"
import type { SolutionGroupWithSolutions } from "@/services/contentService"

/**
 * Card photos. The API sends no image yet (imageUrl is null), so known goals
 * keep their photo and any other goal takes one from this list in turn.
 */
const photos: Readonly<Record<string, string>> = {
  "lead-generation": "/images/home/photo-1603195827187-459ab02554a0.jpg",
  "automate-customer-support":
    "/images/home/photo-1522071901873-411886a10004.jpg",
  "cut-manual-work": "/images/home/photo-1551434678-e076c223a692.jpg",
  "grow-online-sales": "/images/home/photo-1531545514256-b1400bc00f31.jpg",
  "launch-ai-product": "/images/home/photo-1629904869392-ae2a682d4d01.jpg",
  "modernize-legacy-systems": "/images/home/photo-1556761175-b413da4baf72.jpg",
}
const fallbackPhotos = Object.values(photos)

/**
 * Homepage "Solutions by goal" section: the featured "goal" solution group
 * (GET /solutions?featured=true). Hidden when the group has no solutions.
 */
export function BusinessGoalsSection({
  group,
}: {
  group: SolutionGroupWithSolutions | undefined
}) {
  if (!group || group.solutions.length === 0) return null
  return (
    <section className="sec s-goal" id="goals" aria-labelledby="h-goal">
      <div className="blob b-s" />
      <div className="wrap">
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">{group.label}</span>
            <h2 id="h-goal">{group.title}</h2>
          </div>
          <p className="lede">{group.intro}</p>
        </div>
        <div className="g3" data-reveal-group>
          {group.solutions.map(({ slug, name, summary }, index) => (
            <Link
              className="goal glass"
              href={paths.solution(slug)}
              key={slug}
              data-reveal="fade"
            >
              <div className="gimg">
                <Image
                  src={
                    photos[slug] ??
                    fallbackPhotos[index % fallbackPhotos.length]
                  }
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                />
              </div>
              <div className="gt">
                <b>{name}</b>
                <span>{summary}</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="more">
          <Link className="btn pri" href={paths.solutionGroup(group.anchor)}>
            Explore all solutions by goal
          </Link>
        </div>
      </div>
    </section>
  )
}
