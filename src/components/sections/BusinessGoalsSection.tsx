import Link from "next/link"
import { ContentImage } from "@/components/ui/ContentImage"
import { paths } from "@/config/routes"
import type { SolutionGroupWithSolutions } from "@/services/contentService"

/**
 * Homepage "Solutions by goal" section: the featured goal solution group
 * (GET /solutions?featured=true). Each card shows the picture uploaded in
 * the dashboard, or none. Hidden when the group has no solutions.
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
          {group.solutions.map(({ slug, name, summary, imageUrl }) => (
            <Link
              className="goal glass"
              href={paths.solution(slug)}
              key={slug}
              data-reveal="fade"
            >
              {imageUrl && (
                <div className="gimg">
                  <ContentImage
                    src={imageUrl}
                    sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
                    maxWidth={800}
                  />
                </div>
              )}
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
