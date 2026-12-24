import Image from "next/image"
import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ChatLink } from "@/components/widgets/ChatLink"
import { anchors, pages, paths } from "@/config/routes"
import { site } from "@/config/site"
import {
  clientCountries,
  clientCountryCount,
  companyPrinciples,
  companyPurpose,
  companyTeams,
  dataProtections,
} from "@/content/company"
import type { ReviewSummary, ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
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

/** The page's chapters, in the order they appear. */
const chapters = [
  { id: "story", label: "Our story" },
  { id: "values", label: "Mission and values" },
  { id: "team", label: "Our team" },
  { id: "locations", label: "Locations" },
  { id: "security", label: "Security" },
  { id: "proof", label: "Results" },
  { id: "careers", label: "Careers" },
] as const

/** Where the company works: shown on /company. */
const hubs = [
  {
    label: "Head office",
    place: `${site.legalName}, ${site.address.full}, United States`,
    icon: "LuBuilding2",
  },
  {
    label: "Engineering hub",
    place: site.engineeringHub.full,
    icon: "LuCpu",
  },
] as const

/** A section's kicker, heading and lede, as the other pages set them. */
function SectionHead({
  id,
  kick,
  title,
  lede,
}: {
  id: string
  kick: string
  title: string
  lede?: string
}) {
  return (
    <div className="sh" data-reveal="rise">
      <div>
        <span className="kick">{kick}</span>
        <h2 id={id}>{title}</h2>
      </div>
      {lede && <p className="lede">{lede}</p>}
    </div>
  )
}

/**
 * /company: who Exprovia is, for buyers checking a partner before they get
 * in touch. Its own story, mission and values, the disciplines that do the
 * work, where the company is, how client code and data are kept, the
 * figures clients give it, careers, and the company's details. It repeats
 * no homepage section.
 */
export function CompanyPage({
  pillars,
  summary,
}: {
  pillars: readonly ServicePillar[]
  /** GET /reviews/summary; null leaves the review figures out. */
  summary: ReviewSummary | null
}) {
  const reviewLabel = `client review${summary?.count === "1" ? "" : "s"}`
  const glance = [
    { label: "Company", value: site.legalName, icon: "LuBuilding2" },
    { label: "Head office", value: "Austin, Texas, USA", icon: "LuMapPin" },
    {
      label: "Engineering hub",
      value: "Rajshahi, Bangladesh",
      icon: "LuCpu",
    },
    {
      label: "Clients in",
      value: `${clientCountryCount} countries`,
      icon: "LuGlobe",
    },
    ...(summary
      ? [
          {
            label: "Client rating",
            value: `${summary.average}★ from ${summary.count} ${reviewLabel}`,
            icon: "LuStar",
          },
        ]
      : []),
  ]
  // Every figure is a count the site already shows: the reviews from the
  // API, the client countries and the service areas.
  const figures = [
    ...(summary
      ? [
          { value: summary.count, label: reviewLabel },
          { value: `${summary.average}★`, label: "average rating" },
        ]
      : []),
    { value: String(clientCountryCount), label: "countries served" },
    ...(pillars.length > 0
      ? [{ value: String(pillars.length), label: "service areas" }]
      : []),
  ]

  return (
    <main id="main" tabIndex={-1} className={shared.page}>
      {/* ───────── hero ───────── */}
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
                The AI and software partner for <span>growing businesses.</span>
              </h1>
              <p>
                {site.legalName} designs, builds and supports AI agents,
                business automation, websites and mobile apps. We take routine
                work off growing businesses in {clientCountryCount} countries,
                and we stay on after launch to keep every system running well.
              </p>
              <div className={shared.actions}>
                <Link className="btn pri lg" href={pages.caseStudies}>
                  See client results <Arrow />
                </Link>
                <Link className="btn ghost lg" href={anchors.contact}>
                  Book a free consultation
                </Link>
              </div>
            </div>
            <div className={styles.heroSide} data-reveal="fade">
              <figure className={styles.heroMedia}>
                <Image
                  fill
                  priority
                  sizes="(max-width: 1100px) 100vw, 46vw"
                  src="/images/home/photo-1522071901873-411886a10004.jpg"
                  alt="Three people working on laptops around a shared table"
                />
              </figure>
              <div className={cn("glass", styles.glance)}>
                <p className={styles.glanceTitle}>At a glance</p>
                <dl>
                  {glance.map(({ label, value, icon }) => (
                    <div key={label}>
                      <dt>
                        <ServiceIcon name={icon} size={16} />
                        {label}
                      </dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <nav className={styles.chapters} aria-label="On this page">
        <div className="wrap">
          <ul>
            {chapters.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* ───────── story ───────── */}
      <section
        className={cn("sec", styles.mission)}
        id="story"
        aria-labelledby="story-title"
      >
        <div className="wrap">
          <div className={styles.missionGrid}>
            <div className={styles.missionCopy} data-reveal="rise">
              <span className="kick">Our story</span>
              <h2 id="story-title">
                AI demos are easy. Systems your business can run on are not.
              </h2>
              <p>
                Most business leaders have already seen what AI can do in a
                demo. The real challenge is making it reliable inside daily
                operations, connected to your tools, safe with your data and
                still delivering value six months after launch.
              </p>
              <p>
                That is why Exprovia exists. We are a single team of AI
                engineers, developers and designers, so a growing business can
                work with one dependable partner for AI, web and mobile
                development instead of several agencies.
              </p>
              <p>
                Today we work with clients across the UK, USA, Germany,
                Australia and Canada, from a head office in Austin, Texas and an
                engineering hub in Rajshahi, Bangladesh.
              </p>
              <p className={styles.missionLink}>
                <Link href={pages.services}>
                  See everything we build <Arrow />
                </Link>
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

      {/* ───────── mission and values ───────── */}
      <section
        className={cn("sec", styles.principles)}
        id="values"
        aria-labelledby="values-title"
      >
        <div className="blob b-s" aria-hidden="true" />
        <div className="wrap">
          <SectionHead
            id="values-title"
            kick="Mission and values"
            title="Why we do it, and how we do it."
            lede="Six principles guide every engagement, from a 10-day Discovery Sprint to a full-time dedicated team."
          />
          <ul className={styles.purpose} data-reveal-group>
            {companyPurpose.map(({ label, title, text, icon, tone }) => (
              <li key={label} className={`c-${tone}`} data-reveal="fade">
                <span className={styles.purposeLabel}>
                  <ServiceIcon name={icon} size={18} />
                  {label}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          <ul
            className={cn("g3", styles.principleList, "m-slide")}
            aria-label="Our principles"
            data-reveal-group
          >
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

      {/* ───────── team ───────── */}
      <section
        className={cn("sec", styles.team)}
        id="team"
        aria-labelledby="team-title"
      >
        <div className="wrap">
          <SectionHead
            id="team-title"
            kick="Our team"
            title="The people behind every project."
            lede="Every project is staffed from these teams, so the people who plan your system are the people who build and support it."
          />
          <ul className={`${styles.teams} m-slide`} data-reveal-group>
            {companyTeams.map(({ title, text, icon, tone }) => (
              <li key={title} className={`c-${tone}`} data-reveal="fade">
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

      {/* ───────── locations ───────── */}
      <section
        className={cn("sec", styles.clientsSection)}
        id="locations"
        aria-labelledby="locations-title"
      >
        <div className="wrap">
          <div className={styles.trustPanel} data-reveal="fade">
            <div className={styles.trustHead}>
              <div className={styles.trustCopy}>
                <span className={shared.measureEyebrow}>Where we work</span>
                <h2 id="locations-title">
                  One team, two hubs, clients in {clientCountryCount} countries.
                </h2>
                <p>
                  {site.legalName} is registered in Austin, Texas, where our
                  head office is based. Our engineers, designers and AI
                  specialists work from our engineering hub at Rajshahi Hi-Tech
                  Park in Bangladesh. Our hours overlap with the UK, Europe,
                  North America and Australia, and every client has one
                  dedicated point of contact.
                </p>
              </div>
            </div>
            <div className={styles.trustRow}>
              <p className={styles.clientLabel}>Our locations</p>
              <ul className={styles.hubs}>
                {hubs.map(({ label, place, icon }) => (
                  <li key={label}>
                    <span className={styles.hubIcon}>
                      <ServiceIcon name={icon} size={20} />
                    </span>
                    <span>
                      <b>{label}</b>
                      <small>{place}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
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

      {/* ───────── security ───────── */}
      <section
        className={cn("sec", styles.security)}
        id="security"
        aria-labelledby="security-title"
      >
        <div className="wrap">
          <div className={styles.securityGrid}>
            <div className={styles.securityCopy} data-reveal="rise">
              <span className="kick">Security and ownership</span>
              <h2 id="security-title">Your code, your data, your accounts.</h2>
              <p>
                Every project ends with you owning everything we built for you.
                This is how we protect it along the way.
              </p>
            </div>
            <ul className={`${styles.protections} m-slide`} data-reveal-group>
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

      {/* ───────── results ───────── */}
      <section
        className={cn("sec", styles.proof)}
        id="proof"
        aria-labelledby="proof-title"
      >
        <div className="wrap">
          <div className={styles.proofCard} data-reveal="fade">
            <div className={styles.proofCopy}>
              <span className="kick">Results</span>
              <h2 id="proof-title">Judged by the businesses we work with.</h2>
              <p>
                Read what our clients say about working with us, or see the
                systems we built for them and what changed after launch.
              </p>
              <div className={shared.actions}>
                <Link className="btn pri" href={pages.reviews}>
                  Read client reviews <Arrow />
                </Link>
                <Link className="btn ghost" href={pages.caseStudies}>
                  See case studies
                </Link>
              </div>
            </div>
            <dl className={styles.figures}>
              {figures.map(({ value, label }) => (
                <div key={label}>
                  <dt>{value}</dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ───────── careers ───────── */}
      <section
        className={cn("sec", styles.careers)}
        id="careers"
        aria-labelledby="careers-title"
      >
        <div className="wrap">
          <div className={styles.careersCard} data-reveal="fade">
            <figure className={styles.careersMedia}>
              <Image
                fill
                sizes="(max-width: 1100px) 100vw, 40vw"
                src="/images/home/photo-1531545514256-b1400bc00f31.jpg"
                alt="Four colleagues looking at a laptop together"
              />
            </figure>
            <div className={styles.careersCopy}>
              <span className="kick">Careers</span>
              <h2 id="careers-title">Build AI that businesses run on.</h2>
              <p>
                We are always looking for engineers, designers and AI
                specialists who care about shipping systems that work, not
                demos. See the open positions, or send us an open application.
              </p>
              <div className={shared.actions}>
                <Link className="btn pri" href={pages.careers}>
                  See open positions <Arrow />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── get in touch ───────── */}
      <section
        className={cn("sec", styles.contact)}
        id="get-in-touch"
        aria-labelledby="contact-title"
        // The page ends with its own call to action: the footer leaves out its own.
        data-closing-cta
      >
        <div className="wrap">
          <div className={styles.contactCard} data-reveal="fade">
            <div className={styles.contactCopy}>
              <span className="kick">Work with us</span>
              <h2 id="contact-title">
                Looking for a long-term technology partner?
              </h2>
              <p>
                Tell us about your business and goals. Within one business day,
                we will reply with practical recommendations and a clear next
                step.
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
