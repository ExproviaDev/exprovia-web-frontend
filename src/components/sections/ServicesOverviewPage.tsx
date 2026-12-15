import Image from "next/image"
import Link from "next/link"
import { ServiceIcon } from "@/components/ui/ServiceIcon"
import { CapabilityMap } from "@/components/widgets/CapabilityMap"
import {
  ProcessExplorer,
  type ProcessStep,
} from "@/components/widgets/ProcessExplorer"
import { anchors, paths } from "@/config/routes"
import { ServiceVisual } from "@/components/sections/ServiceVisual"
import { ServiceFinder } from "@/components/widgets/ServiceFinder"
import type {
  ReviewSummary,
  ServiceGoal,
  ServicePillar,
} from "@/types/api.types"
import { cn } from "@/utils/cn"
import styles from "./ServicesOverviewPage.module.css"

const steps: readonly [ProcessStep, ...ProcessStep[]] = [
  {
    title: "Discover",
    icon: <ServiceIcon name="LuSearch" size={18} />,
    timing: "Week 1",
    summary:
      "Find the highest-value opportunity and agree on what success means.",
    description:
      "We review your goals, current tools, data and the work your team repeats every day, then agree on the first use case, scope and how we will measure results.",
    deliverables: [
      "Prioritised use cases",
      "Success metrics",
      "Scope and estimate",
    ],
    yourPart:
      "A kickoff call, access to example data or conversations, and a decision-maker for priorities.",
  },
  {
    title: "Design",
    icon: <ServiceIcon name="LuPenLine" size={18} />,
    timing: "Week 1–2",
    summary:
      "Shape the experience, architecture and safeguards around your team.",
    description:
      "We design the user experience, data flows and integrations, and agree where people stay in control, before any production code is written.",
    deliverables: [
      "UX and flows",
      "Architecture plan",
      "Guardrails and approvals",
    ],
    yourPart:
      "Feedback on designs, and confirmation of the systems and permissions we can use.",
  },
  {
    title: "Build",
    icon: <ServiceIcon name="LuCode" size={18} />,
    timing: "Week 2–5",
    summary: "Develop and demonstrate a working solution in clear iterations.",
    description:
      "We build in short sprints and show working software at every step, so you can steer the product while it takes shape instead of waiting for a big reveal.",
    deliverables: ["Working software", "Integrations", "Weekly demos"],
    yourPart:
      "Short demo reviews and quick answers when a business decision is needed.",
  },
  {
    title: "Deploy",
    icon: <ServiceIcon name="LuRocket" size={18} />,
    timing: "Week 5–6",
    summary: "Launch securely with the right integrations and team training.",
    description:
      "We test with real scenarios, launch to a pilot group first, then roll out fully with monitoring in place and your team trained to use and manage it.",
    deliverables: ["Test report", "Secure launch", "Team training"],
    yourPart:
      "Pilot users who try it on real work, and sign-off before full rollout.",
  },
  {
    title: "Improve",
    icon: <ServiceIcon name="LuRefreshCw" size={18} />,
    timing: "Ongoing",
    summary: "Measure what matters, refine the system and keep it useful.",
    description:
      "After launch we track results, review what users ask and where they get stuck, and keep improving accuracy, speed and cost as your business changes.",
    deliverables: ["Monthly insights", "Improvements", "Support"],
    yourPart: "A short monthly review to agree on what to improve next.",
  },
]

/** Technology layers shown in the "Engineering first" tile. */
const stackLayers: readonly {
  name: string
  tools: readonly { name: string; logo?: string }[]
}[] = [
  {
    name: "Experience",
    tools: [
      { name: "Next.js", logo: "nextdotjs" },
      { name: "React", logo: "react" },
      { name: "WordPress", logo: "wordpress" },
      { name: "Shopify", logo: "shopify" },
    ],
  },
  {
    name: "Intelligence",
    tools: [
      { name: "OpenAI" },
      { name: "Claude", logo: "anthropic" },
      { name: "Gemini", logo: "googlegemini" },
      { name: "MCP", logo: "modelcontextprotocol" },
    ],
  },
  {
    name: "Data & infrastructure",
    tools: [
      { name: "PostgreSQL", logo: "postgresql" },
      { name: "Docker", logo: "docker" },
    ],
  },
]

export const servicesFaqs = [
  {
    question: "Can you work with our existing website or software?",
    answer:
      "Yes. We start by understanding the systems you already use, then recommend what to keep, connect or improve. We only propose a rebuild when there is a clear reason for it.",
  },
  {
    question: "How do I choose the right service?",
    answer:
      "Start with the business problem, not the technology. We can map the opportunity, effort and risks together in a Discovery Sprint before you commit to a larger build.",
  },
  {
    question: "How do you approach data and security?",
    answer:
      "Access is scoped to the job, sensitive actions can require human approval, and data handling is agreed before implementation. The right controls depend on your systems and requirements.",
  },
  {
    question: "Do you provide ongoing support?",
    answer:
      "Yes. We can monitor, maintain and improve what we build, or hand over clear documentation and training so your own team can take it forward.",
  },
]

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={diagonal ? "M7 17 17 7M9 7h8v8" : "M4 12h15m-6-6 6 6-6 6"} />
    </svg>
  )
}

/**
 * Icons for the client widgets, drawn here on the server so the Lucide set
 * stays out of the browser bundle (see ServiceIcon). Keyed by item id.
 */
function iconsById(
  items: readonly { id: string; icon: string }[],
  size?: number,
) {
  return Object.fromEntries(
    items.map(({ id, icon }) => [
      id,
      <ServiceIcon key={id} name={icon} size={size} />,
    ]),
  )
}

export function ServicesOverviewPage({
  pillars,
  goals,
  summary,
}: {
  pillars: readonly ServicePillar[]
  goals: readonly ServiceGoal[]
  /** GET /reviews/summary; null leaves the review figures out. */
  summary: ReviewSummary | null
}) {
  const [firstGoal, ...otherGoals] = goals
  const serviceCount = pillars.reduce(
    (sum, { services }) => sum + services.length,
    0,
  )

  return (
    <main id="main" tabIndex={-1} className={styles.page}>
      <section className={styles.hero} aria-labelledby="services-title">
        <div className="blob b-p" aria-hidden="true" />
        <div className="blob b-t" aria-hidden="true" />
        <div className="wrap">
          <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">Services</li>
            </ol>
          </nav>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <span className="kick">
                AI services · built around your business
              </span>
              <h1 id="services-title">
                Build smarter.
                <br />
                Move faster.
                <br />
                <span>Grow with AI.</span>
              </h1>
              <p>
                From intelligent agents to connected software, we design and
                deliver practical technology that helps your business do its
                best work.
              </p>
              <dl className={styles.heroStats}>
                <div>
                  <dt>{pillars.length}</dt>
                  <dd>capabilities</dd>
                </div>
                <div>
                  <dt>{serviceCount}</dt>
                  <dd>specialist services</dd>
                </div>
                <div>
                  <dt>10 days</dt>
                  <dd>to a working prototype</dd>
                </div>
              </dl>
              <div className={styles.actions}>
                <a className="btn pri lg" href="#capabilities">
                  Explore all {serviceCount} services <Arrow />
                </a>
                <Link className="btn ghost lg" href={anchors.contact}>
                  Talk to an expert
                </Link>
              </div>
              <div className={styles.proof}>
                {summary && (
                  <>
                    <span
                      className={styles.proofStars}
                      aria-label={`${summary.average} out of 5`}
                    >
                      ★★★★★
                    </span>
                    <span>
                      <b>{summary.average} average</b> from {summary.count}{" "}
                      client review
                      {summary.count === "1" ? "" : "s"}
                    </span>
                    <span className={styles.proofDivider} aria-hidden="true" />
                  </>
                )}
                <span>One engineering partner, end to end</span>
              </div>
            </div>
            <CapabilityMap
              pillars={pillars}
              icons={iconsById(pillars, 17)}
              hubIcons={iconsById(pillars, 40)}
            />
          </div>
        </div>
      </section>

      {firstGoal && (
        <section
          className={`sec ${styles.finderSection}`}
          id="service-finder"
          aria-labelledby="finder-title"
        >
          <div className="wrap">
            <div className="sh">
              <div>
                <span className="kick">Service finder</span>
                <h2 id="finder-title">What do you want to improve?</h2>
              </div>
              <p className="lede">
                Pick a goal and we&rsquo;ll show the services that usually help
                most. Each one opens its details.
              </p>
            </div>
            <ServiceFinder
              goals={[firstGoal, ...otherGoals]}
              pillars={pillars}
              icons={iconsById(goals, 20)}
            />
          </div>
        </section>
      )}

      <section
        className={styles.catalogSection}
        id="capabilities"
        aria-labelledby="capabilities-title"
      >
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="kick">What we build</span>
              <h2 id="capabilities-title">
                {pillars.length} capabilities.
                <br />
                {serviceCount} specialist services.
              </h2>
            </div>
            <p className="lede">
              Choose a capability to see its services, each with its own guide.
              Start with one service or combine them into a connected system.
            </p>
          </div>
          <ul className={styles.categories}>
            {pillars.map((pillar, index) => {
              const shown = pillar.services.slice(0, 4)
              const more = pillar.services.length - shown.length
              return (
                <li
                  key={pillar.id}
                  id={pillar.id}
                  className={cn(styles.category, `c-${pillar.tone}`)}
                >
                  <div className={styles.categoryVisual}>
                    <ServiceVisual kind={pillar.visual} />
                  </div>
                  <div className={styles.categoryBody}>
                    <div className={styles.categoryHead}>
                      <span className={styles.categoryIcon}>
                        <ServiceIcon name={pillar.icon} size={22} />
                      </span>
                      <span className={styles.categoryCount}>
                        {String(index + 1).padStart(2, "0")} /{" "}
                        {String(pillars.length).padStart(2, "0")}
                      </span>
                    </div>
                    <h3>
                      <Link
                        className={styles.categoryLink}
                        href={paths.serviceCategory(pillar.id)}
                      >
                        {pillar.title}
                      </Link>
                    </h3>
                    {pillar.tagline && (
                      <p className={styles.categoryTagline}>{pillar.tagline}</p>
                    )}
                    {pillar.description && (
                      <p className={styles.categoryText}>
                        {pillar.description}
                      </p>
                    )}
                    {shown.length > 0 && (
                      <ul
                        className={styles.categoryServices}
                        aria-label={`${pillar.title} services`}
                      >
                        {shown.map((service) => (
                          <li key={service.id}>{service.name}</li>
                        ))}
                        {more > 0 && <li>+{more} more</li>}
                      </ul>
                    )}
                    <span className={styles.categoryAction} aria-hidden="true">
                      View {pillar.services.length}{" "}
                      {pillar.services.length === 1 ? "service" : "services"}{" "}
                      <Arrow />
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>

          <aside className={styles.sprint} aria-labelledby="sprint-title">
            <div className={styles.sprintCopy}>
              <span className={styles.sprintEyebrow}>
                Start small · AI Discovery Sprint
              </span>
              <h2 id="sprint-title">Not sure where to begin?</h2>
              <p>
                Turn your idea into a practical plan in 10 days, before
                committing to a full build.
              </p>
              <Link className="btn pri" href={anchors.contact}>
                Book a Discovery Sprint <Arrow />
              </Link>
            </div>
            <ol className={styles.sprintList}>
              <li>
                <span>01</span> Prioritised use-case map
              </li>
              <li>
                <span>02</span> Working prototype
              </li>
              <li>
                <span>03</span> Costed implementation roadmap
              </li>
            </ol>
          </aside>
        </div>
      </section>

      <section
        className={`sec ${styles.process}`}
        id="how-we-work"
        aria-labelledby="process-title"
      >
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="kick">How we work</span>
              <h2 id="process-title">From idea to impact.</h2>
            </div>
            <p className="lede">
              A transparent delivery process, with working software and clear
              decisions at every step.
            </p>
          </div>
          <ProcessExplorer steps={steps} />
        </div>
      </section>

      <section
        className={`sec ${styles.approach}`}
        id="our-approach"
        aria-labelledby="approach-title"
      >
        <div className="wrap">
          <div className="sh">
            <div>
              <span className="kick">The Exprovia approach</span>
              <h2 id="approach-title">Built for the real world.</h2>
            </div>
            <p className="lede">
              Reliable systems come from strong engineering, thoughtful
              oversight and a plan for what happens after launch.
            </p>
          </div>
          <div className={styles.bento}>
            <article className={cn(styles.tile, styles.tileEngineering)}>
              <div className={styles.tileCopy}>
                <span className={styles.tileIcon}>
                  <ServiceIcon name="code" size={20} />
                </span>
                <h3>Engineering first</h3>
                <p>
                  Reliable architecture and the right tool for each layer, so
                  what we build keeps working as your business grows.
                </p>
                <ul className={styles.engPoints}>
                  {[
                    "Code review on every change",
                    "Automated tests",
                    "Repeatable, secure deployments",
                  ].map((point) => (
                    <li key={point}>
                      <svg
                        aria-hidden="true"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12l5 5L20 7" />
                      </svg>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              <ul
                className={styles.layers}
                aria-label="Technology we build with"
              >
                {stackLayers.map(({ name, tools }) => (
                  <li key={name}>
                    <span className={styles.layerName}>{name}</span>
                    <ul>
                      {tools.map((tool) => (
                        <li key={tool.name}>
                          {tool.logo ? (
                            <Image
                              src={`/icons/${tool.logo}.svg`}
                              alt=""
                              width={16}
                              height={16}
                              unoptimized
                            />
                          ) : (
                            <i aria-hidden="true">{tool.name.charAt(0)}</i>
                          )}
                          {tool.name}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </article>

            <article className={cn(styles.tile, styles.tileControl)}>
              <div className={styles.tileCopy}>
                <span className={styles.tileIcon}>
                  <ServiceIcon name="users" size={20} />
                </span>
                <h3>Human in control</h3>
                <p>
                  Clear approval points and sensible limits for
                  business-critical decisions.
                </p>
              </div>
              <div className={styles.approval} aria-hidden="true">
                <div className={styles.approvalHead}>
                  <span>Refund request</span>
                  <b>£120.00</b>
                </div>
                <p>AI recommends approval · item arrived damaged</p>
                <div className={styles.approvalActions}>
                  <span>Review</span>
                  <span>Approve</span>
                </div>
                <small>
                  <i /> Waiting for a person to approve
                </small>
              </div>
            </article>

            <article className={cn(styles.tile, styles.tileLaunch)}>
              <div className={styles.tileCopy}>
                <span className={styles.tileIcon}>
                  <ServiceIcon name="chart" size={20} />
                </span>
                <h3>Beyond launch</h3>
                <p>
                  Monitoring, support and steady improvement as your business
                  evolves.
                </p>
              </div>
              <div className={styles.monitor} aria-hidden="true">
                <div className={styles.monitorHead}>
                  <span>Live monitoring</span>
                  <small>Illustrative</small>
                </div>
                <svg viewBox="0 0 220 64" preserveAspectRatio="none">
                  <path
                    className={styles.monitorArea}
                    d="M0 52 L28 46 L56 48 L84 36 L112 38 L140 26 L168 22 L196 14 L220 10 L220 64 L0 64 Z"
                  />
                  <path
                    className={styles.monitorLine}
                    d="M0 52 L28 46 L56 48 L84 36 L112 38 L140 26 L168 22 L196 14 L220 10"
                  />
                </svg>
                <div className={styles.monitorRows}>
                  <span>
                    Answer quality <b className={styles.up}>▲</b>
                  </span>
                  <span>
                    Cost per request <b className={styles.down}>▼</b>
                  </span>
                </div>
              </div>
            </article>

            <article className={cn(styles.tile, styles.tileOwn)}>
              <div className={styles.ownHead}>
                <div className={styles.tileCopy}>
                  <span className={styles.tileIcon}>
                    <ServiceIcon name="lock" size={20} />
                  </span>
                  <h3>Yours to keep</h3>
                  <p>
                    You own the code, the data and the accounts. Every project
                    ends with a handover your team can run with.
                  </p>
                </div>
                <span className={styles.ownBadge}>
                  <ServiceIcon name="shield" size={16} />
                  No lock-in
                </span>
              </div>
              <ol className={styles.handover} aria-label="What we hand over">
                {(
                  [
                    ["code", "Source code", "In your own repository"],
                    [
                      "database",
                      "Data and accounts",
                      "Under your organisation",
                    ],
                    ["book", "Documentation", "With team training"],
                  ] as const
                ).map(([icon, title, detail]) => (
                  <li key={title}>
                    <span className={styles.handoverIcon}>
                      <ServiceIcon name={icon} size={18} />
                    </span>
                    <b>{title}</b>
                    <span>{detail}</span>
                  </li>
                ))}
                <li className={styles.handoverTo}>
                  <span className={styles.handoverIcon}>
                    <ServiceIcon name="users" size={18} />
                  </span>
                  <b>Your team</b>
                  <span>Runs and extends it</span>
                </li>
              </ol>
            </article>
          </div>
        </div>
      </section>

      <section
        className={`sec ${styles.faqSection}`}
        id="faq"
        aria-labelledby="faq-title"
      >
        <div className="wrap">
          <div className={styles.faqGrid}>
            <div>
              <span className="kick">FAQs</span>
              <h2 id="faq-title">Before we start.</h2>
              <p className="lede">Common questions about building with us.</p>
            </div>
            <div className={`faq-l glass ${styles.faqList}`}>
              {servicesFaqs.map(({ question, answer }, index) => (
                <details key={question} open={index === 0}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
