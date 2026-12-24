import type { ReactNode } from "react"

/**
 * Line icons for the service cards on a category page, drawn in a 24 × 24
 * box with the text colour. The API sends no icon per service, so one is
 * picked from words in the service's name or feature. Safe in Server and
 * Client Components (the cards also render after "Load more").
 */
const icons = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="9" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="5" rx="2" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="2" />
      <rect x="3.5" y="15.5" width="7" height="5" rx="2" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </>
  ),
  kanban: (
    <>
      <rect x="3.5" y="4" width="5" height="16" rx="1.5" />
      <rect x="10" y="4" width="5" height="10" rx="1.5" />
      <rect x="16.5" y="4" width="4" height="13" rx="1.5" />
    </>
  ),
  phone: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="3" />
      <path d="M10.5 18.5h3" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2.5" />
      <path d="M9 20h6M12 16v4" />
    </>
  ),
  workflow: (
    <>
      <rect x="3" y="4" width="6" height="6" rx="1.5" />
      <rect x="15" y="14" width="6" height="6" rx="1.5" />
      <path d="M9 7h3a3 3 0 0 1 3 3v4" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  code: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17.5" cy="9" r="2.5" />
      <path d="M17 14.2c2.4.3 4 2.2 4 4.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" />
    </>
  ),
  chart: <path d="M5 20v-7M12 20V5M19 20v-10" />,
  install: <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14" />,
  sync: (
    <path d="M20 11a8 8 0 0 0-14-4M4 5v3.5h3.5M4 13a8 8 0 0 0 14 4M20 19v-3.5h-3.5" />
  ),
  gauge: (
    <>
      <path d="M4.5 17a8.5 8.5 0 1 1 15 0" />
      <path d="M12 13.5l4-4" />
      <circle cx="12" cy="14" r="1" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" />
      <path d="M10 21h4" />
    </>
  ),
  cloud: (
    <path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A4 4 0 0 1 17.5 18z" />
  ),
  pen: (
    <path d="M4 20h7M14.5 5.5l4 4M16.6 3.4a2 2 0 0 1 2.9 0l1.1 1.1a2 2 0 0 1 0 2.9L9.5 18.5 4 20l1.5-5.5z" />
  ),
  plug: (
    <>
      <path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0z" />
      <path d="M12 16.5V21" />
    </>
  ),
  spark: (
    <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z" />
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
} satisfies Record<string, ReactNode>

export type GlyphName = keyof typeof icons

/** Words in a service or feature, and the icon they suggest. First wins. */
const rules: readonly [RegExp, GlyphName][] = [
  [/progressive|pwa|install/i, "install"],
  [/offline|sync/i, "sync"],
  [/performance|speed|fast|responsive/i, "gauge"],
  [/notification|alert|push/i, "bell"],
  [/marketplace|booking platform|e-?commerce|shop|store/i, "bag"],
  [/crm|erp|pipeline|kanban/i, "kanban"],
  [/mobile|ios|android|react native|flutter|swift|kotlin/i, "phone"],
  [/desktop|windows|macos|electron/i, "monitor"],
  [/portal|dashboard|admin|web app/i, "dashboard"],
  [/secure|security|access|auth|permission|role/i, "lock"],
  [/account|customer|provider|user|team|member/i, "users"],
  [/availability|booking|schedul|calendar/i, "calendar"],
  [/payment|billing|stripe|subscription|checkout/i, "card"],
  [/report|analytic|insight|metric/i, "chart"],
  [/record|data|database|storage/i, "database"],
  [/workflow|automat|process/i, "workflow"],
  [/cloud|devops|deploy|aws|hosting/i, "cloud"],
  [/design|ui|ux|figma|prototype|wireframe|brand/i, "pen"],
  [/api|integration|connect|graphql|rest/i, "plug"],
  [/\bai\b|agent|chatbot|llm|model/i, "spark"],
  [/architecture|code|maintainable|front-?end|back-?end|stack/i, "code"],
]

export function glyphFor(text: string, fallback: GlyphName = "check") {
  return rules.find(([pattern]) => pattern.test(text))?.[1] ?? fallback
}

/** One icon as a standalone <svg>. */
export function Glyph({ name, size = 18 }: { name: GlyphName; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}

/** Where the three small icons sit around the main one, per card. */
const layouts: readonly (readonly [number, number])[][] = [
  [
    [38, 36],
    [206, 44],
    [172, 122],
  ],
  [
    [34, 64],
    [200, 28],
    [196, 112],
  ],
  [
    [44, 30],
    [204, 72],
    [70, 124],
  ],
  [
    [30, 86],
    [196, 34],
    [150, 126],
  ],
]

/**
 * A cluster of connected icons: the service's own icon in the middle and up
 * to three of its features around it. Decorative.
 */
export function GlyphCluster({
  main,
  satellites,
  layout,
  className,
}: {
  main: GlyphName
  satellites: readonly GlyphName[]
  /** Which of the four arrangements to use. */
  layout: number
  className?: string
}) {
  const points = layouts[layout % layouts.length] ?? layouts[0]!
  const shown = satellites.slice(0, 3)
  return (
    <svg
      className={className}
      viewBox="0 0 240 150"
      aria-hidden="true"
      focusable="false"
      data-glyph=""
    >
      <circle cx="120" cy="75" r="62" data-part="halo" />
      {shown.map((_, i) => (
        <path
          key={`l${i}`}
          d={`M120 75L${points[i]![0]} ${points[i]![1]}`}
          data-part="line"
        />
      ))}
      {shown.map((name, i) => {
        const [x, y] = points[i]!
        return (
          <g key={`s${i}`} data-part="sat">
            <circle cx={x} cy={y} r="22" />
            <svg
              x={x - 10}
              y={y - 10}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {icons[name]}
            </svg>
          </g>
        )
      })}
      <g data-part="main">
        <rect x="82" y="37" width="76" height="76" rx="24" />
        <svg
          x="101"
          y="56"
          width="38"
          height="38"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icons[main]}
        </svg>
      </g>
    </svg>
  )
}
