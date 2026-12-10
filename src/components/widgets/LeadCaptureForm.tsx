"use client"

import { useRef, useState, useTransition, type FormEvent } from "react"
import { submitLead } from "@/app/actions/submitLead"
import type { LeadFormOptions } from "@/services/leadForm"
import { choices, consultationSchema } from "@/utils/consultationSchema"

type FormErrors = Partial<
  Record<
    | "name"
    | "email"
    | "serviceInterest"
    | "goal"
    | "budget"
    | "message"
    | "referral",
    string
  >
>

export function LeadCaptureForm({
  email,
  options,
}: {
  email?: string
  options: LeadFormOptions
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [resultMessage, setResultMessage] = useState("")
  const [wasSubmitted, setWasSubmitted] = useState(false)
  const [pending, startTransition] = useTransition()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const result = consultationSchema.safeParse(Object.fromEntries(formData))
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors
      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        serviceInterest: fieldErrors.serviceInterest?.[0],
        goal: fieldErrors.goal?.[0],
        budget: fieldErrors.budget?.[0],
        message: fieldErrors.message?.[0],
        referral: fieldErrors.referral?.[0],
      })
      setResultMessage("")
      const firstInvalid = event.currentTarget.querySelector<HTMLElement>(
        "[aria-invalid='true']",
      )
      firstInvalid?.focus()
      return
    }

    setErrors({})
    const currentUrl = new URL(window.location.href)
    const payload = Object.fromEntries(formData)
    Object.assign(payload, {
      sourcePageUrl: currentUrl.href,
      referrer: document.referrer,
      utmSource: currentUrl.searchParams.get("utm_source") ?? "",
      utmMedium: currentUrl.searchParams.get("utm_medium") ?? "",
      utmCampaign: currentUrl.searchParams.get("utm_campaign") ?? "",
    })

    startTransition(async () => {
      const response = await submitLead(payload)
      setWasSubmitted(response.success)
      setResultMessage(response.message)
      if (response.success) formRef.current?.reset()
    })
  }

  return (
    <form
      ref={formRef}
      className="form glass"
      method="post"
      onSubmit={submit}
      noValidate
    >
      <div>
        <label>
          Name
          <input
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Jane Cooper"
            required
            maxLength={100}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
          />
        </label>
        {errors.name && (
          <span className="field-error" id="contact-name-error">
            {errors.name}
          </span>
        )}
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
            maxLength={254}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
          />
        </label>
        {errors.email && (
          <span className="field-error" id="contact-email-error">
            {errors.email}
          </span>
        )}
      </div>
      <label>
        Service
        <select
          name="serviceInterest"
          defaultValue="not-sure-yet"
          required
          aria-invalid={!!errors.serviceInterest}
        >
          {options.serviceOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Goal
        <input
          name="goal"
          type="text"
          placeholder="What would you like to achieve?"
          required
          maxLength={5000}
          aria-invalid={!!errors.goal}
        />
      </label>
      <label>
        Budget
        <select
          name="budget"
          defaultValue="Not sure yet"
          required
          aria-invalid={!!errors.budget}
        >
          {options.budgetOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        How did you hear about us?
        <select name="referral" defaultValue={choices.referral[0]}>
          {choices.referral.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label className="full">
        Message
        <textarea
          name="message"
          rows={4}
          placeholder="Tell us a little about your project."
          required
          maxLength={5000}
          aria-invalid={!!errors.message}
        />
      </label>
      <input
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="lead-honeypot"
      />
      {resultMessage && (
        <p className="full" role={wasSubmitted ? "status" : "alert"}>
          {resultMessage}
          {!wasSubmitted && email && (
            <>
              {" "}
              Email <a href={`mailto:${email}`}>{email}</a> if you need help.
            </>
          )}
        </p>
      )}
      <button
        className="btn pri lg full"
        type="submit"
        disabled={pending || wasSubmitted}
      >
        {pending
          ? "Sending…"
          : wasSubmitted
            ? "Message sent"
            : "Send my enquiry"}
      </button>
    </form>
  )
}
