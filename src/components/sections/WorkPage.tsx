import Image from "next/image"
import Link from "next/link"
import { TestimonialsSection } from "@/components/sections/TestimonialsSection"
import { WorkGallery } from "@/components/widgets/WorkGallery"
import { WorkShowcase } from "@/components/widgets/WorkShowcase"
import { anchors, paths } from "@/config/routes"
import type { CaseStudy, Project, WorkCategory } from "@/types/api.types"
import { cn } from "@/utils/cn"
import { ProjectStage } from "./ProjectStage"
import styles from "./WorkPage.module.css"

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  )
}

const measureSteps = [
  {
    title: "Agree the baseline",
    text: "In week one we record how the work is done today: time spent, volumes, errors and cost.",
  },
  {
    title: "Pilot with real work",
    text: "A small group uses the system on live tasks, so results come from your data, not a demo.",
  },
  {
    title: "Report the difference",
    text: "We compare the pilot with the baseline and share the numbers before a full rollout.",
  },
] as const

function ProjectCard({ project }: { project: Project }) {
  // Cards open the project page; without one, the story or a contact link.
  const link = project.hasPage
    ? { label: "View project", href: paths.project(project.id) }
    : (project.story ?? {
        label: "Plan a similar project",
        href: anchors.contact,
      })
  return (
    <article
      className={cn("case glass", styles.card)}
      aria-labelledby={`${project.id}-title`}
    >
      <ProjectStage project={project} />
      <div className={cn("cb", styles.body)}>
        <div className="meta">
          <span className={`pill c-${project.tone}`}>{project.sector}</span>
          <b>{project.client}</b>
        </div>
        <h3 id={`${project.id}-title`}>{project.headline}</h3>
        <p>{project.summary}</p>
        <dl className={cn(styles.results, `c-${project.tone}`)}>
          {project.results.map(({ value, label }) => (
            <div key={label}>
              <dt>{value}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
        <ul className={cn("tags", styles.stack)} aria-label="Built with">
          {project.stack.map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
        <Link className={styles.cardLink} href={link.href}>
          {link.label} <Arrow />
        </Link>
      </div>
    </article>
  )
}

export function WorkPage({
  projects,
  categories,
  featuredStudy,
}: {
  projects: readonly Project[]
  categories: readonly WorkCategory[]
  featuredStudy?: CaseStudy
}) {
  const industries = new Set(
    projects.map(({ sector }) => sector.split("·")[0]?.trim()),
  ).size
  const highlights = projects.slice(0, 4)

  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <section className={styles.hero} aria-labelledby="work-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Work</li>
            </ol>
          </nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className="kick">Our work · systems in production</span>
              <h1 id="work-title">
                Real systems.
                <br />
                Real results.
                <br />
                <span>Real businesses.</span>
              </h1>
              <p>
                AI agents, web platforms, mobile apps and automation we have
                designed, built and launched for growing teams, with the numbers
                that mattered to them.
              </p>
              <dl className={styles.heroStats}>
                {projects.length > 0 && (
                  <>
                    <div>
                      <dt>{projects.length}</dt>
                      <dd>featured projects</dd>
                    </div>
                    <div>
                      <dt>{industries}</dt>
                      <dd>industries</dd>
                    </div>
                  </>
                )}
                <div>
                  <dt>4.9★</dt>
                  <dd>from 593+ client reviews</dd>
                </div>
              </dl>
              <div className={styles.actions}>
                <a className="btn pri lg" href="#projects">
                  Browse projects <Arrow />
                </a>
                <Link className="btn ghost lg" href={anchors.contact}>
                  Start a project
                </Link>
              </div>
            </div>
            {highlights.length > 0 && (
              <WorkShowcase
                projects={highlights.map(
                  ({ id, client, sector, tone, results }) => ({
                    id,
                    client,
                    sector,
                    tone,
                    results,
                  }),
                )}
                stages={highlights.map((project) => (
                  <ProjectStage key={project.id} project={project} />
                ))}
              />
            )}
          </div>
        </div>
      </section>

      <section
        className={cn("sec", styles.projects)}
        id="projects"
        aria-labelledby="projects-title"
      >
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">Selected projects</span>
              <h2 id="projects-title">Built for real work.</h2>
            </div>
            <p className="lede">
              Filter by what we built. Each project shows the problem it solved,
              the results and the technology behind it.
            </p>
          </div>
          {projects.length > 0 ? (
            <WorkGallery
              filters={categories}
              items={projects.map((project) => ({
                id: project.id,
                categories: project.categories.map(({ slug }) => slug),
                card: <ProjectCard project={project} />,
              }))}
            />
          ) : (
            <p className={styles.empty}>
              No projects have been published yet. Please check back soon.
            </p>
          )}
        </div>
      </section>

      {featuredStudy && (
        <section
          className={cn("sec", styles.studySection)}
          id="case-study"
          aria-labelledby="study-title"
        >
          <div className="blob b-t" aria-hidden="true" />
          <div className="wrap">
            <div className="sh" data-reveal="rise">
              <div>
                <span className="kick">Case study deep dive</span>
                <h2 id="study-title">From first question to rollout.</h2>
              </div>
              <p className="lede">
                Follow a full project, from the challenge and architecture to
                delivery and results.
              </p>
            </div>
            <article
              className={cn("glass", styles.study)}
              aria-labelledby="study-name"
              data-reveal="fade"
            >
              <div className={styles.studyMedia}>
                <Image
                  fill
                  sizes="(max-width: 1100px) 100vw, 50vw"
                  src={featuredStudy.cover.src}
                  alt={featuredStudy.cover.alt}
                />
              </div>
              <div className={styles.studyCopy}>
                <div className={styles.studyTags}>
                  <span className="pill c-p">{featuredStudy.client}</span>
                  {featuredStudy.demo && (
                    <span className={styles.demo}>Demonstration project</span>
                  )}
                </div>
                <h3 id="study-name">{featuredStudy.headline}</h3>
                <p>{featuredStudy.summary}</p>
                <dl className={styles.studyMetrics}>
                  {featuredStudy.metrics.slice(0, 4).map((metric) => (
                    <div key={metric.label}>
                      <dt>{metric.value}</dt>
                      <dd>{metric.label}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  className="btn pri"
                  href={paths.caseStudy(featuredStudy.slug)}
                >
                  Read the case study <Arrow />
                </Link>
              </div>
            </article>
          </div>
        </section>
      )}

      <section
        className={cn("sec", styles.measureSection)}
        id="how-we-measure"
        aria-labelledby="measure-title"
      >
        <div className="wrap">
          <div className={styles.measure} data-reveal="fade">
            <div className={styles.measureCopy}>
              <span className={styles.measureEyebrow}>
                How we measure results
              </span>
              <h2 id="measure-title">Numbers you can check.</h2>
              <p>
                Every result on this page started with a baseline. We agree what
                success means before we build, then measure it on real work.
              </p>
              <Link className="btn pri" href={anchors.contact}>
                Talk about your goals <Arrow />
              </Link>
            </div>
            <ol className={styles.measureList}>
              {measureSteps.map(({ title, text }, index) => (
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

      <TestimonialsSection />
    </main>
  )
}
