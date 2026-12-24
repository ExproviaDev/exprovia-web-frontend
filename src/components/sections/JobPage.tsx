import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ApplicationForm } from "@/components/widgets/ApplicationForm"
import { paths } from "@/config/routes"
import { site } from "@/config/site"
import {
  applicationChecklist,
  careerBenefits,
  departmentOf,
  formatJobDate,
  hiringSteps,
} from "@/content/careers"
import type { Department, Job, JobSummary } from "@/schemas/career.schema"
import { cn } from "@/utils/cn"
import styles from "./JobPage.module.css"
import shared from "./WorkPage.module.css"

function Arrow({ back = false }: { back?: boolean }) {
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
      <path d={back ? "M20 12H5m6 6-6-6 6-6" : "M4 12h15m-6-6 6 6-6 6"} />
    </svg>
  )
}

function Checklist({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.checks}>
      {items.map((item) => (
        <li key={item}>
          <ServiceIcon name="LuCircleCheck" size={18} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** A job's own page: the description, an overview card and the form. */
export function JobPage({
  job,
  others,
  departments,
}: {
  job: Job
  /** Other open positions, for the links at the end. */
  others: readonly JobSummary[]
  /** GET /careers/departments: each job's team name and colour. */
  departments: readonly Department[]
}) {
  const team = departmentOf(job, departments)
  const closed = job.status === "closed"
  const overview = [
    { icon: "LuUsers", label: "Team", value: team.label },
    { icon: "LuMapPin", label: "Location", value: job.location },
    { icon: "LuBuilding2", label: "Workplace", value: job.workplace },
    { icon: "LuBriefcaseBusiness", label: "Type", value: job.employment },
    {
      icon: "LuChartNoAxesColumnIncreasing",
      label: "Level",
      value: job.level,
    },
    ...(job.experience
      ? [
          {
            icon: "LuGraduationCap",
            label: "Experience",
            value: job.experience,
          },
        ]
      : []),
    ...(job.salary
      ? [{ icon: "LuWallet", label: "Salary", value: job.salary }]
      : []),
    {
      icon: "LuCalendarDays",
      label: "Posted",
      value: formatJobDate(job.postedAt),
    },
    ...(job.closesAt
      ? [
          {
            icon: "LuCalendarClock",
            label: closed ? "Closed on" : "Apply by",
            value: formatJobDate(job.closesAt),
          },
        ]
      : []),
  ]

  return (
    <main id="main" tabIndex={-1} className={cn(shared.page, `c-${team.tone}`)}>
      {/* ───────── hero ───────── */}
      <section
        className={cn(shared.hero, styles.hero)}
        aria-labelledby="job-title"
      >
        <div className="blob b-p" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={paths.careers}>Careers</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{job.title}</li>
            </ol>
          </nav>
          <div className={styles.heroBody}>
            <p className={styles.team}>
              <span className={styles.dot} aria-hidden="true" />
              {team.label}
              {closed ? (
                <span className={styles.closed}>
                  <ServiceIcon name="LuLock" size={13} /> Closed
                </span>
              ) : (
                <>
                  {job.urgent && (
                    <span className={styles.urgent}>
                      <ServiceIcon name="LuFlame" size={13} /> Hiring fast
                    </span>
                  )}
                  {job.daysLeft !== null && (
                    <span
                      className={styles.deadline}
                      data-soon={job.daysLeft <= 7 || undefined}
                    >
                      <ServiceIcon name="LuHourglass" size={13} />
                      {job.daysLeft === 0
                        ? "Last day to apply"
                        : `${job.daysLeft} day${job.daysLeft === 1 ? "" : "s"} left`}
                    </span>
                  )}
                </>
              )}
            </p>
            <h1 id="job-title">{job.title}</h1>
            <p className={styles.summary}>{job.summary}</p>
            <ul className={styles.chips} aria-label="Job details">
              <li>
                <ServiceIcon name="LuMapPin" size={16} />
                {job.location}
              </li>
              <li>
                <ServiceIcon name="LuBuilding2" size={16} />
                {job.workplace}
              </li>
              <li>
                <ServiceIcon name="LuBriefcaseBusiness" size={16} />
                {job.employment}
              </li>
              <li>
                <ServiceIcon name="LuChartNoAxesColumnIncreasing" size={16} />
                {job.level}
              </li>
              {job.salary && (
                <li>
                  <ServiceIcon name="LuWallet" size={16} />
                  {job.salary}
                </li>
              )}
            </ul>
            <div className={shared.actions}>
              {!closed && (
                <a className="btn pri lg" href="#apply">
                  Apply for this job <Arrow />
                </a>
              )}
              <Link
                className={closed ? "btn pri lg" : "btn ghost lg"}
                href={`${paths.careers}#open-positions`}
              >
                <Arrow back /> All open positions
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── description and overview ───────── */}
      <section className={cn("sec", styles.details)}>
        <div className={cn("wrap", styles.layout)}>
          <article className={styles.article}>
            {job.about.length > 0 && (
              <section aria-labelledby="about-title">
                <h2 id="about-title">About the role</h2>
                {job.about.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            )}
            {job.responsibilities.length > 0 && (
              <section aria-labelledby="do-title">
                <h2 id="do-title">What you’ll do</h2>
                <Checklist items={job.responsibilities} />
              </section>
            )}
            {job.requirements.length > 0 && (
              <section aria-labelledby="bring-title">
                <h2 id="bring-title">What you’ll bring</h2>
                <Checklist items={job.requirements} />
              </section>
            )}
            {job.niceToHave.length > 0 && (
              <section aria-labelledby="bonus-title">
                <h2 id="bonus-title">Nice to have</h2>
                <Checklist items={job.niceToHave} />
              </section>
            )}
            {job.skills.length > 0 && (
              <section aria-labelledby="skills-title">
                <h2 id="skills-title">Skills and tools</h2>
                <ul className={styles.skills}>
                  {job.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </section>
            )}
            <section aria-labelledby="offer-title">
              <h2 id="offer-title">What we offer</h2>
              <ul className={`${styles.offer} m-slide`}>
                {careerBenefits.map(({ title, text, icon, tone }) => (
                  <li key={title} className={cn("card glass", `c-${tone}`)}>
                    <span className={styles.offerIcon}>
                      <ServiceIcon name={icon} size={18} />
                    </span>
                    <span>
                      <b>{title}</b>
                      <small>{text}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </article>

          <aside className={styles.aside} aria-label="Job overview">
            <div className={cn("card glass", styles.panel)}>
              <h2>Job overview</h2>
              <dl className={styles.facts}>
                {overview.map(({ icon, label, value }) => (
                  <div key={label}>
                    <dt>
                      <ServiceIcon name={icon} size={16} />
                      {label}
                    </dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {closed ? (
                <p className={styles.closedNote} role="note">
                  <ServiceIcon name="LuLock" size={16} />
                  Applications for this job are closed.
                </p>
              ) : (
                <a className="btn pri lg" href="#apply">
                  Apply now <Arrow />
                </a>
              )}
              <p className={styles.ask}>
                Questions about this role?{" "}
                <a
                  href={`mailto:${site.email}?subject=${encodeURIComponent(`Question: ${job.title}`)}`}
                >
                  {site.email}
                </a>
              </p>
            </div>
            <div className={cn("card glass", styles.panel, styles.steps)}>
              <h2>How we hire</h2>
              <ol>
                {hiringSteps.map(({ title, focus, tone }, index) => (
                  <li key={title} className={`c-${tone}`}>
                    <span aria-hidden="true">{index + 1}</span>
                    <span>
                      <b>{title}</b>
                      <small>{focus}</small>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>

      {/* ───────── apply (or why not) ───────── */}
      {closed ? (
        <section
          className={cn("sec", styles.apply)}
          id="apply"
          aria-labelledby="apply-title"
        >
          <div className="wrap">
            <div className={cn("card glass", styles.closedPanel)}>
              <span className={styles.closedIcon} aria-hidden="true">
                <ServiceIcon name="LuLock" size={24} />
              </span>
              <h2 id="apply-title">Applications for this job are closed</h2>
              <p>
                {job.closesAt
                  ? `This role stopped taking applications on ${formatJobDate(job.closesAt)}.`
                  : "This role no longer takes applications."}{" "}
                See the positions that are open now, or send an open application
                to{" "}
                <a
                  href={`mailto:${site.email}?subject=${encodeURIComponent("Open application")}`}
                >
                  {site.email}
                </a>
                .
              </p>
              <Link
                className="btn pri lg"
                href={`${paths.careers}#open-positions`}
              >
                See open positions <Arrow />
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section
          className={cn("sec", styles.apply)}
          id="apply"
          aria-labelledby="apply-title"
        >
          <div className="blob b-s" aria-hidden="true" />
          <div className={cn("wrap", styles.applyGrid)}>
            <div className={styles.applyCopy}>
              <span className="kick">Apply</span>
              <h2 id="apply-title">Apply for {job.title}</h2>
              <p>
                It takes about five minutes. Fill in your details, attach your
                CV and tell us a little about the work you want to do.
              </p>
              <ol className={styles.include}>
                {applicationChecklist.map(({ title, text, icon }) => (
                  <li key={title} className="card glass">
                    <span className={styles.offerIcon}>
                      <ServiceIcon name={icon} size={18} />
                    </span>
                    <span>
                      <b>{title}</b>
                      <small>{text}</small>
                    </span>
                  </li>
                ))}
              </ol>
              <p className={styles.ask}>
                Prefer email? Send your CV to{" "}
                <a
                  href={`mailto:${site.email}?subject=${encodeURIComponent(`Application: ${job.title}`)}`}
                >
                  {site.email}
                </a>
                .
              </p>
            </div>
            <ApplicationForm
              job={{ slug: job.slug, title: job.title }}
              email={site.email}
            />
          </div>
        </section>
      )}

      {/* ───────── other positions ───────── */}
      {others.length > 0 && (
        <section
          className={cn("sec", styles.others)}
          aria-labelledby="others-title"
        >
          <div className="wrap">
            <div className="sh">
              <div>
                <span className="kick">More openings</span>
                <h2 id="others-title">Other open positions</h2>
              </div>
              <Link
                className="btn ghost"
                href={`${paths.careers}#open-positions`}
              >
                See all positions <Arrow />
              </Link>
            </div>
            <ul className={styles.otherList}>
              {others.map((other) => {
                const otherTeam = departmentOf(other, departments)
                return (
                  <li key={other.slug} className={`c-${otherTeam.tone}`}>
                    <Link
                      href={paths.job(other.slug)}
                      className={cn("card glass", styles.other)}
                    >
                      <span className={styles.team}>
                        <span className={styles.dot} aria-hidden="true" />
                        {otherTeam.label}
                      </span>
                      <b>{other.title}</b>
                      <small>
                        {other.workplace} · {other.employment} · {other.level}
                      </small>
                      <span className={styles.otherGo}>
                        View role <Arrow />
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}
    </main>
  )
}
