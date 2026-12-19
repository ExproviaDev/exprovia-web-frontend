"use client"

import { useRef, useState, type DragEvent, type FormEvent } from "react"
import { LuCircleCheck, LuFileText, LuUpload, LuX } from "react-icons/lu"
import {
  cvAccept,
  cvProblem,
  jobApplicationSchema,
  type JobApplicationField,
} from "@/schemas/jobApplication.schema"
import { cn } from "@/utils/cn"
import styles from "./ApplicationForm.module.css"

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "sent"; reference?: string }
  | { state: "failed"; message: string }

type Errors = Partial<Record<JobApplicationField, string>>

/** Order to focus the first invalid field in. */
const fieldOrder: readonly JobApplicationField[] = [
  "fullName",
  "email",
  "phone",
  "location",
  "linkedinUrl",
  "portfolioUrl",
  "cv",
  "coverLetter",
  "consent",
]

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <span className="field-error" id={id}>
      {message}
    </span>
  ) : null
}

function fileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * The application form on a job page. Checks the fields in the browser,
 * then posts them with the CV to /api/careers/applications, which forwards
 * them to the backend from the server. When sending fails it offers email.
 */
export function ApplicationForm({
  job,
  email,
}: {
  job: { slug: string; title: string }
  /** Where to send a CV by hand when the form cannot. */
  email: string
}) {
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>({ state: "idle" })
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const mailto = `mailto:${email}?subject=${encodeURIComponent(`Application: ${job.title}`)}`

  function chooseFile(chosen: File | null) {
    setFile(chosen)
    setErrors((previous) => ({
      ...previous,
      cv: chosen ? cvProblem(chosen) : undefined,
    }))
  }

  function clearFile() {
    if (input.current) input.current.value = ""
    chooseFile(null)
    input.current?.focus()
  }

  function drop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setDragging(false)
    const dropped = event.dataTransfer.files
    if (!dropped.length || !input.current) return
    // Keep the dropped file in the input, so the form sends it.
    const transfer = new DataTransfer()
    transfer.items.add(dropped[0])
    input.current.files = transfer.files
    chooseFile(dropped[0])
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status.state === "sending") return
    const element = event.currentTarget
    const data = new FormData(element)
    const text = (name: string) => String(data.get(name) ?? "")

    const result = jobApplicationSchema.safeParse({
      job: job.slug,
      fullName: text("fullName"),
      email: text("email"),
      phone: text("phone"),
      location: text("location"),
      linkedinUrl: text("linkedinUrl"),
      portfolioUrl: text("portfolioUrl"),
      coverLetter: text("coverLetter"),
      consent: data.get("consent") === "on",
      website: text("website"),
    })
    const found: Errors = {}
    if (!result.success)
      for (const issue of result.error.issues) {
        const field = issue.path[0] as JobApplicationField
        found[field] ??= issue.message
      }
    const cvError = cvProblem(file)
    if (cvError) found.cv = cvError
    const first = fieldOrder.find((field) => found[field])
    if (first) {
      setErrors(found)
      setStatus({ state: "idle" })
      element.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    setErrors({})
    setStatus({ state: "sending" })
    try {
      const response = await fetch("/api/careers/applications", {
        method: "POST",
        headers: { accept: "application/json" },
        body: data,
      })
      const body: unknown = await response.json().catch(() => undefined)
      if (response.ok) {
        element.reset()
        setFile(null)
        const reference =
          typeof body === "object" &&
          body !== null &&
          "reference" in body &&
          typeof body.reference === "string"
            ? body.reference
            : undefined
        setStatus({ state: "sent", reference })
        return
      }
      const error =
        typeof body === "object" && body !== null && "error" in body
          ? (body.error as {
              code?: string
              message?: string
              fields?: Record<string, string | string[] | undefined>
            })
          : {}
      if (error.code === "VALIDATION_ERROR" && error.fields) {
        // The server found what the browser missed: show it on the fields.
        const server: Errors = {}
        for (const field of fieldOrder) {
          const message = error.fields[field]
          const first = Array.isArray(message) ? message[0] : message
          if (first) server[field] = first
        }
        setErrors(server)
        const firstServer = fieldOrder.find((field) => server[field])
        if (firstServer)
          element.querySelector<HTMLElement>(`[name="${firstServer}"]`)?.focus()
      }
      setStatus({
        state: "failed",
        message:
          error.code === "RATE_LIMITED"
            ? "Too many requests from your connection. Please wait a few minutes and try again."
            : (error.message ?? "We couldn’t send your application."),
      })
    } catch {
      setStatus({
        state: "failed",
        message: "We couldn’t send your application. Check your connection.",
      })
    }
  }

  const invalid = (field: JobApplicationField) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `apply-${field}-error` : undefined,
  })

  if (status.state === "sent")
    return (
      <div className={cn("form", styles.form, styles.sent)} role="status">
        <span className={styles.sentIcon} aria-hidden="true">
          <LuCircleCheck size={28} />
        </span>
        <b>Thank you, your application is in.</b>
        <p>
          We received your application for {job.title} and will reply by email.
        </p>
        {status.reference && (
          <p className={styles.reference}>
            Your reference: <b>{status.reference}</b>
          </p>
        )}
        <button
          className="btn ghost"
          type="button"
          onClick={() => setStatus({ state: "idle" })}
        >
          Send another application
        </button>
      </div>
    )

  return (
    <form
      className={cn("form", styles.form)}
      method="post"
      encType="multipart/form-data"
      onSubmit={submit}
      noValidate
      aria-busy={status.state === "sending"}
      aria-label={`Apply for ${job.title}`}
    >
      <input type="hidden" name="job" value={job.slug} />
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
        <FieldError id="apply-fullName-error" message={errors.fullName} />
      </div>
      <div>
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="jane@example.com"
            required
            maxLength={254}
            {...invalid("email")}
          />
        </label>
        <FieldError id="apply-email-error" message={errors.email} />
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
        <FieldError id="apply-phone-error" message={errors.phone} />
      </div>
      <div>
        <label>
          Location (optional)
          <input
            name="location"
            type="text"
            autoComplete="address-level2"
            placeholder="City, country"
            maxLength={255}
            {...invalid("location")}
          />
        </label>
        <FieldError id="apply-location-error" message={errors.location} />
      </div>
      <div>
        <label>
          LinkedIn (optional)
          <input
            name="linkedinUrl"
            type="url"
            inputMode="url"
            placeholder="https://linkedin.com/in/…"
            maxLength={500}
            {...invalid("linkedinUrl")}
          />
        </label>
        <FieldError id="apply-linkedinUrl-error" message={errors.linkedinUrl} />
      </div>
      <div>
        <label>
          Portfolio or GitHub (optional)
          <input
            name="portfolioUrl"
            type="url"
            inputMode="url"
            placeholder="https://…"
            maxLength={500}
            {...invalid("portfolioUrl")}
          />
        </label>
        <FieldError
          id="apply-portfolioUrl-error"
          message={errors.portfolioUrl}
        />
      </div>

      <div className="full">
        <span className={styles.label} id="apply-cv-label">
          CV / résumé
        </span>
        <label
          className={cn(
            styles.drop,
            dragging && styles.dragging,
            file && styles.chosen,
            errors.cv && styles.dropInvalid,
          )}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={drop}
        >
          <input
            ref={input}
            className={styles.file}
            name="cv"
            type="file"
            accept={cvAccept}
            required
            aria-labelledby="apply-cv-label"
            onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
            {...invalid("cv")}
          />
          <span className={styles.dropIcon} aria-hidden="true">
            {file ? <LuFileText size={22} /> : <LuUpload size={22} />}
          </span>
          {file ? (
            <span className={styles.dropText}>
              <b>{file.name}</b>
              <small>
                {fileSize(file.size)} · Click to choose another file
              </small>
            </span>
          ) : (
            <span className={styles.dropText}>
              <b>
                Drop your CV here or <u>browse</u>
              </b>
              <small>PDF, DOC or DOCX, up to 5 MB</small>
            </span>
          )}
        </label>
        {file && (
          <button
            type="button"
            className={styles.remove}
            onClick={clearFile}
            aria-label={`Remove ${file.name}`}
          >
            <LuX size={16} /> Remove file
          </button>
        )}
        <FieldError id="apply-cv-error" message={errors.cv} />
      </div>

      <div className="full">
        <label>
          Why this role? (optional)
          <textarea
            name="coverLetter"
            rows={5}
            placeholder="A few lines on the work you want to do and what you would bring."
            maxLength={5000}
            {...invalid("coverLetter")}
          />
        </label>
        <FieldError id="apply-coverLetter-error" message={errors.coverLetter} />
      </div>
      <div className="full">
        <label className="lead-check">
          <input name="consent" type="checkbox" {...invalid("consent")} />I
          agree that Exprovia may store my details and CV to process this
          application.
        </label>
        <FieldError id="apply-consent-error" message={errors.consent} />
      </div>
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
        {status.state === "sending" ? "Sending…" : "Submit application"}
      </button>
      {status.state === "failed" && (
        <p className={cn("full", styles.failed)} role="status">
          {status.message} You can also email your CV to{" "}
          <a href={mailto}>{email}</a> with the job title in the subject.
        </p>
      )}
    </form>
  )
}
