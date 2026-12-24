"use client"

import Link from "next/link"
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"
import {
  LuArrowDownUp,
  LuArrowRight,
  LuBriefcaseBusiness,
  LuBuilding2,
  LuChartNoAxesColumnIncreasing,
  LuFlame,
  LuHourglass,
  LuLock,
  LuMapPin,
  LuSearch,
  LuSearchX,
  LuUsers,
  LuWallet,
  LuX,
} from "react-icons/lu"
import { Dropdown, type DropdownOption } from "@/components/ui/Dropdown"
import { paths } from "@/config/routes"
import type { Department } from "@/schemas/career.schema"
import type { BoardJob } from "@/utils/careerBoard"
import { cn } from "@/utils/cn"
import styles from "./JobBoard.module.css"

export type { BoardJob }

/** The board's order (the API's `sort`); "" is the newest first. */
const sorts = [
  { value: "", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "closing", label: "Closing soon" },
  { value: "title", label: "A–Z" },
] as const

type Filters = {
  q: string
  team: string
  place: string
  type: string
  sort: string
}

const empty: Filters = { q: "", team: "", place: "", type: "", sort: "" }

/** The API searches from two characters; a shorter query searches nothing. */
const MIN_QUERY = 2
/** Wait this long after the last change before asking the API. */
const SEARCH_DELAY = 250

/**
 * The query for GET /api/careers/jobs (the backend's /careers/jobs), or ""
 * when nothing is chosen and the board shows the page it was given.
 */
function searchQuery(filters: Filters): string {
  const params = new URLSearchParams()
  const q = filters.q.trim()
  if (q.length >= MIN_QUERY) params.set("q", q)
  if (filters.team) params.set("department", filters.team)
  if (filters.place) params.set("workplace", filters.place)
  if (filters.type) params.set("employment", filters.type)
  if (filters.sort) params.set("sort", filters.sort)
  return params.toString()
}

/** A page of the board, as the API answered it. */
export type BoardPage = {
  items: readonly BoardJob[]
  /** The next page's cursor, or null on the last page. */
  nextCursor: string | null
  /** Every job that matches, on all pages. */
  total: number
}

/** One page from GET /api/careers/jobs; throws when it fails. */
async function fetchBoardPage(
  query: string,
  cursor: string | null,
  signal?: AbortSignal,
): Promise<BoardPage> {
  const params = new URLSearchParams(query)
  if (cursor) params.set("cursor", cursor)
  const response = await fetch(`/api/careers/jobs?${params}`, {
    headers: { accept: "application/json" },
    signal,
  })
  const body = (await response.json()) as { data?: Partial<BoardPage> }
  const data = body.data
  if (!response.ok || !data || !Array.isArray(data.items))
    throw new Error(`Job search failed (HTTP ${response.status})`)
  return {
    items: data.items,
    nextCursor: typeof data.nextCursor === "string" ? data.nextCursor : null,
    total: typeof data.total === "number" ? data.total : data.items.length,
  }
}

/** The hero search tells the board what to show through this event. */
const SEARCH_EVENT = "careers:search"
const BOARD_ID = "open-positions"

/** Filters from the page URL: ?q=&team=&place=&type= */
function filtersFromUrl(): Filters {
  const params = new URLSearchParams(window.location.search)
  return {
    q: params.get("q")?.trim() ?? "",
    team: params.get("team") ?? "",
    place: params.get("place") ?? "",
    type: params.get("type") ?? "",
    sort: sorts.some(({ value }) => value === params.get("sort"))
      ? (params.get("sort") ?? "")
      : "",
  }
}

function writeUrl(filters: Filters) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters))
    if (value) params.set(key, value)
  const query = params.toString()
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${query ? `?${query}` : ""}#${BOARD_ID}`,
  )
}

/** Show these filters on the board and scroll to it. */
function runSearch(filters: Filters) {
  writeUrl(filters)
  window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: filters }))
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
  document
    .getElementById(BOARD_ID)
    ?.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" })
}

/**
 * The search bar in the /careers hero, with popular searches under it. It
 * filters the board below without reloading; without JavaScript it submits
 * as a plain GET to the board.
 */
export function HeroJobSearch({
  departments,
  workplaces,
  popular,
}: {
  departments: readonly Department[]
  workplaces: readonly string[]
  /** One-click searches, e.g. the most asked-for skills. */
  popular: readonly string[]
}) {
  const query = useRef<HTMLInputElement>(null)
  const [team, setTeam] = useState("")
  const [place, setPlace] = useState("")

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    runSearch({ ...empty, q: String(data.get("q") ?? "").trim(), team, place })
  }

  return (
    <div className={styles.heroSearch}>
      <form
        className={styles.hero}
        action={`#${BOARD_ID}`}
        role="search"
        aria-label="Search jobs"
        onSubmit={submit}
      >
        <label className={cn(styles.field, styles.fieldQuery)}>
          <span className={styles.fieldIcon} aria-hidden="true">
            <LuSearch size={18} />
          </span>
          <span className={styles.fieldBody}>
            <span className={styles.fieldLabel}>Keywords</span>
            <input
              ref={query}
              name="q"
              type="search"
              placeholder="Job title or skill"
              autoComplete="off"
              maxLength={80}
            />
          </span>
        </label>
        <HeroPicker
          label="Team"
          name="team"
          icon={<LuUsers size={18} />}
          value={team}
          onChange={setTeam}
          options={[
            { value: "", label: "All teams" },
            ...departments.map(({ id, label }) => ({ value: id, label })),
          ]}
        />
        <HeroPicker
          label="Workplace"
          name="place"
          icon={<LuMapPin size={18} />}
          value={place}
          onChange={setPlace}
          options={[
            { value: "", label: "Any workplace" },
            ...workplaces.map((option) => ({ value: option, label: option })),
          ]}
        />
        <button className={cn("btn pri lg", styles.heroButton)} type="submit">
          Search jobs <LuArrowRight size={18} aria-hidden="true" />
        </button>
      </form>
      {popular.length > 0 && (
        <div className={styles.popular}>
          <span>Popular:</span>
          <ul>
            {popular.map((term) => (
              <li key={term}>
                <button
                  type="button"
                  onClick={() => {
                    if (query.current) query.current.value = term
                    setTeam("")
                    setPlace("")
                    runSearch({ ...empty, q: term })
                  }}
                >
                  {term}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

/**
 * A link that shows one team's positions on the board below: it filters the
 * board and scrolls to it without reloading. Without JavaScript it opens the
 * same filter as a plain link.
 */
export function TeamLink({
  team,
  className,
  children,
}: {
  /** The department's id, as the board's team filter takes it. */
  team: string
  className?: string
  children: ReactNode
}) {
  return (
    <a
      className={className}
      href={`?team=${encodeURIComponent(team)}#${BOARD_ID}`}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button)
          return
        event.preventDefault()
        runSearch({ ...empty, team })
      }}
    >
      {children}
    </a>
  )
}

type PickerProps = {
  label: string
  icon: ReactNode
  value: string
  onChange: (value: string) => void
  options: readonly DropdownOption[]
}

/** A labelled field of the hero search: icon, label and the chosen value. */
function HeroPicker({ name, ...props }: PickerProps & { name: string }) {
  return (
    <Dropdown
      {...props}
      name={name}
      className={cn(styles.field, styles.pick)}
      buttonClassName={styles.pickButton}
    >
      {(selected) => (
        <>
          <span className={styles.fieldIcon} aria-hidden="true">
            {props.icon}
          </span>
          <span className={styles.fieldBody}>
            <span className={styles.fieldLabel}>{props.label}</span>
            <span className={styles.fieldValue}>{selected?.label}</span>
          </span>
        </>
      )}
    </Dropdown>
  )
}

/** A filter of the board toolbar: icon and the chosen value. */
function FilterPicker(props: PickerProps) {
  return (
    <Dropdown
      {...props}
      className={cn(styles.control, styles.select)}
      buttonClassName={styles.selectButton}
    >
      {(selected) => (
        <>
          <span className={styles.controlIcon} aria-hidden="true">
            {props.icon}
          </span>
          <span className={styles.selectValue}>{selected?.label}</span>
        </>
      )}
    </Dropdown>
  )
}

/**
 * The open positions on /careers: search, team chips, workplace, type and
 * order, and one row per job linking to its page. The API does every search,
 * filter, sort and page (through /api/careers/jobs); the board shows its
 * answer, 12 at a time, and asks it for the next page on "Show more".
 */
export function JobBoard({
  initial,
  openCount,
  departments,
  workplaces,
  employmentTypes,
}: {
  /** The first page, as the API lists it with nothing chosen. */
  initial: BoardPage
  /** Open positions (GET /careers/stats). */
  openCount: number
  /** GET /careers/departments: the chips are those with open jobs. */
  departments: readonly Department[]
  workplaces: readonly string[]
  employmentTypes: readonly string[]
}) {
  const [filters, setFilters] = useState<Filters>(empty)
  /** The pages loaded so far, and the query they answer. */
  const [page, setPage] = useState<BoardPage & { query: string }>({
    query: "",
    ...initial,
  })
  const [failedQuery, setFailedQuery] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  /** Loading the next page, or the query whose next page failed. */
  const [more, setMore] = useState<{ loading: boolean; failed?: string }>({
    loading: false,
  })
  const query = searchQuery(filters)
  const latestQuery = useRef(query)
  useEffect(() => {
    latestQuery.current = query
  }, [query])

  useEffect(() => {
    if (!query) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const answer = await fetchBoardPage(query, null, controller.signal)
        setPage({ query, ...answer })
        setFailedQuery(null)
      } catch (error) {
        if (!controller.signal.aborted) setFailedQuery(query)
        void error
      }
    }, SEARCH_DELAY)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [query, attempt])

  useEffect(() => {
    // Open with the filters in the URL (a shared link, or the hero search
    // without JavaScript), then follow the hero search.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilters(filtersFromUrl())
    const follow = (event: Event) =>
      setFilters((event as CustomEvent<Filters>).detail)
    window.addEventListener(SEARCH_EVENT, follow)
    return () => window.removeEventListener(SEARCH_EVENT, follow)
  }, [])

  function update(change: Partial<Filters>) {
    const next = { ...filters, ...change }
    setFilters(next)
    writeUrl(next)
  }

  const label = (id: string) =>
    departments.find((team) => team.id === id)?.label ?? id
  const tone = (id: string) =>
    departments.find((team) => team.id === id)?.tone ?? "p"
  // The pages for this query; with nothing chosen, the page it came with
  // (and any pages loaded after it). While a search loads, the last answer
  // stays.
  const failed = Boolean(query) && failedQuery === query
  const loading = Boolean(query) && page.query !== query && !failed
  const current = query || !page.query ? page : { query: "", ...initial }
  const shown = current.items
  const filtered = /(^|&)(q|department|workplace|employment)=/.test(query)
  const moreFailed = more.failed === query

  /** Ask the API for the next page of this query and add it to the list. */
  async function loadMore() {
    if (!current.nextCursor || more.loading) return
    const asked = query
    setMore({ loading: true })
    try {
      const answer = await fetchBoardPage(asked, current.nextCursor)
      if (latestQuery.current !== asked) return
      const seen = new Set(current.items.map(({ slug }) => slug))
      setPage({
        query: asked,
        items: [
          ...current.items,
          ...answer.items.filter(({ slug }) => !seen.has(slug)),
        ],
        nextCursor: answer.nextCursor,
        total: answer.total,
      })
    } catch (error) {
      if (latestQuery.current === asked)
        setMore({ loading: false, failed: asked })
      void error
      return
    }
    setMore({ loading: false })
  }

  // No job at all: nothing to search, so say so plainly.
  if (initial.items.length === 0)
    return (
      <div className={cn(styles.board, styles.empty)} role="status">
        <span aria-hidden="true">
          <LuBriefcaseBusiness size={26} />
        </span>
        <b>No open positions right now.</b>
        <p>
          New roles appear here first. Until then, send an open application and
          we’ll keep it on file.
        </p>
      </div>
    )

  return (
    <div className={styles.board}>
      <div className={styles.toolbar}>
        <div className={cn(styles.control, styles.query)}>
          <label>
            <span className={styles.controlIcon} aria-hidden="true">
              <LuSearch size={19} />
            </span>
            <span className="sr-only">Search positions</span>
            <input
              type="search"
              placeholder="Search by title or skill"
              value={filters.q}
              maxLength={80}
              onChange={(event) => update({ q: event.target.value })}
            />
          </label>
          {filters.q && (
            <button
              type="button"
              className={styles.clearQuery}
              aria-label="Clear search"
              onClick={() => update({ q: "" })}
            >
              <LuX size={16} />
            </button>
          )}
        </div>
        <FilterPicker
          label="Workplace"
          icon={<LuBuilding2 size={18} />}
          value={filters.place}
          onChange={(place) => update({ place })}
          options={[
            { value: "", label: "Any workplace" },
            ...workplaces.map((option) => ({ value: option, label: option })),
          ]}
        />
        <FilterPicker
          label="Employment type"
          icon={<LuBriefcaseBusiness size={18} />}
          value={filters.type}
          onChange={(type) => update({ type })}
          options={[
            { value: "", label: "Any type" },
            ...employmentTypes.map((option) => ({
              value: option,
              label: option,
            })),
          ]}
        />
        <FilterPicker
          label="Sort by"
          icon={<LuArrowDownUp size={18} />}
          value={filters.sort}
          onChange={(sort) => update({ sort })}
          options={sorts}
        />
      </div>

      <div className={styles.bar}>
        <div
          className={styles.teams}
          role="group"
          aria-label="Filter positions by team"
        >
          <button
            type="button"
            aria-pressed={!filters.team}
            onClick={() => update({ team: "" })}
          >
            All teams <span>{openCount}</span>
          </button>
          {departments
            .filter(({ openJobs }) => openJobs > 0)
            .map(({ id, label: name, tone: teamTone, openJobs }) => (
              <button
                key={id}
                type="button"
                className={`c-${teamTone}`}
                aria-pressed={filters.team === id}
                onClick={() => update({ team: filters.team === id ? "" : id })}
              >
                {name} <span>{openJobs}</span>
              </button>
            ))}
        </div>
        <p className={styles.count} role="status">
          {loading
            ? "Searching…"
            : failed
              ? "We couldn’t load the positions."
              : filtered
                ? `Showing ${shown.length} of ${current.total} position${current.total === 1 ? "" : "s"}`
                : `${openCount} open position${openCount === 1 ? "" : "s"}`}
          {failed && (
            <button type="button" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </button>
          )}
          {filtered && !failed && (
            <button
              type="button"
              onClick={() => update({ ...empty, sort: filters.sort })}
            >
              Clear filters
            </button>
          )}
        </p>
      </div>

      {shown.length > 0 || loading ? (
        <ul className={styles.list} aria-busy={loading}>
          {shown.map((job) => (
            <li
              key={job.slug}
              className={`c-${tone(job.department)}`}
              data-status={job.status}
            >
              <article className={cn("card glass", styles.job)}>
                <div className={styles.jobMain}>
                  <p className={styles.jobTeam}>
                    <span className={styles.dot} aria-hidden="true" />
                    {label(job.department)}
                    {job.urgent && (
                      <span className={styles.urgent}>
                        <LuFlame size={13} aria-hidden="true" />
                        Hiring fast
                      </span>
                    )}
                    {job.status === "closed" ? (
                      <span
                        className={styles.closed}
                        title={
                          job.closes
                            ? `Applications closed ${job.closes.date}`
                            : undefined
                        }
                      >
                        <LuLock size={13} aria-hidden="true" />
                        Closed
                      </span>
                    ) : (
                      job.closes && (
                        <span
                          className={styles.deadline}
                          data-soon={job.closes.days <= 7 || undefined}
                          title={`Applications close ${job.closes.date}`}
                        >
                          <LuHourglass size={13} aria-hidden="true" />
                          {job.closes.days === 0
                            ? "Last day to apply"
                            : `${job.closes.days} day${job.closes.days === 1 ? "" : "s"} left`}
                        </span>
                      )
                    )}
                  </p>
                  <h3>
                    <Link href={paths.job(job.slug)} className={styles.jobLink}>
                      {job.title}
                    </Link>
                  </h3>
                  <ul className={styles.meta} aria-label="Job details">
                    <li>
                      <LuMapPin size={15} aria-hidden="true" />
                      {job.location}
                    </li>
                    <li>
                      <LuBuilding2 size={15} aria-hidden="true" />
                      {job.workplace}
                    </li>
                    <li>
                      <LuBriefcaseBusiness size={15} aria-hidden="true" />
                      {job.employment}
                    </li>
                    <li>
                      <LuChartNoAxesColumnIncreasing
                        size={15}
                        aria-hidden="true"
                      />
                      {job.level}
                    </li>
                    {job.salary && (
                      <li>
                        <LuWallet size={15} aria-hidden="true" />
                        {job.salary}
                      </li>
                    )}
                  </ul>
                  <ul className={styles.skills} aria-label="Skills">
                    {job.skills.slice(0, 5).map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
                <div className={styles.jobSide}>
                  <span className={styles.posted}>Posted {job.posted}</span>
                  {job.status === "open" && (
                    <div className={styles.jobActions}>
                      <Link
                        className="btn pri sm"
                        href={paths.job(job.slug)}
                        aria-label={`Apply for ${job.title}`}
                      >
                        Apply now
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <span aria-hidden="true">
            <LuSearchX size={26} />
          </span>
          <b>No positions match your search.</b>
          <p>Try other words or filters, or send us an open application.</p>
          <button
            className="btn ghost sm"
            type="button"
            onClick={() => update({ ...empty, sort: filters.sort })}
          >
            Show all positions
          </button>
        </div>
      )}

      {current.nextCursor && !loading && !failed && (
        <div className={styles.more}>
          {moreFailed && <p role="status">We couldn’t load more positions.</p>}
          <button
            className="btn ghost"
            type="button"
            disabled={more.loading}
            aria-busy={more.loading}
            onClick={loadMore}
          >
            {more.loading
              ? "Loading…"
              : moreFailed
                ? "Try again"
                : `Show more positions (${current.total - shown.length} more)`}
          </button>
        </div>
      )}
    </div>
  )
}
