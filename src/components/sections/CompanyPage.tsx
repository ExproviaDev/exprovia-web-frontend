import Image from "next/image"
import Link from "next/link"
import { EngagementModelsSection } from "@/components/sections/EngagementModelsSection"
import { ProcessSection } from "@/components/sections/ProcessSection"
import { TechnologyStackSection } from "@/components/sections/TechnologyStackSection"
import { TestimonialsSection } from "@/components/sections/TestimonialsSection"
import { TrustSection } from "@/components/sections/TrustSection"
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { ChatLink } from "@/components/widgets/ChatLink"
import { anchors, pages, paths } from "@/config/routes"
import { site } from "@/config/site"
import { clientLogos } from "@/content/clients"
import {
  clientCountries,
  companyPrinciples,
  dataProtections,
} from "@/content/company"
import { siteContent } from "@/content/site"
import type { ReviewSummary, ServicePillar } from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./CompanyPage.module.css"
import shared from "./WorkPage.module.css"
import { StatTiles } from "@/components/ui/StatTiles"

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
  { id: "mission", label: "Our story" },
  { id: "why", label: "Why Exprovia" },
  { id: "process", label: "How we work" },
  { id: "principles", label: "Principles" },
  { id: "clients", label: "Locations" },
  { id: "security", label: "Security" },
  { id: "engagement", label: "Ways to work" },
  { id: "reviews", label: "Reviews" },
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

export function CompanyPage({
  pillars,
  summary,
}: {
  pillars: readonly ServicePillar[]
  /** GET /reviews/summary; null leaves the review figures out. */
  summary: ReviewSummary | null
}) {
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
                Exprovia is an AI software development company. We design, build
                and support AI agents, business automation, websites and mobile
                apps that take routine work off growing businesses, and we stay
                on to keep them running well.
              </p>
              <StatTiles
                items={[
                  ...(summary
                    ? [
                        {
                          value: summary.count,
                          label: `client review${summary.count === "1" ? "" : "s"}`,
                          icon: "LuMessageSquareQuote",
                          tone: "p" as const,
                        },
                        {
                          value: `${summary.average}★`,
                          label: "average rating",
                          icon: "LuStar",
                          tone: "s" as const,
                        },
                      ]
                    : []),
                  {
                    value: clientCountries.length,
                    label: "countries served",
                    icon: "LuGlobe",
                    tone: "t",
                  },
                ]}
              />
              <p className={styles.heroFact}>
                <ServiceIcon name="LuMapPin" size={16} />
                Head office in Austin, Texas. Engineering hub in Rajshahi,
                Bangladesh.
              </p>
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
                <b>A person stays in charge on every project</b>
                <span>
                  AI handles the routine work. Your team approves what matters.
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

      <TrustSection
        logos={clientLogos}
        label={siteContent.homepage.trust_label}
      />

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
                Most business leaders have already seen what AI can do in a
                demo. The real challenge is making it reliable inside daily
                operations, connected to your tools, safe with your data and
                still delivering value six months after launch.
              </p>
              <p>
                That is where Exprovia focuses. We start with the business
                problem, design the system around the people who will use it,
                and measure every result against how the work was done before.
              </p>
              <p>
                {site.legalName} gives growing businesses one dependable partner
                for AI, web and mobile development, with clients across the UK,
                USA, Germany, Australia and Canada.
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

      <WhyChooseUsSection />
      <ProcessSection />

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
              Six principles guide every engagement, from a 10-day Discovery
              Sprint to a full time dedicated team.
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
                <span className={shared.measureEyebrow}>Where we work</span>
                <h2 id="clients-title">
                  One team, two hubs, clients in {clientCountries.length}{" "}
                  countries.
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

      <EngagementModelsSection />

      <TechnologyStackSection />
      <TestimonialsSection />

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
