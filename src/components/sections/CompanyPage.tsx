import Image from "next/image"
import Link from "next/link"
import { CaseStudyCard } from "@/components/sections/CaseStudyCard"
import { TechnologyStackSection } from "@/components/sections/TechnologyStackSection"
import { TestimonialsSection } from "@/components/sections/TestimonialsSection"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ChatLink } from "@/components/widgets/ChatLink"
import { anchors, pages, paths } from "@/config/routes"
import { site } from "@/config/site"
import {
  clientCountries,
  companyPrinciples,
  dataProtections,
  engagementModels,
} from "@/content/company"
import type {
  CaseStudySummary,
  ReviewSummary,
  ServicePillar,
} from "@/types/api.types"
import { cn } from "@/utils/cn"
import caseStyles from "./CaseStudiesPage.module.css"
import styles from "./CompanyPage.module.css"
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

/** Case studies on /company: client work before demonstration projects. */
const SELECTED_WORK = 3

export function CompanyPage({
  pillars,
  clients,
  summary,
  studies,
}: {
  pillars: readonly ServicePillar[]
  clients: readonly string[]
  /** GET /reviews/summary; null leaves the review figures out. */
  summary: ReviewSummary | null
  /** Published case studies; none leaves the section out. */
  studies: readonly CaseStudySummary[]
}) {
  const work = [...studies]
    .sort((a, b) => Number(Boolean(a.demo)) - Number(Boolean(b.demo)))
    .slice(0, SELECTED_WORK)

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      <section className={shared.hero} aria-labelledby="company-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-t" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={shared.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Company</li>
            </ol>
          </nav>
          <div className={shared.heroGrid}>
            <div className={shared.heroCopy}>
              <span className="kick">About Exprovia</span>
              <h1 id="company-title">
                We build AI
                <br />
                that does
                <br />
                <span>real work.</span>
              </h1>
              <p>
                Exprovia is an AI software development team. We design, build
                and run AI agents, automation and software that take routine
                work off growing businesses, and we stay to keep it working.
              </p>
              <dl className={shared.heroStats}>
                {summary && (
                  <>
                    <div>
                      <dt>{summary.count}</dt>
                      <dd>client review{summary.count === "1" ? "" : "s"}</dd>
                    </div>
                    <div>
                      <dt>{summary.average}★</dt>
                      <dd>average rating</dd>
                    </div>
                  </>
                )}
                <div>
                  <dt>{clientCountries.length}</dt>
                  <dd>countries served</dd>
                </div>
              </dl>
              <div className={shared.actions}>
                <Link className="btn pri lg" href={anchors.contact}>
                  Work with us <Arrow />
                </Link>
                <Link className="btn ghost lg" href={pages.caseStudies}>
                  See case studies
                </Link>
              </div>
            </div>
            <figure className={styles.heroMedia} data-reveal="fade">
              <Image
                fill
                priority
                sizes="(max-width: 1100px) 100vw, 46vw"
                src="/images/home/photo-1522071901873-411886a10004.jpg"
                alt="Three people working on laptops around a shared table"
              />
              <figcaption className={cn("ov glass", styles.heroCaption)}>
                <b>Human in the loop, on every project</b>
                <span>
                  AI handles the routine work. People approve what matters.
                </span>
              </figcaption>
              <span className={cn("glass", styles.heroBadge)}>
                <ServiceIcon name="globe" size={18} />
                Clients in {clientCountries.length} countries
              </span>
            </figure>
          </div>
        </div>
      </section>

      <section
        className={cn("sec", styles.mission)}
        id="mission"
        aria-labelledby="mission-title"
      >
        <div className="wrap">
          <div className={styles.missionGrid}>
            <div className={styles.missionCopy} data-reveal="rise">
              <span className="kick">Why we exist</span>
              <h2 id="mission-title">
                AI demos are easy. Systems your business can run on are not.
              </h2>
              <p>
                Most teams have already seen what AI can do in a demo. The hard
                part is making it reliable inside real work: connected to your
                tools, safe with your data, and still useful six months later.
              </p>
              <p>
                That is the part we focus on. We start with the business
                problem, design the system around the people who will use it,
                and measure the result against how the work was done before.
              </p>
            </div>
            <div className={styles.capabilities} data-reveal="fade">
              <h3>What we build</h3>
              <ul>
                {pillars.map((pillar) => (
                  <li key={pillar.id}>
                    <Link
                      href={paths.serviceCategory(pillar.id)}
                      className={`c-${pillar.tone}`}
                    >
                      <span className={styles.capIcon}>
                        <ServiceIcon name={pillar.icon} size={20} />
                      </span>
                      <span>
                        <b>{pillar.title}</b>
                        <small>{pillar.tagline}</small>
                      </span>
                      <Arrow />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section
        className={cn("sec", styles.principles)}
        id="principles"
        aria-labelledby="principles-title"
      >
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">What we stand for</span>
              <h2 id="principles-title">How we build, every time.</h2>
            </div>
            <p className="lede">
              Six principles that shape every project, from a 10-day sprint to a
              dedicated team.
            </p>
          </div>
          <ul className={cn("g3", styles.principleList)} data-reveal-group>
            {companyPrinciples.map(({ title, text, icon, tone }) => (
              <li
                key={title}
                className={cn("glass", `c-${tone}`)}
                data-reveal="fade"
              >
                <span className={styles.principleIcon}>
                  <ServiceIcon name={icon} size={22} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className={cn("sec", styles.clientsSection)}
        id="clients"
        aria-labelledby="clients-title"
      >
        <div className="wrap">
          <div className={styles.trustPanel} data-reveal="fade">
            <div className={styles.trustHead}>
              <div className={styles.trustCopy}>
                <span className={shared.measureEyebrow}>
                  Where our clients are
                </span>
                <h2 id="clients-title">
                  Trusted by businesses in {clientCountries.length} countries.
                </h2>
                <p>
                  We work remotely with teams of every size, with clear
                  communication, overlap with your working hours and one point
                  of contact from kickoff to launch.
                </p>
              </div>
              <dl className={styles.trustStats}>
                {summary && (
                  <>
                    <div>
                      <dt>{summary.count}</dt>
                      <dd>client review{summary.count === "1" ? "" : "s"}</dd>
                    </div>
                    <div>
                      <dt>
                        {summary.average}
                        <span aria-hidden="true">★</span>
                      </dt>
                      <dd>average rating</dd>
                    </div>
                  </>
                )}
                <div>
                  <dt>{clientCountries.length}</dt>
                  <dd>countries served</dd>
                </div>
              </dl>
            </div>
            {clients.length > 0 && (
              <div className={styles.trustRow}>
                <p className={styles.clientLabel}>
                  Some of the teams we work with
                </p>
                <ul className={styles.clientWall}>
                  {clients.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className={cn(styles.trustRow, styles.trustCountries)}>
              <p className={styles.clientLabel}>Clients in</p>
              <ul className={styles.countries} aria-label="Client countries">
                {clientCountries.map((country) => (
                  <li key={country}>
                    <ServiceIcon name="LuMapPin" size={14} />
                    {country}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {work.length > 0 && (
        <section
          className={cn("sec", styles.work)}
          id="selected-work"
          aria-labelledby="work-title"
        >
          <div className="wrap">
            <div className="sh" data-reveal="rise">
              <div>
                <span className="kick">Selected work</span>
                <h2 id="work-title">See what we have built.</h2>
              </div>
              <p className="lede">
                Each case study shows the problem, what we built and what
                changed for the client.
              </p>
            </div>
            <ul className={caseStyles.grid} data-reveal-group>
              {work.map((study, index) => (
                <li key={study.slug}>
                  <CaseStudyCard study={study} index={index} />
                </li>
              ))}
            </ul>
            <p className={styles.sectionLink}>
              <Link href={pages.caseStudies}>
                See all case studies <Arrow />
              </Link>
            </p>
          </div>
        </section>
      )}

      <section
        className={cn("sec", styles.security)}
        id="security"
        aria-labelledby="security-title"
      >
        <div className="wrap">
          <div className={styles.securityGrid}>
            <div className={styles.securityCopy} data-reveal="rise">
              <span className="kick">Security and your data</span>
              <h2 id="security-title">
                Your data stays safe, and stays yours.
              </h2>
              <p>
                AI systems work with your customers, orders and documents. We
                protect that data while we build, and you own the code, the data
                and the accounts when the project ends.
              </p>
            </div>
            <ul className={styles.protections} data-reveal-group>
              {dataProtections.map(({ title, text, icon, tone }) => (
                <li key={title} className={`c-${tone}`} data-reveal="fade">
                  <span className={styles.principleIcon}>
                    <ServiceIcon name={icon} size={22} />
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
      </section>

      <section
        className={cn("sec", styles.engagement)}
        id="engagement"
        aria-labelledby="engagement-title"
      >
        <div className="blob b-p" aria-hidden="true" />
        <div className="wrap">
          <div className="sh" data-reveal="rise">
            <div>
              <span className="kick">Ways to work with us</span>
              <h2 id="engagement-title">Pick the model that fits.</h2>
            </div>
            <p className="lede">
              Start small with a sprint, hand us the whole project, or add our
              engineers to your own team.
            </p>
          </div>
          <div className="g3" data-reveal-group>
            {engagementModels.map(({ title, text, tone }) => (
              <div
                className={`model glass c-${tone}`}
                data-reveal="fade"
                key={title}
              >
                <b>{title}</b>
                <span>{text}</span>
              </div>
            ))}
          </div>
          <p className={styles.engagementNote}>
            Not sure which model fits?{" "}
            <Link href={anchors.contact}>
              Book a free consultation <Arrow />
            </Link>
          </p>
        </div>
      </section>

      <TechnologyStackSection />
      <TestimonialsSection />

      <section
        className={cn("sec", styles.contact)}
        id="get-in-touch"
        aria-labelledby="contact-title"
      >
        <div className="wrap">
          <div className={styles.contactCard} data-reveal="fade">
            <div className={styles.contactCopy}>
              <span className="kick">Get in touch</span>
              <h2 id="contact-title">Let’s talk about your project.</h2>
              <p>
                Tell us what takes your team the most time. Book a free
                consultation, or ask our AI agent first.
              </p>
              <div className={shared.actions}>
                <Link className="btn pri lg" href={anchors.contact}>
                  Book a free consultation <Arrow />
                </Link>
                <ChatLink className="btn ghost lg">Talk to our AI</ChatLink>
              </div>
            </div>
            <dl className={styles.facts}>
              <div>
                <dt>
                  <ServiceIcon name="LuBuilding2" size={18} />
                  Company
                </dt>
                <dd>{site.legalName}</dd>
              </div>
              <div>
                <dt>
                  <ServiceIcon name="LuMapPin" size={18} />
                  Office
                </dt>
                <dd>
                  <address>{site.address.full}</address>
                </dd>
              </div>
              <div>
                <dt>
                  <ServiceIcon name="LuMail" size={18} />
                  Email
                </dt>
                <dd>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </dd>
              </div>
              <div>
                <dt>
                  <ServiceIcon name="LuGlobe" size={18} />
                  Clients in
                </dt>
                <dd>{clientCountries.join(", ")}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </main>
  )
}
