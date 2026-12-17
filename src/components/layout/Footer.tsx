import Image from "next/image"
import Link from "next/link"
import { ChatLink } from "@/components/widgets/ChatLink"
import type { FooterNavigation } from "@/types/api.types"
import { site } from "@/config/site"
import { anchors } from "@/config/routes"
import { ScrollTopLink } from "@/components/ui/ScrollTopLink"
import styles from "./Footer.module.css"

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

export function Footer({
  footer,
  columns,
}: {
  footer?: FooterNavigation
  columns: FooterNavigation["columns"]
}) {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <div className={styles.cta} data-reveal="rise">
          <div>
            <p className={styles.eyebrow}>Let&rsquo;s build together</p>
            <h2>Ready to build smarter software for your business?</h2>
            <p className={styles.lead}>
              Share your goals with us. Within one business day, we will reply
              with practical recommendations and a clear next step.
            </p>
          </div>
          {footer && (
            <div className={styles.actions}>
              <Link className="btn pri lg" href={footer.consultation.href}>
                {footer.consultation.label} <Arrow />
              </Link>
              <ChatLink
                className={`btn lg ${styles.ghost}`}
                href={footer.chat.href}
              >
                {footer.chat.label}
              </ChatLink>
            </div>
          )}
          {/* The AI Discovery Sprint offer, which links such as "See the
              Discovery Sprint" reach at /#sprint. */}
          <div className={styles.sprint} id="sprint">
            <div>
              <p className={styles.sprintKick}>AI Discovery Sprint</p>
              <h3>
                Not sure where AI fits in your business? Find out in 10 days.
              </h3>
              <p>
                A prioritized use case map, a working prototype and a priced
                implementation roadmap. Fixed price from $1,500.
              </p>
            </div>
            <ul className={styles.sprintList}>
              {["Use case map", "Working prototype", "Costed roadmap"].map(
                (item) => (
                  <li key={item}>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      aria-hidden="true"
                    >
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                    {item}
                  </li>
                ),
              )}
            </ul>
            <Link className={`btn lg ${styles.ghost}`} href={anchors.contact}>
              Book a Discovery Sprint <Arrow />
            </Link>
          </div>
        </div>

        <div className={styles.columns} data-reveal="fade">
          <div className={styles.brand}>
            <ScrollTopLink className={styles.logo}>
              <Image
                src="/brand/exprovia-logo-white.svg"
                alt={site.name}
                width={2280}
                height={346}
                unoptimized
              />
            </ScrollTopLink>
            <p>
              {site.name} is an AI software development company building AI
              agents, business automation, websites and mobile apps for growing
              businesses worldwide.
            </p>
            <ul className={styles.contact}>
              {footer?.contacts.map(({ href, label, detail, kind }) => (
                <li key={kind}>
                  <Link href={href}>
                    <span className={styles.icon} aria-hidden="true">
                      <Icon
                        d={
                          kind === "calendar"
                            ? "M8 3v3M16 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"
                            : "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12zM9 12h.01M12 12h.01M15 12h.01"
                        }
                      />
                    </span>
                    <span>
                      <b>{label}</b>
                      <small>{detail}</small>
                    </span>
                  </Link>
                </li>
              ))}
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
              <li>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.full)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className={styles.icon} aria-hidden="true">
                    <Icon d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
                  </span>
                  <span>
                    <b>{site.address.street}</b>
                    <small>
                      {site.address.city}, {site.address.region}{" "}
                      {site.address.postalCode}
                    </small>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.engineeringHub.full)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className={styles.icon} aria-hidden="true">
                    <Icon d="M4 21V9l8-5 8 5v12M9 21v-6h6v6" />
                  </span>
                  <span>
                    <b>Engineering hub</b>
                    <small>{site.engineeringHub.full}</small>
                  </span>
                </a>
              </li>
            </ul>
            {footer?.rating && (
              <Link className={styles.rating} href={footer.rating.href}>
                <span aria-hidden="true">★★★★★</span>
                {footer.rating.label}
              </Link>
            )}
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
              <stop
                offset="0"
                stopColor="var(--palette-white)"
                stopOpacity="var(--gradient-opacity-footer-highlight)"
              />
              <stop
                offset="0.45"
                stopColor="var(--palette-shade-d8cfff)"
                stopOpacity="var(--gradient-opacity-footer-midpoint)"
              />
              <stop
                offset="0.8"
                stopColor="var(--palette-shade-8f7cff)"
                stopOpacity="var(--gradient-opacity-footer-edge)"
              />
              <stop
                offset="1"
                stopColor="var(--palette-shade-8f7cff)"
                stopOpacity="var(--gradient-opacity-clear)"
              />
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
