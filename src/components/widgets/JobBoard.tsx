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
import type { Department, JobSummary } from "@/schemas/career.schema"
import { cn } from "@/utils/cn"
import styles from "./JobBoard.module.css"

/**
 * What the board shows of a job: `posted` is the formatted date, and
 * `closes` the days left to apply (0 on the last day) and the closing date.
 * A closed job (`status`) stays listed, marked "Closed", without Apply.
 */
export type BoardJob = Pick<
  JobSummary,
  | "slug"
  | "title"
  | "department"
  | "location"
  | "workplace"
  | "employment"
  | "level"
  | "salary"
  | "urgent"
  | "skills"
  | "postedAt"
  | "closesAt"
  | "status"
> & { posted: string; closes?: { days: number; date: string } }

/** The board's order; "" is the newest first. */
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

/** Jobs in the chosen order, closed ones last; ties keep the newest first. */
function sortJobs(jobs: readonly BoardJob[], sort: string): BoardJob[] {
  const newest = (a: BoardJob, b: BoardJob) =>
    b.postedAt.localeCompare(a.postedAt)
  const order: Record<string, (a: BoardJob, b: BoardJob) => number> = {
    oldest: (a, b) => -newest(a, b),
    // Jobs without a closing date last.
    closing: (a, b) =>
      (a.closesAt ?? "9999").localeCompare(b.closesAt ?? "9999") ||
      newest(a, b),
    title: (a, b) =>
      a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
  }
  const closedLast = (a: BoardJob, b: BoardJob) =>
    Number(a.status === "closed") - Number(b.status === "closed")
  return [...jobs].sort(
    (a, b) => closedLast(a, b) || (order[sort] ?? newest)(a, b),
  )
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

function matches(job: BoardJob, filters: Filters, teamLabel: string) {
  if (filters.team && job.department !== filters.team) return false
  if (filters.place && job.workplace !== filters.place) return false
  if (filters.type && job.employment !== filters.type) return false
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const text = [
    job.title,
    teamLabel,
    job.location,
    job.workplace,
    job.employment,
    job.level,
    ...job.skills,
  ]
    .join(" ")
    .toLowerCase()
  return words.every((word) => text.includes(word))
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
 * The open positions on /careers: search, team chips, workplace and type,
 * and one row per job linking to its page.
 */
export function JobBoard({
  jobs,
  departments,
  workplaces,
  employmentTypes,
}: {
  jobs: readonly BoardJob[]
  departments: readonly Department[]
  workplaces: readonly string[]
  employmentTypes: readonly string[]
}) {
  const [filters, setFilters] = useState<Filters>(empty)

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
  const shown = sortJobs(
    jobs.filter((job) => matches(job, filters, label(job.department))),
    filters.sort,
  )
  // Only open positions count; closed ones are listed after them.
  const open = jobs.filter((job) => job.status === "open")
  const counts = new Map<string, number>()
  for (const job of open)
    counts.set(job.department, (counts.get(job.department) ?? 0) + 1)
  const filtered = Boolean(
    filters.q || filters.team || filters.place || filters.type,
  )

  // No job open at all: nothing to search, so say so plainly.
  if (jobs.length === 0)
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
              placeholder="Search by title, skill or location"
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
            All teams <span>{open.length}</span>
          </button>
          {departments
            .filter(({ id }) => jobs.some((job) => job.department === id))
            .map(({ id, label: name, tone: teamTone }) => (
              <button
                key={id}
                type="button"
                className={`c-${teamTone}`}
                aria-pressed={filters.team === id}
                onClick={() => update({ team: filters.team === id ? "" : id })}
              >
                {name} <span>{counts.get(id) ?? 0}</span>
              </button>
            ))}
        </div>
        <p className={styles.count} role="status">
          {filtered
            ? `Showing ${shown.length} of ${jobs.length} positions`
            : `${open.length} open position${open.length === 1 ? "" : "s"}`}
          {filtered && (
            <button
              type="button"
              onClick={() => update({ ...empty, sort: filters.sort })}
            >
              Clear filters
            </button>
          )}
        </p>
      </div>

      {shown.length > 0 ? (
        <ul className={styles.list}>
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
    </div>
  )
}
