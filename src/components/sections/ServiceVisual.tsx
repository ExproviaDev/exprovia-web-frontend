import type { ReactNode } from "react"
import styles from "./ServiceVisual.module.css"

type Kind =
  "agents" | "web" | "commerce" | "integration" | "growth" | "operations"

/* small reusable glyphs, drawn on a 24-unit grid around (x, y) */
function Check({ x, y, r = 10 }: { x: number; y: number; r?: number }) {
  const k = r / 10
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r="10" className={styles.okFill} />
      <path d="m-4.2 0.2 2.8 2.8 5.6-6" className={styles.okMark} />
    </g>
  )
}

function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0-8c.8 4.4 3.6 7.2 8 8-4.4.8-7.2 3.6-8 8-.8-4.4-3.6-7.2-8-8 4.4-.8 7.2-3.6 8-8Z"
    />
  )
}

function Panel(props: {
  x: number
  y: number
  w: number
  h: number
  kind: Kind
  r?: number
  className?: string
}) {
  const { x, y, w, h, kind, r = 14, className = styles.card } = props
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={r}
      className={className}
      filter={`url(#sv-${kind}-shadow)`}
    />
  )
}

const visuals: Record<
  Kind,
  { label: string; theme: string; drawing: (kind: Kind) => ReactNode }
> = {
  agents: {
    label:
      "AI agent conversation: a visitor asks for a demo, the agent books Thursday 2:30 PM and marks the lead as qualified",
    theme: styles.violet,
    drawing: (kind) => (
      <>
        <Panel kind={kind} x={40} y={26} w={400} h={248} />
        {/* header */}
        <circle cx="70" cy="54" r="15" className={styles.accentFill} />
        <g className={styles.onAccent}>
          <Sparkle x={70} y={54} s={0.85} />
        </g>
        <circle
          cx="81"
          cy="65"
          r="5"
          className={`${styles.live} ${styles.signal}`}
        />
        <text x="95" y="51" className={styles.h}>
          Exprovia Agent
        </text>
        <text x="95" y="68" className={styles.s}>
          Online · replies in 2s
        </text>
        <rect
          x="334"
          y="42"
          width="90"
          height="24"
          rx="12"
          className={styles.tint}
        />
        <text x="379" y="58.5" textAnchor="middle" className={styles.chip}>
          Website chat
        </text>
        <path d="M40 82h400" className={styles.rule} />

        {/* conversation */}
        <rect
          x="58"
          y="96"
          width="232"
          height="38"
          rx="12"
          className={styles.soft}
        />
        <text x="73" y="120" className={styles.b}>
          Can I book a demo for my team?
        </text>
        <rect
          x="186"
          y="144"
          width="236"
          height="38"
          rx="12"
          className={styles.accentFill}
        />
        <text x="201" y="168" className={`${styles.b} ${styles.inverse}`}>
          Sure — Thursday 2:30 PM works.
        </text>

        {/* outcomes */}
        <rect
          x="58"
          y="198"
          width="176"
          height="58"
          rx="12"
          className={styles.well}
        />
        <Check x={81} y={227} r={12} />
        <text x="101" y="223" className={styles.h2}>
          Lead qualified
        </text>
        <text x="101" y="241" className={styles.s}>
          Score 92 / 100
        </text>
        <g className={styles.reply}>
          <rect
            x="246"
            y="198"
            width="176"
            height="58"
            rx="12"
            className={styles.well}
          />
          <circle cx="269" cy="227" r="12" className={styles.tint} />
          <path
            d="M263 222h12v10h-12zM263 225.5h12M266.5 219.5v4M271.5 219.5v4"
            className={styles.icon}
          />
          <text x="289" y="223" className={styles.h2}>
            Meeting booked
          </text>
          <text x="289" y="241" className={styles.s}>
            Thu · 2:30 PM
          </text>
        </g>
      </>
    ),
  },
  web: {
    label:
      "A responsive website shown in a desktop browser and on a phone, with a performance score of 98",
    theme: styles.violet,
    drawing: (kind) => (
      <>
        <defs>
          <linearGradient id="sv-web-hero" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--palette-shade-7b61ff)" />
            <stop offset="1" stopColor="var(--palette-shade-ff9a6b)" />
          </linearGradient>
        </defs>
        {/* browser */}
        <Panel kind={kind} x={34} y={26} w={332} h={238} r={12} />
        <circle cx="51" cy="42" r="4" fill="var(--palette-shade-ff8f8f)" />
        <circle cx="64" cy="42" r="4" fill="var(--palette-shade-ffd27a)" />
        <circle cx="77" cy="42" r="4" fill="var(--palette-shade-5fdca0)" />
        <rect
          x="98"
          y="34"
          width="190"
          height="16"
          rx="8"
          className={styles.soft}
        />
        <path
          d="M108 40.5h6v5h-6zM109.5 40.5v-2a1.5 1.5 0 0 1 3 0v2"
          className={styles.iconMuted}
        />
        <text x="120" y="46" className={styles.xs}>
          yourbrand.com
        </text>
        <path d="M34 58h332" className={styles.rule} />

        {/* desktop page */}
        <rect
          x="50"
          y="70"
          width="14"
          height="14"
          rx="4"
          className={styles.accentFill}
        />
        <path d="M206 77h22m12 0h22m12 0h22" className={styles.line} />
        <rect
          x="50"
          y="102"
          width="62"
          height="14"
          rx="7"
          className={styles.tint}
        />
        <text x="50" y="140" className={styles.display}>
          Grow with AI
        </text>
        <text x="50" y="162" className={styles.display}>
          that works.
        </text>
        <path d="M50 180h120M50 192h96" className={styles.line} />
        <rect
          x="50"
          y="208"
          width="86"
          height="26"
          rx="13"
          className={styles.accentFill}
        />
        <text
          x="93"
          y="225"
          textAnchor="middle"
          className={`${styles.btn} ${styles.inverse}`}
        >
          Get started
        </text>
        <rect
          x="200"
          y="96"
          width="132"
          height="146"
          rx="10"
          fill="url(#sv-web-hero)"
        />
        <circle
          cx="300"
          cy="126"
          r="18"
          fill="var(--palette-white)"
          opacity="0.35"
        />
        <rect
          x="214"
          y="190"
          width="86"
          height="38"
          rx="8"
          fill="var(--palette-white)"
          opacity="0.9"
        />
        <path d="M224 203h44M224 215h30" className={styles.line} />

        {/* phone */}
        <g className={styles.reply}>
          <rect
            x="336"
            y="70"
            width="112"
            height="212"
            rx="20"
            className={styles.inkFill}
            filter={`url(#sv-${kind}-shadow)`}
          />
          <rect
            x="343"
            y="77"
            width="98"
            height="198"
            rx="14"
            fill="var(--palette-white)"
          />
          <rect
            x="376"
            y="82"
            width="32"
            height="7"
            rx="3.5"
            className={styles.inkFill}
          />
          <rect
            x="351"
            y="100"
            width="82"
            height="58"
            rx="8"
            fill="url(#sv-web-hero)"
          />
          <text x="351" y="178" className={styles.h2}>
            Grow with AI
          </text>
          <path d="M351 192h70M351 203h52" className={styles.lineThin} />
          <rect
            x="351"
            y="220"
            width="82"
            height="22"
            rx="11"
            className={styles.accentFill}
          />
          <text
            x="392"
            y="235"
            textAnchor="middle"
            className={`${styles.xs} ${styles.inverse}`}
          >
            Get started
          </text>
        </g>

        {/* score chip */}
        <Panel kind={kind} x={50} y={246} w={146} h={36} r={18} />
        <circle cx="70" cy="264" r="10" className={styles.gaugeTrack} />
        <circle
          cx="70"
          cy="264"
          r="10"
          className={styles.gauge}
          pathLength="100"
          strokeDasharray="98 100"
          transform="rotate(-90 70 264)"
        />
        <text x="70" y="267.5" textAnchor="middle" className={styles.micro}>
          98
        </text>
        <text x="88" y="268" className={styles.b}>
          Performance
        </text>
      </>
    ),
  },
  commerce: {
    label:
      "An online store product card with AI recommendations and a confirmation that an item was added to the cart",
    theme: styles.peach,
    drawing: (kind) => (
      <>
        <defs>
          <linearGradient id="sv-commerce-photo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--palette-shade-fff4ea)" />
            <stop offset="1" stopColor="var(--palette-shade-ffe2cc)" />
          </linearGradient>
          <linearGradient id="sv-commerce-bag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--palette-shade-c8794b)" />
            <stop offset="1" stopColor="var(--palette-shade-a65a32)" />
          </linearGradient>
        </defs>
        {/* product card */}
        <Panel kind={kind} x={34} y={26} w={198} h={248} />
        <rect
          x="44"
          y="36"
          width="178"
          height="132"
          rx="10"
          fill="url(#sv-commerce-photo)"
        />
        <ellipse
          cx="133"
          cy="152"
          rx="46"
          ry="5"
          fill="var(--palette-shade-a65a32)"
          opacity="0.14"
        />
        <path
          d="M112 90v-8a21 21 0 0 1 42 0v8"
          fill="none"
          stroke="var(--palette-shade-8a4526)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M100 88h66a6 6 0 0 1 6 5.6l4 50a6 6 0 0 1-6 6.4H96a6 6 0 0 1-6-6.4l4-50a6 6 0 0 1 6-5.6Z"
          fill="url(#sv-commerce-bag)"
        />
        <path
          d="M93 104h80"
          stroke="var(--palette-shade-8a4526)"
          strokeWidth="2"
          opacity="0.5"
        />
        <rect
          x="126"
          y="100"
          width="14"
          height="10"
          rx="2.5"
          fill="var(--palette-shade-f2c27b)"
        />
        <rect
          x="54"
          y="46"
          width="52"
          height="20"
          rx="10"
          fill="var(--palette-white)"
        />
        <text x="80" y="60" textAnchor="middle" className={styles.micro}>
          Bestseller
        </text>
        <text x="48" y="192" className={styles.h}>
          Commuter Tote
        </text>
        <text x="48" y="213" className={`${styles.h} ${styles.accentText}`}>
          $128
        </text>
        <g className={styles.star}>
          <path d="m168 201.5 2 4.3 4.6.5-3.4 3.2.9 4.6-4.1-2.3-4.1 2.3.9-4.6-3.4-3.2 4.6-.5Z" />
        </g>
        <text x="176" y="213" className={styles.s}>
          4.8
        </text>
        <rect
          x="44"
          y="228"
          width="178"
          height="34"
          rx="10"
          className={styles.inkFill}
        />
        <text
          x="133"
          y="250"
          textAnchor="middle"
          className={`${styles.btn} ${styles.inverse}`}
        >
          Add to cart
        </text>

        {/* recommendations */}
        <Panel kind={kind} x={246} y={26} w={200} h={168} />
        <g className={styles.accentGlyph}>
          <Sparkle x={267} y={50} s={0.8} />
        </g>
        <text x="282" y="55" className={styles.h2}>
          Picked for you
        </text>
        {[
          {
            y: 72,
            name: "Laptop sleeve",
            price: "$49",
            tone: "var(--palette-shade-e9d6c6)",
          },
          {
            y: 112,
            name: "Travel wallet",
            price: "$35",
            tone: "var(--palette-shade-d6dde9)",
          },
          {
            y: 152,
            name: "Rain cover",
            price: "$22",
            tone: "var(--palette-shade-d3e9dc)",
          },
        ].map(({ y, name, price, tone }, i) => (
          <g key={name}>
            {i > 0 && <path d={`M260 ${y - 4}h172`} className={styles.rule} />}
            <rect x="260" y={y + 2} width="28" height="28" rx="7" fill={tone} />
            <text x="298" y={y + 21} className={styles.b}>
              {name}
            </text>
            <text x="432" y={y + 21} textAnchor="end" className={styles.s}>
              {price}
            </text>
          </g>
        ))}

        {/* toast */}
        <g className={styles.reply}>
          <Panel
            kind={kind}
            x={246}
            y={208}
            w={200}
            h={60}
            className={styles.inkFill}
          />
          <Check x={272} y={238} r={12} />
          <text x="293" y="234" className={`${styles.h2} ${styles.inverse}`}>
            Added to cart
          </text>
          <text
            x="293"
            y="252"
            className={`${styles.s} ${styles.inverseMuted}`}
          >
            Basket value +18%
          </text>
        </g>
      </>
    ),
  },
  integration: {
    label:
      "CRM, ERP and document sources flow through an AI layer into a knowledge base with 12,480 records synced",
    theme: styles.green,
    drawing: (kind) => (
      <>
        {/* sources */}
        {[
          {
            y: 36,
            name: "CRM",
            sub: "Contacts",
            d: "M-4 -1a3 3 0 1 0 0-.1M-9 7c0-3 2.4-5 5-5s5 2 5 5M4 -3h5M4 1h5M4 5h3",
          },
          {
            y: 127,
            name: "ERP",
            sub: "Orders",
            d: "M-8-7h7v7h-7zM1-7h7v7h-7zM-8 2h7v6h-7zM1 2h7v6h-7z",
          },
          {
            y: 218,
            name: "Docs",
            sub: "PDFs & files",
            d: "M-6-8h8l5 5v11h-13zM2-8v5h5M-3 1h6M-3 4.5h6",
          },
        ].map(({ y, name, sub, d }) => (
          <g key={name}>
            <Panel kind={kind} x={32} y={y} w={128} h={48} r={12} />
            <rect
              x="42"
              y={y + 10}
              width="28"
              height="28"
              rx="8"
              className={styles.tint}
            />
            <path
              transform={`translate(56 ${y + 24})`}
              d={d}
              className={styles.icon}
            />
            <text x="80" y={y + 22} className={styles.h2}>
              {name}
            </text>
            <text x="80" y={y + 38} className={styles.xs}>
              {sub}
            </text>
          </g>
        ))}

        {/* connections */}
        {[
          "M160 60C184 60 178 150 204 150",
          "M160 151H204",
          "M160 242C184 242 178 150 204 150",
          "M300 150H330",
        ].map((d) => (
          <g key={d}>
            <path d={d} className={styles.route} />
            <path d={d} className={styles.travel} />
          </g>
        ))}

        {/* AI layer */}
        <Panel
          kind={kind}
          x={204}
          y={112}
          w={96}
          h={76}
          r={16}
          className={styles.inkFill}
        />
        <g className={styles.hotGlyph}>
          <Sparkle x={252} y={139} s={1.1} />
        </g>
        <text
          x="252"
          y="173"
          textAnchor="middle"
          className={`${styles.b} ${styles.inverse}`}
        >
          AI layer
        </text>

        {/* destination */}
        <Panel kind={kind} x={330} y={52} w={118} h={196} />
        <text x="344" y="78" className={styles.xs}>
          Records synced
        </text>
        <text x="344" y="106" className={styles.stat}>
          12,480
        </text>
        <rect
          x="344"
          y="118"
          width="90"
          height="6"
          rx="3"
          className={styles.soft}
        />
        <rect
          x="344"
          y="118"
          width="76"
          height="6"
          rx="3"
          className={styles.accentFill}
        />
        {["CRM", "ERP", "Docs"].map((name, i) => (
          <g key={name}>
            <path d={`M344 ${140 + i * 34}h90`} className={styles.rule} />
            <Check x={352} y={158 + i * 34} r={8} />
            <text x="366" y={162.5 + i * 34} className={styles.b}>
              {name}
            </text>
            <circle
              cx="430"
              cy={158 + i * 34}
              r="4"
              className={`${styles.live} ${styles.signal}`}
            />
          </g>
        ))}
      </>
    ),
  },
  growth: {
    label:
      "A search result ranking first for an AI automation query, with organic traffic up 64 percent",
    theme: styles.violet,
    drawing: (kind) => (
      <>
        <defs>
          <linearGradient id="sv-growth-area" x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0"
              stopColor="var(--palette-brand-purple)"
              stopOpacity="var(--gradient-opacity-service-growth-fill)"
            />
            <stop
              offset="1"
              stopColor="var(--palette-brand-purple)"
              stopOpacity="var(--gradient-opacity-clear)"
            />
          </linearGradient>
        </defs>
        <Panel kind={kind} x={34} y={26} w={412} h={150} />
        <rect
          x="50"
          y="40"
          width="380"
          height="34"
          rx="17"
          className={styles.soft}
        />
        <circle cx="70" cy="56" r="6" className={styles.iconMuted} />
        <path d="m74.5 60.5 4 4" className={styles.iconMuted} />
        <text x="88" y="61.5" className={styles.b}>
          ai automation agency
        </text>

        <circle cx="60" cy="98" r="9" className={styles.accentFill} />
        <text
          x="60"
          y="101.5"
          textAnchor="middle"
          className={`${styles.micro} ${styles.inverse}`}
        >
          Y
        </text>
        <text x="76" y="95" className={styles.xsInk}>
          Your Brand
        </text>
        <text x="76" y="108" className={styles.xs}>
          yourbrand.com › services
        </text>
        <text x="50" y="134" className={`${styles.h} ${styles.link}`}>
          AI automation for growing teams
        </text>
        <path d="M50 150h300M50 162h220" className={styles.lineThin} />
        <rect
          x="364"
          y="88"
          width="66"
          height="24"
          rx="12"
          className={styles.okFill}
        />
        <text
          x="397"
          y="104"
          textAnchor="middle"
          className={`${styles.chip} ${styles.okText}`}
        >
          Rank #1
        </text>

        <g className={styles.reply}>
          <Panel kind={kind} x={34} y={190} w={412} h={86} />
          <text x="52" y="214" className={styles.xs}>
            Organic traffic
          </text>
          <text x="52" y="244" className={`${styles.stat} ${styles.okText}`}>
            +64%
          </text>
          <text x="52" y="262" className={styles.xs}>
            vs last quarter
          </text>
          <path d="M176 262h252" className={styles.rule} />
          <path
            d="M176 254 210 246 244 249 278 234 312 236 346 220 380 216 422 204V262H176Z"
            fill="url(#sv-growth-area)"
          />
          <path
            d="M176 254 210 246 244 249 278 234 312 236 346 220 380 216 422 204"
            className={styles.chart}
            pathLength="100"
          />
          <circle
            cx="422"
            cy="204"
            r="5"
            className={styles.accentFill}
            stroke="var(--palette-white)"
            strokeWidth="2.5"
          />
        </g>
      </>
    ),
  },
  operations: {
    label:
      "A release checklist with security tests, privacy redaction, evaluation and human approval all passed",
    theme: styles.green,
    drawing: (kind) => (
      <>
        <Panel kind={kind} x={34} y={26} w={412} h={250} />
        <text x="54" y="58" className={styles.h}>
          Release checks
        </text>
        <rect
          x="330"
          y="40"
          width="98"
          height="26"
          rx="13"
          className={styles.okFill}
        />
        <circle
          cx="345"
          cy="53"
          r="4"
          className={`${styles.live} ${styles.signal}`}
        />
        <text x="355" y="57.5" className={`${styles.chip} ${styles.okText}`}>
          Ready to ship
        </text>
        <path d="M34 78h412" className={styles.rule} />
        {[
          { label: "Prompt-injection tests", meta: "48 / 48 passed" },
          { label: "PII redaction", meta: "Enabled" },
          { label: "Answer accuracy eval", meta: "98.6%" },
          { label: "Human approval", meta: "Signed off" },
        ].map(({ label, meta }, i) => {
          const y = 98 + i * 36
          return (
            <g key={label} className={i === 3 ? styles.reply : undefined}>
              {i > 0 && (
                <path d={`M54 ${y - 18}h372`} className={styles.ruleSoft} />
              )}
              <Check x={66} y={y} r={10} />
              <text x="86" y={y + 5} className={styles.b}>
                {label}
              </text>
              <text x="426" y={y + 5} textAnchor="end" className={styles.s}>
                {meta}
              </text>
            </g>
          )
        })}
        <path d="M34 238h412" className={styles.rule} />
        <text x="54" y="262" className={styles.s}>
          Avg. cost per 1k requests
        </text>
        <text x="426" y="262" textAnchor="end" className={styles.h2}>
          $0.42
          <tspan className={styles.okText} dx="6">
            ↓ 31%
          </tspan>
        </text>
      </>
    ),
  },
}

export function ServiceVisual({ kind }: { kind: Kind }) {
  const { label, theme, drawing } = visuals[kind]
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 480 300"
      className={`${styles.visual} ${theme}`}
    >
      <defs>
        <pattern
          id={`sv-${kind}-dots`}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1" className={styles.dot} />
        </pattern>
        <radialGradient id={`sv-${kind}-glow`} cx="0.85" cy="0.1" r="0.7">
          <stop
            offset="0"
            className={styles.glowStop}
            stopOpacity="var(--gradient-opacity-service-glow)"
          />
          <stop
            offset="1"
            className={styles.glowStop}
            stopOpacity="var(--gradient-opacity-clear)"
          />
        </radialGradient>
        <filter
          id={`sv-${kind}-shadow`}
          x="-20%"
          y="-20%"
          width="140%"
          height="150%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow
            dx="0"
            dy="1"
            stdDeviation="1"
            floodColor="var(--palette-ink)"
            floodOpacity="0.06"
          />
          <feDropShadow
            dx="0"
            dy="10"
            stdDeviation="12"
            floodColor="var(--palette-ink)"
            floodOpacity="0.1"
          />
        </filter>
      </defs>
      <rect width="480" height="300" className={styles.backdrop} />
      <rect width="480" height="300" fill={`url(#sv-${kind}-glow)`} />
      <rect width="480" height="300" fill={`url(#sv-${kind}-dots)`} />
      {drawing(kind)}
    </svg>
  )
}
