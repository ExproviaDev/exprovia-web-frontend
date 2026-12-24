import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ChatLink } from "@/components/widgets/ChatLink"
import { anchors, paths } from "@/config/routes"
import type {
  SolutionGroup,
  SolutionPageSummary,
} from "@/schemas/solutionPage.schema"
import { cn } from "@/utils/cn"
import { Arrow } from "./ServicePageParts"
import styles from "./SolutionsPage.module.css"
import shared from "./WorkPage.module.css"
import { StatTiles } from "@/components/ui/StatTiles"

const matchSteps = [
  {
    title: "Tell us the problem",
    text: "A 30-minute call about your goals, systems and where time or revenue is lost.",
  },
  {
    title: "Get a recommendation",
    text: "We suggest the solution with the clearest return, and what it would take to build.",
  },
  {
    title: "Start small, then scale",
    text: "Begin with one workflow or a Discovery Sprint, and expand once results are in.",
  },
] as const

/**
 * The one grid every solution group uses, whatever its type: icon tiles, four
 * per row. The first group ends with a "Not listed?" contact tile.
 */
function SolutionGrid({
  items,
  notListed,
}: {
  items: readonly SolutionPageSummary[]
  notListed: boolean
}) {
  return (
    <div className="g4 m-slide" data-reveal-group>
      {items.map((item) => (
        <Link
          key={item.slug}
          className={cn("ind glass", `c-${item.tone}`)}
          data-reveal="fade"
          href={paths.solution(item.slug)}
        >
          <span className={styles.indIcon}>
            <ServiceIcon name={item.icon} iconUrl={item.iconUrl} size={20} />
          </span>
          <b>{item.name}</b>
          <span>{item.summary}</span>
          <em>
            <Arrow diagonal />
          </em>
        </Link>
      ))}
      {notListed && (
        <Link className="ind x" data-reveal="fade" href={anchors.contact}>
          <b>Not listed?</b>
          <span>
            Tell us about your business. If there is repetitive work, there is
            usually a smart way to automate it.
          </span>
          <em>
            <Arrow diagonal />
          </em>
        </Link>
      )}
    </div>
  )
}

export function SolutionsPage({
  solutions,
  groups,
}: {
  solutions: readonly SolutionPageSummary[]
  groups: readonly SolutionGroup[]
}) {
  const byGroup = (id: string) =>
    solutions.filter((solution) => solution.group === id)
  // Only groups with published solutions are shown, in menu order.
  const shownGroups = groups.filter((group) => byGroup(group.id).length > 0)
  const shownCount = shownGroups.reduce(
    (count, group) => count + byGroup(group.id).length,
    0,
  )
  const counters = shownGroups.filter((group) => group.statLabel).slice(0, 2)
  const topPick = solutions.find(
    (solution) =>
      solution.featured &&
      shownGroups.some((group) => group.id === solution.group),
  )

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      <section className={shared.hero} aria-labelledby="solutions-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Solutions</li>
            </ol>
          </nav>
          <div className={shared.heroGrid}>
            <div className={shared.heroCopy}>
              <span className="kick">
                Solutions · AI that fits your business
              </span>
              <h1 id="solutions-title">
                Start with
                <br />
                your industry.
                <br />
                <span>Or your goal.</span>
              </h1>
              <p>
                Proven AI, automation and software solutions, shaped around how
                your sector works and the result you want. Pick a starting point
                and see exactly what we would build.
              </p>
              <StatTiles
                items={[
                  {
                    value: shownCount,
                    label: "ready-to-scope solutions",
                    icon: "LuPuzzle",
                  },
                  ...counters.map((group) => ({
                    value: byGroup(group.id).length,
                    label: group.statLabel,
                    icon: group.icon ?? "LuSparkles",
                  })),
                ]}
              />
              <div className={shared.actions}>
                <a
                  className="btn pri lg"
                  href={`#${shownGroups[0]?.anchor ?? "match-title"}`}
                >
                  Explore solutions <Arrow />
                </a>
                <Link className="btn ghost lg" href={anchors.contact}>
                  Talk to an expert
                </Link>
              </div>
            </div>

            <div className={styles.mapWrap} data-reveal="fade">
              <nav
                className={cn("glass", styles.map)}
                aria-label="Solution map"
              >
                <div className={styles.mapHead}>
                  <span className={styles.mapLive}>
                    <i aria-hidden="true" /> Solution map
                  </span>
                  <span>
                    {shownCount} solutions · {shownGroups.length} ways in
                  </span>
                </div>
                <ul className={styles.mapGroups}>
                  {shownGroups.map((group) => {
                    const items = byGroup(group.id)
                    const shown = items.slice(0, 4)
                    const rest = items.length - shown.length
                    return (
                      <li
                        key={group.id}
                        className={cn(`c-${group.tone}`, styles.mapGroup)}
                      >
                        <a
                          href={`#${group.anchor}`}
                          className={styles.mapGroupHead}
                        >
                          <span className={styles.mapIcon}>
                            <ServiceIcon
                              name={group.icon}
                              iconUrl={group.iconUrl}
                              size={20}
                            />
                          </span>
                          <b>{group.label}</b>
                          <span className={styles.jumpCount}>
                            {items.length}
                          </span>
                        </a>
                        <ul className={styles.chips}>
                          {shown.map((item) => (
                            <li key={item.slug}>
                              <Link href={paths.solution(item.slug)}>
                                {item.name}
                              </Link>
                            </li>
                          ))}
                          {rest > 0 && (
                            <li>
                              <a
                                href={`#${group.anchor}`}
                                className={styles.chipMore}
                                aria-label={`${rest} more ${group.label.toLowerCase()} solutions`}
                              >
                                +{rest} more
                              </a>
                            </li>
                          )}
                        </ul>
                      </li>
                    )
                  })}
                </ul>
                <div className={styles.mapFoot}>
                  <span>Not sure which one fits?</span>
                  <ChatLink className={styles.mapAsk}>
                    Ask our AI <Arrow />
                  </ChatLink>
                </div>
              </nav>
              {topPick && (
                <div
                  className={cn("glass", styles.mapBadge)}
                  aria-hidden="true"
                >
                  <span className={styles.mapBadgeIcon}>
                    <ServiceIcon name="spark" size={18} />
                  </span>
                  <span>
                    <small>Most requested</small>
                    <b>{topPick.name}</b>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {shownGroups.map((group, index) => {
        return (
          <section
            key={group.id}
            id={group.anchor}
            className={cn("sec", index % 2 === 1 && styles.tinted)}
            aria-labelledby={`${group.anchor}-title`}
          >
            {index === 0 && <div className="blob b-t" aria-hidden="true" />}
            <div className="wrap">
              <div className="sh" data-reveal="rise">
                <div>
                  <span className="kick">{group.label}</span>
                  <h2 id={`${group.anchor}-title`}>{group.title}</h2>
                </div>
                <p className="lede">{group.intro}</p>
              </div>
              <SolutionGrid items={byGroup(group.id)} notListed={index === 0} />
            </div>
          </section>
        )
      })}

      <section
        className={cn("sec", shared.measureSection)}
        aria-labelledby="match-title"
      >
        <div className="wrap">
          <div
            className={cn(shared.measure, shared.measureLight)}
            data-reveal="fade"
          >
            <div className={shared.measureCopy}>
              <span className={shared.measureEyebrow}>
                Not sure where to start?
              </span>
              <h2 id="match-title">We’ll match you to the right solution.</h2>
              <p>
                Most businesses fit more than one. Tell us what you want to
                change and we’ll recommend the one with the clearest return.
              </p>
              <div className={styles.matchActions}>
                <Link className="btn pri" href={anchors.contact}>
                  Book a free call <Arrow />
                </Link>
                <ChatLink className="btn ghost">Ask our AI</ChatLink>
              </div>
            </div>
            <ol className={shared.measureList}>
              {matchSteps.map(({ title, text }, index) => (
                <li key={title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <b>{title}</b>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </main>
  )
}
