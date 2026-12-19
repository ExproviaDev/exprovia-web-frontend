import Image from "next/image"
import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { HeroJobSearch, JobBoard } from "@/components/widgets/JobBoard"
import { site } from "@/config/site"
import {
  careerBenefits,
  careerFaqs,
  careerReasons,
  departmentOf,
  formatJobDate,
  hiringSteps,
} from "@/content/careers"
import {
  employmentTypes,
  isOpenJob,
  workplaces,
  type Department,
  type JobSummary,
} from "@/schemas/career.schema"
import { clientCountries, companyPrinciples } from "@/content/company"
import type { ReviewSummary } from "@/types/api.types"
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

/** The photo collage under the hero search (decorative). */
const gallery: readonly {
  src: string
  chip?: { icon: string; text: string }
}[] = [
  {
    src: "/images/home/photo-1522071901873-411886a10004.jpg",
    chip: { icon: "LuRocket", text: "Built to run, not to demo" },
  },
  { src: "/images/home/photo-1551434678-e076c223a692.jpg" },
  {
    src: "/images/home/photo-1531545514256-b1400bc00f31.jpg",
    chip: { icon: "LuHouse", text: "Remote & hybrid" },
  },
]

export function CareersPage({
  jobs,
  departments,
  summary,
}: {
  /** The board: open positions, newest first, then those closed lately. */
  jobs: readonly JobSummary[]
  /** GET /careers/departments, in order; only those with a job show. */
  departments: readonly Department[]
  /** GET /reviews/summary; null leaves the rating out. */
  summary: ReviewSummary | null
}) {
  // Only open positions count, in the numbers and the popular searches.
  const open = jobs.filter(isOpenJob)
  // Teams with a job on the board, in the dashboard's order; a job whose
  // team the API does not list still gets a chip, named after its id.
  const teams = [
    ...departments.filter(({ id }) =>
      jobs.some((job) => job.department === id),
    ),
    ...[...new Set(jobs.map((job) => job.department))]
      .filter((id) => !departments.some((team) => team.id === id))
      .map((id) => departmentOf({ department: id }, departments)),
  ]
  const hiring = teams.filter(({ id }) =>
    open.some((job) => job.department === id),
  )
  const remote = open.filter(({ workplace }) => workplace === "Remote").length
  // The skills asked for most, as one-click searches.
  const skillCounts = new Map<string, number>()
  for (const job of open)
    for (const skill of job.skills)
      skillCounts.set(skill, (skillCounts.get(skill) ?? 0) + 1)
  const popular = [...skillCounts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([skill]) => skill)
  const stats = [
    {
      icon: "LuBriefcaseBusiness",
      value: open.length,
      label: "open positions",
      tone: "p",
    },
    { icon: "LuUsers", value: hiring.length, label: "teams hiring", tone: "t" },
    ...(remote > 0
      ? [{ icon: "LuHouse", value: remote, label: "remote roles", tone: "s" }]
      : []),
    {
      icon: "LuGlobe",
      value: clientCountries.length,
      label: "client countries",
      tone: "p",
    },
    ...(summary
      ? [
          {
            icon: "LuStar",
            value: `${summary.average}★`,
            label: "client rating",
            tone: "s",
          },
        ]
      : []),
  ] as const

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      {/* ───────── hero ───────── */}
      <section
        className={cn(shared.hero, styles.hero)}
        aria-labelledby="careers-title"
      >
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-t" aria-hidden="true" />
        <div className={cn("wrap", styles.heroTop)}>
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Careers</li>
            </ol>
          </nav>
          <div className={styles.heroCopy}>
            <span className={styles.heroKick}>
              <span className={styles.beacon} aria-hidden="true" />
              {open.length > 0
                ? `We’re hiring: ${open.length} open position${open.length === 1 ? "" : "s"}`
                : "Open applications welcome"}
            </span>
            <h1 id="careers-title">
              Build the future of AI <span>with us.</span>
            </h1>
            <p>
              Exprovia designs, builds and runs AI agents, automation and
              software for growing businesses in {clientCountries.length}{" "}
              countries. Join engineers and designers who ship systems that
              work, not demos.
            </p>
          </div>
          <div className={styles.search}>
            <HeroJobSearch
              departments={teams}
              workplaces={workplaces}
              popular={popular}
            />
          </div>
        </div>
        <div className={cn("wrap", styles.showcase)}>
          <div className={styles.bento}>
            {gallery.map(({ src, chip }, index) => (
              <figure key={src} className={styles.photo} aria-hidden="true">
                <Image
                  fill
                  priority={index < 2}
                  sizes={
                    index === 0
                      ? "(max-width: 760px) 100vw, 42vw"
                      : "(max-width: 760px) 50vw, 30vw"
                  }
                  src={src}
                  alt=""
                />
                {chip && (
                  <figcaption className={cn("glass ov", styles.photoChip)}>
                    <ServiceIcon name={chip.icon} size={16} />
                    {chip.text}
                  </figcaption>
                )}
              </figure>
            ))}
            <ul className={styles.stats} aria-label="Careers at a glance">
              {stats.map(({ icon, value, label, tone }) => (
                <li key={label} className={cn(styles.stat, `c-${tone}`)}>
                  <span className={styles.statIcon} aria-hidden="true">
                    <ServiceIcon name={icon} size={20} />
                  </span>
                  <b>{value}</b>
                  <span>{label}</span>
                </li>
              ))}
              <li>
                <a className={styles.statLink} href="#open-positions">
                  <small>Ready when you are</small>
                  <span>
                    {open.length > 0
                      ? `See all ${open.length} role${open.length === 1 ? "" : "s"}`
                      : "Send an open application"}
                    <ServiceIcon name="LuArrowRight" size={20} />
                  </span>
                </a>
              </li>
            </ul>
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
            jobs={jobs.map((job) => ({
              slug: job.slug,
              title: job.title,
              department: job.department,
              location: job.location,
              workplace: job.workplace,
              employment: job.employment,
              level: job.level,
              salary: job.salary,
              urgent: job.urgent,
              skills: job.skills,
              postedAt: job.postedAt,
              closesAt: job.closesAt,
              status: job.status,
              posted: formatJobDate(job.postedAt),
              closes:
                job.closesAt && job.daysLeft !== null
                  ? {
                      days: job.daysLeft,
                      date: formatJobDate(job.closesAt),
                    }
                  : undefined,
            }))}
            departments={teams}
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
              <a className="btn pri" href={openApplicationHref}>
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
          <ul className={styles.benefitGrid} data-reveal-group>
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
          <ul className={cn("g3", styles.principleList)} data-reveal-group>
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
