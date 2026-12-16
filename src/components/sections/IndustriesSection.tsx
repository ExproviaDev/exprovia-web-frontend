import Link from "next/link"
import { anchors, paths } from "@/config/routes"
import type { SolutionGroupWithSolutions } from "@/services/contentService"

function ArrowIcon() {
  return (
    <em>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M7 17L17 7M9 7h8v8" />
      </svg>
    </em>
  )
}

/**
 * Homepage "Industries" section: the featured "industry" solution group
 * (GET /solutions?featured=true). Hidden when the group has no solutions.
 */
export function IndustriesSection({
  group,
}: {
  group: SolutionGroupWithSolutions | undefined
}) {
  if (!group || group.solutions.length === 0) return null
  return (
    <section className="sec s-ind" id="industries" aria-labelledby="h-ind">
      <div className="blob b-p" />
      <div className="wrap">
        <div className="sh" data-reveal="rise">
          <div>
            <span className="kick">{group.label}</span>
            <h2 id="h-ind">{group.title}</h2>
          </div>
        </div>
        <div className="g4" data-reveal-group>
          {group.solutions.map(({ slug, name, summary, tone }) => (
            <Link
              key={slug}
              className={`ind glass c-${tone}`}
              data-reveal="fade"
              href={paths.solution(slug)}
            >
              <b>{name}</b>
              <span>{summary}</span>
              <ArrowIcon />
            </Link>
          ))}
          <Link
            className="ind glass c-s x"
            data-reveal="fade"
            href={anchors.contact}
          >
            <b>Not listed?</b>
            <span>
              Tell us about your business. If your team repeats the same task
              every week, there is almost always a smarter way to handle it.
            </span>
            <ArrowIcon />
          </Link>
        </div>
        <div className="more">
          <Link className="btn pri" href={paths.solutionGroup(group.anchor)}>
            Explore all industries
          </Link>
        </div>
      </div>
    </section>
  )
}
