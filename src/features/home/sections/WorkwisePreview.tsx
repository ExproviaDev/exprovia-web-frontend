import styles from "./WorkwisePreview.module.css"

const metrics = [
  { label: "Headcount", value: "248" },
  { label: "Present today", value: "231" },
  { label: "On leave", value: "17" },
]

export function WorkwisePreview() {
  return (
    <figure className={styles.figure}>
      <div className={styles.dashboard}>
        <div className={styles.header}>
          <span className={styles.symbol} aria-hidden="true">
            W
          </span>
          <div>
            <strong>Workwise</strong>
            <small>HR workspace</small>
          </div>
          <span className={styles.preview}>Preview</span>
        </div>
        <div className={styles.workspace}>
          <h4>Workforce overview</h4>
          <dl className={styles.metrics}>
            {metrics.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.workflows}>
            <div className={styles.workflow}>
              <h5>Leave approvals</h5>
              <div className={styles.request}>
                <span>Annual leave</span>
                <span className={styles.approved}>Approved</span>
              </div>
              <div className={styles.request}>
                <span>Overtime claim</span>
                <span className={styles.pending}>In review</span>
              </div>
            </div>
            <div className={`${styles.workflow} ${styles.assistant}`}>
              <h5>
                <span className={styles.spark} aria-hidden="true">
                  ✦
                </span>{" "}
                AI policy assistant
              </h5>
              <p>How do I request leave?</p>
              <p className={styles.reply}>
                Choose your dates. Your manager is notified for approval.
              </p>
            </div>
          </div>
        </div>
      </div>
      <figcaption>Workwise dashboard preview · sample data</figcaption>
    </figure>
  )
}
