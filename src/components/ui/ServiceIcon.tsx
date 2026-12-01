const paths = {
  chat: "M4 5h16v11H9l-5 4V5Zm5 5h6m-6 3h4",
  target:
    "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 5h.01",
  connect: "M8 3v5m8-5v5M6 8h12v3a6 6 0 1 1-12 0V8Zm6 9v4",
  calendar: "M4 6h16v14H4V6Zm0 4h16M8 3v4m8-4v4m-8 7h2m4 0h2m-8 3h2",
  cart: "M2 3h3l3 12h10l3-8H6m3 13h.01M18 20h.01",
  book: "M4 5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2V5Zm0 14a2 2 0 0 0 2 2h13v-4M8 7h7m-7 4h5",
  users:
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0m1-10a3 3 0 1 0 0-6m5 16a6 6 0 0 0-4-5.6",
  globe:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-9 9h18M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3Z",
  handoff:
    "M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm9-3 3 3-3 3m3-3h-6",
  shield: "M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6l-8-3Zm-3 9 2 2 4-4",
  chart: "M3 3v18h18M7 15l4-4 3 3 6-6m-4 0h4v4",
  spark:
    "M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M6 18l2.5-2.5m7-7L18 6",
  form: "M5 3h14v18H5V3Zm4 5h6m-6 4h6m-6 4h3",
  lock: "M6 11h12v10H6V11Zm2 0V7a4 4 0 0 1 8 0v4m-4 4v2",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  refresh: "M20 11a8 8 0 0 0-14.9-3M4 4v4h4m-4 5a8 8 0 0 0 14.9 3M20 20v-4h-4",
  mail: "M3 5h18v14H3V5Zm0 1 9 7 9-7",
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm9 16-4-4",
  pen: "M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4",
  code: "m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16",
  launch:
    "M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2m1-2-3-3c1-4 4.5-9 12-10-1 7.5-6 11-10 12m3-6.5h.01",
  database:
    "M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3Zm-8 3v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
} as const

export type ServiceIconName = keyof typeof paths

export function ServiceIcon({
  name,
  size = 22,
}: {
  name: ServiceIconName
  size?: number
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
