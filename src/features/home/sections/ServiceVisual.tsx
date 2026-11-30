import styles from "./ServiceVisual.module.css"

const visuals = {
  agents: {
    label: "A customer request is qualified and approved",
    theme: styles.violet,
    drawing: (
      <>
        <path
          d="M94 136h389a21 21 0 0 1 21 21v38a21 21 0 0 1-21 21H126l-32 22v-22a21 21 0 0 1-21-21v-38a21 21 0 0 1 21-21Z"
          className={styles.tint}
        />
        <text x="112" y="187">
          Book a product demo
        </text>
        <g className={styles.reply}>
          <path
            d="M174 250h370a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22v20l-32-20H174a22 22 0 0 1-22-22v-44a22 22 0 0 1 22-22Z"
            className={styles.mint}
          />
          <text x="188" y="306">
            ✓ Lead qualified
          </text>
        </g>
        <circle cx="551" cy="97" r="12" className={styles.signal} />
      </>
    ),
  },
  web: {
    label: "A website adapts from desktop to a mobile layout",
    theme: styles.violet,
    drawing: (
      <>
        <rect
          x="78"
          y="144"
          width="376"
          height="190"
          rx="18"
          className={styles.dark}
        />
        <rect
          x="94"
          y="164"
          width="344"
          height="150"
          rx="10"
          className={styles.white}
        />
        <rect
          x="112"
          y="185"
          width="290"
          height="59"
          rx="9"
          className={styles.tint}
        />
        <path
          d="M112 271h109m19 0h161m-289 19h289"
          className={styles.skeleton}
        />
        <text x="132" y="223">
          Desktop
        </text>
        <g className={styles.reply}>
          <rect
            x="455"
            y="181"
            width="107"
            height="168"
            rx="23"
            className={styles.dark}
          />
          <rect
            x="468"
            y="198"
            width="81"
            height="133"
            rx="12"
            className={styles.mint}
          />
          <path
            d="M483 226h51m-51 25h51m-51 25h34"
            className={styles.skeleton}
          />
          <text x="458" y="378" className={styles.small}>
            Mobile
          </text>
        </g>
      </>
    ),
  },
  commerce: {
    label: "A recommended product is added to the cart",
    theme: styles.peach,
    drawing: (
      <>
        <rect
          x="76"
          y="137"
          width="216"
          height="174"
          rx="19"
          className={styles.white}
        />
        <rect
          x="312"
          y="137"
          width="252"
          height="174"
          rx="19"
          className={styles.tint}
        />
        <path
          d="M137 197h92l13 74H124l13-74Zm26-1v-13a20 20 0 0 1 40 0v13"
          className={styles.bag}
        />
        <text x="335" y="199">
          Best match
        </text>
        <text x="335" y="250" className={styles.small}>
          Commuter bag
        </text>
        <g className={styles.reply}>
          <rect
            x="298"
            y="282"
            width="258"
            height="60"
            rx="27"
            className={styles.mint}
          />
          <text x="321" y="322" className={styles.small}>
            ✓ Added to cart
          </text>
        </g>
      </>
    ),
  },
  integration: {
    label: "CRM and document sources send records into one data pipeline",
    theme: styles.green,
    drawing: (
      <>
        <rect
          x="77"
          y="144"
          width="173"
          height="73"
          rx="20"
          className={styles.white}
        />
        <rect
          x="77"
          y="249"
          width="173"
          height="73"
          rx="20"
          className={styles.white}
        />
        <text x="115" y="190">
          CRM
        </text>
        <text x="115" y="295">
          Docs
        </text>
        <path
          d="M250 179h23c51 0 40 54 76 54h40M250 285h24c51 0 39-52 75-52"
          className={styles.route}
        />
        <path
          d="M250 179h23c51 0 40 54 76 54h40M250 285h24c51 0 39-52 75-52"
          className={styles.travel}
        />
        <rect
          x="389"
          y="186"
          width="172"
          height="95"
          rx="21"
          className={styles.dark}
        />
        <text x="414" y="246" className={styles.inverse}>
          Synced
        </text>
        <circle cx="475" cy="306" r="9" className={styles.signal} />
      </>
    ),
  },
  growth: {
    label: "A search audit compares the existing page with an improved result",
    theme: styles.violet,
    drawing: (
      <>
        <rect
          x="77"
          y="145"
          width="486"
          height="67"
          rx="23"
          className={styles.white}
        />
        <circle cx="112" cy="176" r="13" className={styles.outline} />
        <path d="m121 185 10 10" className={styles.outline} />
        <text x="152" y="188">
          Search preview
        </text>
        <path d="M87 327h467" className={styles.skeleton} />
        <path
          d="m106 306 79-31 77 12 87-32 88 8 92-41"
          className={styles.chart}
          pathLength="100"
        />
        <circle cx="529" cy="222" r="11" className={styles.signal} />
      </>
    ),
  },
  operations: {
    label: "Guardrail checks and human approval enable a controlled rollout",
    theme: styles.green,
    drawing: (
      <>
        <path
          d="M155 148l75 29v55c0 52-33 84-75 105-42-21-75-53-75-105v-55Z"
          className={styles.dark}
        />
        <path d="m122 231 25 25 49-56" className={styles.check} />
        <rect
          x="273"
          y="148"
          width="290"
          height="179"
          rx="19"
          className={styles.white}
        />
        <text x="299" y="210">
          Guardrails on
        </text>
        <path d="M299 236h221" className={styles.skeleton} />
        <g className={styles.reply}>
          <text x="299" y="288" className={styles.small}>
            ✓ Pilot approved
          </text>
        </g>
      </>
    ),
  },
} as const

const headings = {
  agents: "Agent inbox",
  web: "Responsive preview",
  commerce: "AI recommendations",
  integration: "Data pipeline",
  growth: "Search audit",
  operations: "Release checks",
} as const

export function ServiceVisual({ kind }: { kind: keyof typeof visuals }) {
  const { label, theme, drawing } = visuals[kind]
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 640 400"
      className={`${styles.visual} ${theme}`}
    >
      <rect width="640" height="400" className={styles.backdrop} />
      <rect
        x="49"
        y="39"
        width="542"
        height="322"
        rx="28"
        className={styles.frame}
      />
      <text x="79" y="103" className={styles.title}>
        {headings[kind]}
      </text>
      {drawing}
    </svg>
  )
}
