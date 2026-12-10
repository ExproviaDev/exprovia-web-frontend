"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import {
  leadFieldsSchema,
  type LeadField,
  type LeadFormOptions,
} from "@/schemas/lead.schema"
import {
  fetchLeadFormOptions,
  LeadApiError,
  submitLead,
} from "@/services/leadApi"

type Options =
  | { state: "loading" }
  | { state: "ready"; data: LeadFormOptions }
  | { state: "error" }

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent" }
  | { state: "failed"; message: string }

type Errors = Partial<Record<LeadField, string>>

/** Order to focus the first invalid field in. */
const fieldOrder: readonly LeadField[] = [
  "fullName",
  "email",
  "phone",
  "company",
  "serviceInterest",
  "budget",
  "goal",
  "message",
]

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <span className="field-error" id={id}>
      {message}
    </span>
  ) : null
}

/**
 * The contact form. Loads the service and budget choices from
 * /api/leads/form-options and sends the lead to /api/leads; both routes call
 * the backend from the server. When sending fails it also offers the email
 * address.
 */
export function LeadCaptureForm({ email }: { email?: string }) {
  const [options, setOptions] = useState<Options>({ state: "loading" })
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>({ state: "idle" })

  const loadOptions = useCallback(async () => {
    setOptions({ state: "loading" })
    try {
      setOptions({ state: "ready", data: await fetchLeadFormOptions() })
    } catch {
      setOptions({ state: "error" })
    }
  }, [])

  useEffect(() => {
    // Load the choices once the form is on the page.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOptions()
  }, [loadOptions])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status.state === "sending") return
    const element = event.currentTarget
    const data = new FormData(element)
    const text = (name: string) => String(data.get(name) ?? "")

    const result = leadFieldsSchema.safeParse({
      fullName: text("fullName"),
      email: text("email"),
      phone: text("phone"),
      company: text("company"),
      serviceInterest: text("serviceInterest"),
      goal: text("goal"),
      budget: text("budget"),
      message: text("message"),
      marketingConsent: data.get("marketingConsent") === "on",
      website: text("website"),
    })
    if (!result.success) {
      const found: Errors = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as LeadField
        found[field] ??= issue.message
      }
      setErrors(found)
      setStatus({ state: "idle" })
      const first = fieldOrder.find((field) => found[field])
      element.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    setErrors({})
    setStatus({ state: "sending" })
    const params = new URLSearchParams(window.location.search)
    const param = (name: string) => params.get(name)?.trim() || undefined
    try {
      await submitLead({
        ...result.data,
        sourcePageUrl: window.location.href,
        utmSource: param("utm_source"),
        utmMedium: param("utm_medium"),
        utmCampaign: param("utm_campaign"),
        referrer: document.referrer || undefined,
      })
      element.reset()
      setStatus({ state: "sent" })
    } catch (error) {
      const code = error instanceof LeadApiError ? error.code : ""
      if (error instanceof LeadApiError && code === "VALIDATION_ERROR") {
        // The server found what the browser missed: show it on the fields.
        const found: Errors = {}
        for (const field of fieldOrder)
          if (error.fields[field]?.[0]) found[field] = error.fields[field][0]
        setErrors(found)
        setStatus({ state: "failed", message: error.message })
        const first = fieldOrder.find((field) => found[field])
        if (first)
          element.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      } else if (error instanceof LeadApiError && code === "REJECTED") {
        // A stale service or budget choice: reload them so the visitor can
        // pick again and retry.
        void loadOptions()
        setStatus({
          state: "failed",
          message: `${error.message.replace(/\.?$/, ".")} Please check your choices and try again.`,
        })
      } else if (code === "RATE_LIMITED") {
        setStatus({
          state: "failed",
          message:
            "Too many requests from your connection. Please wait a few minutes and try again.",
        })
      } else {
        setStatus({
          state: "failed",
          message: "We couldn’t send your request.",
        })
      }
    }
  }

  const invalid = (field: LeadField) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `lead-${field}-error` : undefined,
  })

  const ready = options.state === "ready" ? options.data : undefined
  const choicesUnavailable = options.state !== "ready"
  const placeholder =
    options.state === "loading"
      ? "Loading options…"
      : options.state === "error"
        ? "Options unavailable"
        : undefined

  if (status.state === "sent")
    return (
      <div className="form glass" role="status">
        <p className="full lead-sent">
          <b>Thank you, your request is in.</b> We’ll reply within one business
          day.
        </p>
        <button
          className="btn ghost full"
          type="button"
          onClick={() => setStatus({ state: "idle" })}
        >
          Send another request
        </button>
      </div>
    )

  return (
    <form
      className="form glass"
      method="post"
      onSubmit={submit}
      noValidate
      aria-busy={status.state === "sending"}
    >
      <div>
        <label>
          Full name
          <input
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Jane Cooper"
            required
            maxLength={255}
            {...invalid("fullName")}
          />
        </label>
        <FieldError id="lead-fullName-error" message={errors.fullName} />
      </div>
      <div>
        <label>
          Business email
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jane@company.com"
            required
            maxLength={255}
            {...invalid("email")}
          />
        </label>
        <FieldError id="lead-email-error" message={errors.email} />
      </div>
      <div>
        <label>
          Phone (optional)
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+1 555 123 4567"
            maxLength={30}
            {...invalid("phone")}
          />
        </label>
        <FieldError id="lead-phone-error" message={errors.phone} />
      </div>
      <div>
        <label>
          Company (optional)
          <input
            name="company"
            type="text"
            autoComplete="organization"
            placeholder="Company Inc."
            maxLength={255}
          />
        </label>
      </div>
      <label>
        Main service
        <select
          name="serviceInterest"
          defaultValue=""
          disabled={!ready}
          aria-describedby={
            choicesUnavailable ? "lead-options-note" : undefined
          }
        >
          <option value="">{placeholder ?? "Select a service"}</option>
          {ready?.serviceOptions.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Budget
        <select
          name="budget"
          defaultValue=""
          disabled={!ready}
          aria-describedby={
            choicesUnavailable ? "lead-options-note" : undefined
          }
        >
          <option value="">{placeholder ?? "Select a budget"}</option>
          {ready?.budgetOptions.map((budget) => (
            <option key={budget} value={budget}>
              {budget}
            </option>
          ))}
        </select>
      </label>
      {options.state === "error" && (
        <p className="full lead-note" id="lead-options-note" role="alert">
          We couldn’t load the service and budget options.{" "}
          <button type="button" onClick={() => void loadOptions()}>
            Try again
          </button>
        </p>
      )}
      <label className="full">
        Goal (optional)
        <input
          name="goal"
          type="text"
          placeholder="What do you want to achieve?"
          maxLength={5000}
        />
      </label>
      <div className="full">
        <label>
          Message
          <textarea
            name="message"
            rows={4}
            placeholder="Tell us about your project, timeline or questions."
            required
            maxLength={5000}
            {...invalid("message")}
          />
        </label>
        <FieldError id="lead-message-error" message={errors.message} />
      </div>
      <label className="full lead-check">
        <input name="marketingConsent" type="checkbox" />
        Send me occasional emails with ideas and offers. Unsubscribe any time.
      </label>
      {/* Honeypot: hidden from people and screen readers; bots fill it. */}
      <div className="lead-hp" aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button
        className="btn pri lg full"
        type="submit"
        disabled={status.state === "sending"}
      >
        {status.state === "sending" ? "Sending…" : "Book my free consultation"}
      </button>
      {status.state === "failed" && (
        <p className="full" role="status">
          {status.message}
          {email && (
            <>
              {" "}
              You can also email <a href={`mailto:${email}`}>{email}</a>.
            </>
          )}
        </p>
      )}
    </form>
  )
}
