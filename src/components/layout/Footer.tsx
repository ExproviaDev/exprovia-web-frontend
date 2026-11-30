import Image from "next/image"
import Link from "next/link"
import { anchors } from "@/config/routes"
import { ChatLink } from "@/features/chat/ChatLink"
import { megaMenus, type NavLink } from "@/config/navigation"
import { site } from "@/config/site"
import { ScrollTopLink } from "@/components/ScrollTopLink"
import styles from "./Footer.module.css"

const [services, solutions] = megaMenus

const columns: { title: string; links: readonly NavLink[] }[] = [
  {
    title: "Services",
    links: services.columns.map(({ title }) => ({
      label: title,
      href: anchors.services,
    })),
  },
  {
    title: "Industries",
    links: solutions.columns[0].links.slice(0, 6),
  },
  {
    title: "Company",
    links: [
      { label: "About Exprovia", href: anchors.company },
      { label: "Featured work", href: anchors.work },
      { label: "Client reviews", href: anchors.reviews },
      { label: "Discovery Sprint", href: anchors.sprint },
      { label: "Insights", href: anchors.insights },
      { label: "Contact", href: anchors.contact },
    ],
  },
]

function Icon({ d }: { d: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={up ? "M12 19V5M6 11l6-6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
    </svg>
  )
}

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.cta} data-reveal="rise">
          <div>
            <p className={styles.eyebrow}>Let&apos;s build together</p>
            <h2>Have an idea worth automating?</h2>
            <p className={styles.lead}>
              Tell us where your team loses time. We reply within one business
              day with practical next steps, whether you hire us or not.
            </p>
          </div>
          <div className={styles.actions}>
            <Link className="btn pri lg" href={anchors.contact}>
              Book a consultation <Arrow />
            </Link>
            <ChatLink className={`btn lg ${styles.ghost}`}>
              Talk to our AI
            </ChatLink>
          </div>
        </div>

        <div className={styles.columns} data-reveal="fade">
          <div className={styles.brand}>
            <ScrollTopLink className={styles.logo}>
              <Image
                src="/brand/exprovia-white.png"
                alt={site.name}
                width={500}
                height={147}
                unoptimized
              />
            </ScrollTopLink>
            <p>
              We design, build and run AI agents, automations and software that
              do real work for growing businesses.
            </p>
            <ul className={styles.contact}>
              <li>
                <Link href={anchors.contact}>
                  <span className={styles.icon} aria-hidden="true">
                    <Icon d="M8 3v3M16 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
                  </span>
                  <span>
                    <b>Book a free 30-minute call</b>
                    <small>Reply within one business day</small>
                  </span>
                </Link>
              </li>
              <li>
                <Link href={anchors.ai}>
                  <span className={styles.icon} aria-hidden="true">
                    <Icon d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12zM9 12h.01M12 12h.01M15 12h.01" />
                  </span>
                  <span>
                    <b>See our AI agent at work</b>
                    <small>From inquiry to booked meeting</small>
                  </span>
                </Link>
              </li>
              {site.email && (
                <li>
                  <a href={`mailto:${site.email}`}>
                    <span className={styles.icon} aria-hidden="true">
                      <Icon d="M4 6h16v12H4zM4 7l8 6 8-6" />
                    </span>
                    <span>
                      <b>{site.email}</b>
                      <small>Email us directly</small>
                    </span>
                  </a>
                </li>
              )}
            </ul>
            <Link className={styles.rating} href={anchors.reviews}>
              <span aria-hidden="true">★★★★★</span>
              4.9 average from 593+ client reviews
            </Link>
          </div>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={`Footer ${title.toLowerCase()}`}>
              <h3>{title}</h3>
              <ul>
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link href={href}>
                      {label}
                      <Arrow />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <svg
          className={styles.wordmark}
          viewBox="12 44 774 189"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id="footer-wordmark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.92" />
              <stop offset="0.45" stopColor="#d8cfff" stopOpacity="0.6" />
              <stop offset="0.8" stopColor="#8f7cff" stopOpacity="0.18" />
              <stop offset="1" stopColor="#8f7cff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* each glyph is pinned to an absolute x so the dot below stays on
              the "i" in every browser, regardless of font hinting, kerning or
              letter-spacing support (mobile Safari drifted otherwise) */}
          <text
            x="0 119 222.2 337.2 415.8 524.4 627.8 676"
            y="190"
            fill="url(#footer-wordmark)"
          >
            {site.name}
          </text>
          {/* the dot of the "i" in the logo's green (measured from the glyph) */}
          <circle className={styles.dot} cx="653.5" cy="62.5" r="17" />
        </svg>
        <div className={styles.bottom}>
          <small>
            © {new Date().getUTCFullYear()} {site.name}. All rights reserved.
          </small>
          <ScrollTopLink className={styles.top}>
            Back to top <Arrow up />
          </ScrollTopLink>
        </div>
      </div>
    </footer>
  )
}
