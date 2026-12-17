import type { CSSProperties } from "react"
import type { IconType } from "react-icons"
import {
  LuBadgeCheck,
  LuBlocks,
  LuCalendarCheck,
  LuChartNoAxesCombined,
  LuCodeXml,
  LuHandshake,
  LuLayers,
  LuMapPin,
  LuMessagesSquare,
  LuShieldCheck,
} from "react-icons/lu"
import styles from "./WhyChooseUs.module.css"

/** What a client can count on, in the dark panel. */
const promises: { title: string; text: string; Icon: IconType }[] = [
  {
    title: "Clear communication",
    text: "One accountable team and honest updates from the first call to launch.",
    Icon: LuMessagesSquare,
  },
  {
    title: "Honest planning",
    text: "Scope, budget and timeline are agreed together before any work begins.",
    Icon: LuCalendarCheck,
  },
  {
    title: "Quality built in",
    text: "Careful QA before you review, and final testing before anything goes live.",
    Icon: LuBadgeCheck,
  },
  {
    title: "A partner after launch",
    text: "Support, upgrades and business guidance that continue long after go-live.",
    Icon: LuHandshake,
  },
]

/** The four strengths, each in one of the brand colours. */
const strengths: {
  title: string
  text: string
  chips: string[]
  Icon: IconType
  color: string
}[] = [
  {
    title: "Deep engineering strength",
    text: "A large team of experienced engineers across web, mobile and advanced software, so the right expert is always on your project.",
    chips: ["Web", "Mobile", "Advanced software"],
    Icon: LuCodeXml,
    color: "var(--palette-brand-purple)",
  },
  {
    title: "Every skill under one roof",
    text: "Product branding, UI/UX design, engineering and SEO sit in one team. No handovers between vendors and one point of accountability.",
    chips: ["Branding", "UI/UX", "Engineering", "SEO"],
    Icon: LuBlocks,
    color: "var(--palette-brand-orange)",
  },
  {
    title: "From brand to backend",
    text: "We have taken clients from a full company rebrand, with designs, graphics and illustrations, all the way to a finished web app, backend and mobile apps.",
    chips: ["Rebrand", "Web", "Backend", "Mobile"],
    Icon: LuLayers,
    color: "var(--palette-brand-teal)",
  },
  {
    title: "Growth that lasts",
    text: "We upgrade existing software, build our own products and support clients for the long term, which is why many of them keep working with us.",
    chips: ["Support", "Upgrades", "Long-term"],
    Icon: LuChartNoAxesCombined,
    color: "var(--palette-primary)",
  },
]

export function WhyChooseUsSection() {
  return (
    <section
      className={`sec ${styles.section}`}
      id={"why"}
      aria-labelledby={"h-why"}
    >
      <div className={"wrap"}>
        <div className={"sh"} data-reveal="rise">
          <div>
            <span className="kick">Why Exprovia</span>
            <h2 id={"h-why"}>
              {"A team you can "}
              <em className={styles.em}>{"trust with your business."}</em>
            </h2>
          </div>
          <p className={"lede"}>
            <b className={styles.name}>{"Exprovia LLC"}</b>
            {
              " is a software company that designs, builds and supports web, mobile and advanced software for businesses that need something dependable."
            }
          </p>
        </div>
        <div className={styles.layout}>
          <aside className={styles.panel} data-reveal="fade">
            <span className={styles.badge}>
              <span aria-hidden="true">
                <LuShieldCheck />
              </span>
              {"Built on trust"}
            </span>
            <h3>
              {"What you can "}
              <em>{"count on"}</em>
              {" when you work with us"}
            </h3>
            <ul className={styles.promises}>
              {promises.map(({ title, text, Icon }) => (
                <li key={title}>
                  <span className={styles.pi} aria-hidden="true">
                    <Icon />
                  </span>
                  <div>
                    <h4>{title}</h4>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className={styles.loc}>
              <LuMapPin aria-hidden="true" />
              {
                "Headquartered in Austin, Texas. Engineering hub in Rajshahi, Bangladesh."
              }
            </p>
          </aside>
          <ul className={`${styles.cards} m-slide`} data-reveal-group>
            {strengths.map(({ title, text, chips, Icon, color }) => (
              <li
                key={title}
                className={styles.card}
                style={{ "--a": color } as CSSProperties}
                data-reveal="fade"
              >
                <span className={styles.ico} aria-hidden="true">
                  <Icon />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
                <ul className={styles.chips} aria-label={`${title}: areas`}>
                  {chips.map((chip) => (
                    <li key={chip}>{chip}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
