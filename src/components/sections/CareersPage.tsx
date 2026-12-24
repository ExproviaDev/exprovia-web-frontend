import Image from "next/image"
import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { JobBoard, TeamLink } from "@/components/widgets/JobBoard"
import { site } from "@/config/site"
import {
  careerBenefits,
  careerFaqs,
  careerReasons,
  hiringSteps,
} from "@/content/careers"
import {
  employmentTypes,
  workplaces,
  type CareerStats,
  type Department,
} from "@/schemas/career.schema"
import type { JobPage } from "@/services/careerService"
import { clientCountryCount, companyPrinciples } from "@/content/company"
import { toBoardJob } from "@/utils/careerBoard"
import { cn } from "@/utils/cn"
import styles from "./CareersPage.module.css"
import shared from "./WorkPage.module.css"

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

/** An email to the team for an open application. */
export const openApplicationHref = `mailto:${site.email}?subject=${encodeURIComponent("Open application")}`

export function CareersPage({
  board,
  careerStats,
  departments,
}: {
  /** The board's first page: open positions, newest first, then closed. */
  board: JobPage
  /** GET /careers/stats; null leaves its numbers to the departments. */
  careerStats: CareerStats | null
  /** GET /careers/departments, in order, with each team's open jobs. */
  departments: readonly Department[]
}) {
  // Every number comes from the API: GET /careers/stats, and without it the
  // open jobs GET /careers/departments gives each team.
  const hiring = departments.filter(({ openJobs }) => openJobs > 0)
  const openCount =
    careerStats?.openJobs ??
    hiring.reduce((count, { openJobs }) => count + openJobs, 0)
  const hiringCount = careerStats?.hiringTeams ?? hiring.length
  const remoteCount = careerStats?.remoteJobs ?? 0
  const plural = (count: number, word: string) =>
    `${count} ${word}${count === 1 ? "" : "s"}`
  // The hero's short facts: only what the API has.
  const facts = [
    ...(hiringCount > 0
      ? [{ icon: "LuUsers", text: `${plural(hiringCount, "team")} hiring` }]
      : []),
    ...(remoteCount > 0
      ? [{ icon: "LuHouse", text: plural(remoteCount, "remote role") }]
      : []),
    { icon: "LuGlobe", text: `Clients in ${clientCountryCount} countries` },
  ]

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      {/* ───────── hero ───────── */}
      <section
        className={cn(shared.hero, styles.hero)}
        aria-labelledby="careers-title"
      >
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-t" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Careers</li>
            </ol>
          </nav>
          <div className={cn(shared.heroGrid, styles.heroGrid)}>
            <div className={shared.heroCopy}>
              <span className={styles.heroKick}>
                <span className={styles.beacon} aria-hidden="true" />
                {openCount > 0
                  ? `We’re hiring: ${plural(openCount, "open position")}`
                  : "Open applications welcome"}
              </span>
              <h1 id="careers-title">
                Build the future of AI <span>with us.</span>
              </h1>
              <p>
                Exprovia designs, builds and runs AI agents, automation and
                software for growing businesses in {clientCountryCount}{" "}
                countries. Join engineers and designers who ship systems that
                work, not demos.
              </p>
              <div className={shared.actions}>
                <a className="btn pri lg" href="#open-positions">
                  {openCount > 0 ? "See open positions" : "See the job board"}{" "}
                  <Arrow />
                </a>
                <a className="btn ghost lg" href={openApplicationHref}>
                  Send an open application
                </a>
              </div>
              <ul className={styles.heroFacts}>
                {facts.map(({ icon, text }) => (
                  <li key={text}>
                    <ServiceIcon name={icon} size={16} />
                    {text}
                  </li>
                ))}
              </ul>
            </div>

            {/* The teams hiring now: each opens its positions below. */}
            <div className={styles.heroPanel} data-reveal="fade">
              <div className={cn("glass", styles.roles)}>
                <p className={styles.rolesHead}>
                  <span>Open roles by team</span>
                  <b>{openCount}</b>
                </p>
                {hiring.length > 0 ? (
                  <ul aria-label="Open roles by team">
                    {hiring.map(({ id, label, tone, openJobs }) => (
                      <li key={id} className={`c-${tone}`}>
                        <TeamLink team={id} className={styles.role}>
                          <span className={styles.roleDot} aria-hidden="true" />
                          <span className={styles.roleName}>{label}</span>
                          <span className={styles.roleCount}>
                            {plural(openJobs, "role")}
                          </span>
                          <ServiceIcon name="LuArrowRight" size={16} />
                        </TeamLink>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.rolesEmpty}>
                    No open roles right now. Send an open application and we
                    will keep it on file for the next opening.
                  </p>
                )}
                <a className={styles.rolesAll} href="#open-positions">
                  {openCount > 0
                    ? `See all ${plural(openCount, "position")}`
                    : "See the job board"}
                  <ServiceIcon name="LuArrowDown" size={16} />
                </a>
              </div>
            </div>
          </div>

          {/* How hiring works, at a glance: the steps are told in full in
              the hiring process section further down. */}
          <div className={cn("glass", styles.steps)} data-reveal="fade">
            <p className={styles.stepsLabel}>
              Hiring in {hiringSteps.length} steps
            </p>
            <ol aria-label="How hiring works">
              {hiringSteps.map(({ title, focus, icon, tone }, index) => (
                <li key={title} className={`c-${tone}`}>
                  <span className={styles.stepIcon} aria-hidden="true">
                    <ServiceIcon name={icon} size={18} />
                  </span>
                  <span className={styles.stepText}>
                    <small>
                      {String(index + 1).padStart(2, "0")} · {focus}
                    </small>
                    <b>{title}</b>
                  </span>
                </li>
              ))}
            </ol>
            <a className={styles.stepsLink} href="#hiring-process">
              How hiring works
              <ServiceIcon name="LuArrowDown" size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* ───────── open positions ───────── */}
      <section
        className={cn("sec", styles.openings)}
        id="open-positions"
        aria-labelledby="openings-title"
      >
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">Open positions</span>
              <h2 id="openings-title">Find your next role.</h2>
            </div>
            <p className="lede">
              Search by title or skill, or filter by team, workplace and type.
              Each role opens its full description and the application form.
            </p>
          </div>
          <JobBoard
            initial={{
              items: board.items.map(toBoardJob),
              nextCursor: board.nextCursor,
              total: board.total,
            }}
            openCount={openCount}
            departments={departments}
            workplaces={workplaces}
            employmentTypes={employmentTypes}
          />

          {/* The open application, under the list. */}
          <div className={styles.open} data-reveal="fade">
            <span className={styles.openIcon} aria-hidden="true">
              <ServiceIcon name="LuMail" size={24} />
            </span>
            <div className={styles.openCopy}>
              <h3>Don’t see the right role?</h3>
              <p>
                Send an open application with your CV and the kind of work you
                want to do. We keep it on file for the next opening.
              </p>
            </div>
            <div className={styles.openActions}>
              <a className="btn mint" href={openApplicationHref}>
                Send an open application <Arrow />
              </a>
              <a className={styles.openMail} href={openApplicationHref}>
                {site.email}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── benefits ───────── */}
      <section
        className={cn("sec", styles.benefits)}
        id="benefits"
        aria-labelledby="benefits-title"
      >
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">Benefits & perks</span>
              <h2 id="benefits-title">We take care of our people.</h2>
            </div>
            <p className="lede">
              Good work needs time, tools and room to grow. Here is what comes
              with every role.
            </p>
          </div>
          <ul className={`${styles.benefitGrid} m-slide`} data-reveal-group>
            {careerBenefits.map(({ title, text, icon, tone }) => (
              <li
                key={title}
                className={cn("card glass", `c-${tone}`)}
                data-reveal="fade"
              >
                <span className={styles.icon}>
                  <ServiceIcon name={icon} size={22} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── why join ───────── */}
      <section
        className={cn("sec", styles.why)}
        id="why-exprovia"
        aria-labelledby="why-title"
      >
        <div className="wrap">
          <div className={styles.whyGrid}>
            <figure className={styles.whyMedia} data-reveal="fade">
              <Image
                fill
                sizes="(max-width: 1100px) 100vw, 44vw"
                src="/images/home/photo-1521737852567-6949f3f9f2b5.jpg"
                alt="Colleagues working together around a table"
                loading="lazy"
              />
              <figcaption className={cn("ov glass", styles.whyCaption)}>
                <b>Built to run, not to demo</b>
                <span>We design, build and run what we ship.</span>
              </figcaption>
            </figure>
            <div className={styles.whyCopy} data-reveal="rise">
              <span className="kick">Why Exprovia</span>
              <h2 id="why-title">
                Work that ships, for businesses that rely on it.
              </h2>
              <p>
                Most AI work stops at the demo. Ours goes live inside real
                businesses, and we stay to keep it working. That is the work we
                hire for.
              </p>
              <ul className={styles.reasons}>
                {careerReasons.map(({ title, text, icon, tone }) => (
                  <li key={title} className={cn("card glass", `c-${tone}`)}>
                    <span className={styles.icon}>
                      <ServiceIcon name={icon} size={20} />
                    </span>
                    <span>
                      <b>{title}</b>
                      <small>{text}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── values ───────── */}
      <section
        className={cn("sec", styles.principles)}
        id="our-values"
        aria-labelledby="values-title"
      >
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">Our values</span>
              <h2 id="values-title">The principles we hire for.</h2>
            </div>
            <p className="lede">
              The same six principles shape every project, from a 10-day sprint
              to a dedicated team.
            </p>
          </div>
          <ul
            className={cn("g3", styles.principleList, "m-slide")}
            data-reveal-group
          >
            {companyPrinciples.map(({ title, text, icon, tone }, index) => (
              <li
                key={title}
                className={cn("card glass", `c-${tone}`)}
                data-reveal="fade"
              >
                <span className={styles.principleNo} aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.icon}>
                  <ServiceIcon name={icon} size={20} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── hiring process ───────── */}
      <section
        className={cn("sec", styles.process)}
        id="hiring-process"
        aria-labelledby="process-title"
      >
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">How we hire</span>
              <h2 id="process-title">A clear process, start to finish.</h2>
            </div>
            <p className="lede">
              Four steps, each one a conversation about real work. You know what
              comes next at every step.
            </p>
          </div>
          <ol className={styles.timeline} data-reveal-group>
            {hiringSteps.map(({ title, text, focus, icon, tone }, index) => (
              <li key={title} className={`c-${tone}`} data-reveal="fade">
                <div className={styles.nodeRow}>
                  <span className={styles.node} aria-hidden="true">
                    <ServiceIcon name={icon} size={24} />
                  </span>
                  {index === hiringSteps.length - 1 && (
                    <span className={styles.finish}>
                      <ServiceIcon name="LuPartyPopper" size={18} />
                      Your offer
                    </span>
                  )}
                </div>
                <div className={cn("card glass", styles.stepCard)}>
                  <span className={styles.stepNo}>
                    Step {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <span className={styles.stepFocus}>
                    <ServiceIcon name="LuCircleCheck" size={16} />
                    {focus}
                  </span>
                </div>
              </li>
            ))}
          </ol>
          {/* Where the vertical track ends (the horizontal one ends in the
              last step's row). */}
          <div className={styles.finishRow}>
            <span className={styles.finishNode} aria-hidden="true">
              <ServiceIcon name="LuPartyPopper" size={24} />
            </span>
            <p>
              <b>Your offer</b>
              <small>Welcome aboard.</small>
            </p>
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section
        className="sec s-faq"
        id="careers-faq"
        aria-labelledby="careers-faq-title"
      >
        <div className="blob b-p" aria-hidden="true" />
        <div className="wrap faq">
          <div>
            <div className="sh" data-reveal="rise">
              <div>
                <span className="kick">FAQ</span>
                <h2 id="careers-faq-title">Before you apply</h2>
              </div>
              <p className="lede">
                Something else on your mind? Ask it in your application.
              </p>
            </div>
          </div>
          <div className="faq-l glass" data-reveal="fade">
            {careerFaqs.map(({ question, answer }, index) => (
              <details key={question} open={index === 0}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
