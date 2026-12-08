"use client"

import { useState, type FormEvent } from "react"
import { choices, consultationSchema } from "@/utils/consultationSchema"

export function LeadCaptureForm({ email }: { email?: string }) {
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [showContact, setShowContact] = useState(false)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = consultationSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    )
    if (!result.success) {
      const { name, email } = result.error.flatten().fieldErrors
      setErrors({ name: name?.[0], email: email?.[0] })
      setShowContact(false)
      event.currentTarget
        .querySelector<HTMLInputElement>(
          name ? '[name="name"]' : '[name="email"]',
        )
        ?.focus()
      return
    }
    setErrors({})
    setShowContact(true)
  }

  return (
    <form className="form glass" method="post" onSubmit={submit} noValidate>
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
      {(
        [
          { name: "goal", label: "Goal" },
          { name: "budget", label: "Budget" },
          { name: "referral", label: "How did you hear about us?" },
        ] as const
      ).map(({ name, label }) => (
        <label key={name} className={name === "referral" ? "full" : undefined}>
          {label}
          <select name={name}>
            {choices[name].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
      ))}
      <button className="btn pri lg full" type="submit">
        Book my free consultation
      </button>
      {showContact && (
        <p className="full" role="status">
          Online booking is unavailable.
          {email && (
            <>
              {" "}
              Email <a href={`mailto:${email}`}>{email}</a> to request a
              consultation.
            </>
          )}
        </p>
      )}
    </form>
  )
}
