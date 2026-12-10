import Link from "next/link"
import { anchors, pages, paths } from "@/config/routes"
import { getFeaturedProjects } from "@/services/contentService"
import { ProjectStage } from "./ProjectStage"

export async function FeaturedWorkSection() {
  const projects = await getFeaturedProjects()
  if (projects.length === 0) return null
  return (
    <section className={"sec s-work"} id={"work"} aria-labelledby={"h-work"}>
      <div className={"blob b-p"} />
      <div className={"blob b-s"} />
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className={"kick"}>{"Selected work"}</span>
            <h2 id={"h-work"}>{"Real systems, real results"}</h2>
          </div>
          <p className={"lede"}>
            {
              "A few of the AI systems, platforms and apps we have shipped recently."
            }
          </p>
        </div>
        <div className={"g3"} data-reveal-group>
          {projects.map((project) => (
            <Link
              key={project.id}
              className={"case glass"}
              data-reveal="fade"
              href={
                project.hasPage ? paths.project(project.id) : anchors.spotlight
              }
            >
              <ProjectStage project={project} />
              <div className={"cb"}>
                <div className={"meta"}>
                  <span className={`pill c-${project.tone}`}>
                    {project.sector}
                  </span>
                  <b>{project.client}</b>
                </div>
                <h3>{project.headline}</h3>
                <p>{project.summary}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className={"more"}>
          <Link className={"btn pri"} href={pages.work}>
            {"Explore all our work"}
          </Link>
        </div>
      </div>
    </section>
  )
}
