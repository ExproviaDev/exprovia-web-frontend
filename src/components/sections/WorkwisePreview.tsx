import styles from "./WorkwisePreview.module.css"

const metrics = [
  {
    label: "Headcount",
    value: "248",
    note: "+6 this month",
    tone: styles.up,
    bar: 100,
  },
  {
    label: "Present today",
    value: "231",
    note: "93% rate",
    tone: styles.up,
    bar: 93,
  },
  {
    label: "On leave",
    value: "17",
    note: "5 back Monday",
    tone: styles.flat,
    bar: 7,
  },
]

const requests = [
  {
    initials: "NR",
    name: "Nadia Rahman",
    detail: "Annual leave · 3 days",
    status: "Approved",
    hue: "var(--palette-violet)",
  },
  {
    initials: "TB",
    name: "Tom Becker",
    detail: "Overtime · 6 hrs",
    status: "In review",
    hue: "var(--palette-brand-orange)",
  },
  {
    initials: "PS",
    name: "Priya Shah",
    detail: "Sick leave · 1 day",
    status: "Approved",
    hue: "var(--palette-brand-teal)",
  },
]

/* outline icons on a 24-unit grid */
const icons = {
  home: "M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  people:
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c1.8.8 3 2.6 3 5.5",
  calendar:
    "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  wallet:
    "M4 7a2 2 0 0 1 2-2h12v4M4 7v11a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2zM16 14.5h.01",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4",
  send: "M4 12 20 4l-6 16-3-7z",
  spark:
    "M12 3c.9 4.6 3.9 7.6 8.5 8.5-4.6.9-7.6 3.9-8.5 8.5-.9-4.6-3.9-7.6-8.5-8.5C8.1 10.6 11.1 7.6 12 3z",
} as const

function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}

export function WorkwisePreview() {
  return (
    <figure className={styles.figure}>
      <div className={styles.dashboard}>
        <div className={styles.sidebar} aria-hidden="true">
          <span className={styles.symbol}>W</span>
          {(["home", "people", "calendar", "wallet", "chart"] as const).map(
            (name, i) => (
              <span
                key={name}
                className={
                  i === 0 ? `${styles.nav} ${styles.active}` : styles.nav
                }
              >
                <Icon d={icons[name]} size={17} />
              </span>
            ),
          )}
        </div>

        <div className={styles.main}>
          <div className={styles.topbar} aria-hidden="true">
            <span className={styles.crumb}>
              <b>Workwise</b>
              <span>/</span>Overview
            </span>
            <span className={styles.search}>
              <Icon d={icons.search} size={14} />
              Search people, requests…
            </span>
            <span className={styles.bell}>
              <Icon d={icons.bell} size={16} />
            </span>
            <span className={styles.me}>HR</span>
          </div>

          <div className={styles.workspace}>
            <div className={styles.head}>
              <div>
                <h4>Workforce overview</h4>
                <p>Today · All teams</p>
              </div>
              <span className={styles.live}>Live</span>
            </div>

            <dl className={styles.metrics}>
              {metrics.map(({ label, value, note, tone, bar }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    <span className={styles.value}>{value}</span>
                    <span className={`${styles.note} ${tone}`}>{note}</span>
                    <span className={styles.meter} aria-hidden="true">
                      <i style={{ width: `${bar}%` }} />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>

            <div className={styles.panels}>
              <section className={styles.panel}>
                <h5>
                  Leave approvals
                  <span className={styles.count}>3</span>
                </h5>
                <ul className={styles.requests}>
                  {requests.map(({ initials, name, detail, status, hue }) => (
                    <li key={name}>
                      <span
                        className={styles.avatar}
                        style={{ background: hue }}
                        aria-hidden="true"
                      >
                        {initials}
                      </span>
                      <span className={styles.who}>
                        <b>{name}</b>
                        <small>{detail}</small>
                      </span>
                      <span
                        className={
                          status === "Approved"
                            ? styles.approved
                            : styles.pending
                        }
                      >
                        {status}
                      </span>
                    </li>
                  ))}
                </ul>
                <span className={styles.all} aria-hidden="true">
                  View all requests →
                </span>
              </section>

              <section className={`${styles.panel} ${styles.assistant}`}>
                <h5>
                  <span className={styles.bot} aria-hidden="true">
                    <Icon d={icons.spark} size={13} />
                  </span>
                  AI policy assistant
                </h5>
                <div className={styles.chat}>
                  <p className={styles.ask}>How do I request leave?</p>
                  <p className={styles.answer}>
                    Pick your dates under Leave → New request. Your manager is
                    notified to approve it.
                    <span className={styles.source}>Leave policy · §2.1</span>
                  </p>
                </div>
                <span className={styles.input} aria-hidden="true">
                  Ask about any policy…
                  <span className={styles.send}>
                    <Icon d={icons.send} size={12} />
                  </span>
                </span>
              </section>
            </div>
          </div>
        </div>
      </div>
      <figcaption>Workwise dashboard preview · sample data</figcaption>
    </figure>
  )
}
