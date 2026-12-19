import { paths } from "@/config/routes"
import { site } from "@/config/site"
import type { Job } from "@/schemas/career.schema"
import { organization } from "@/utils/jsonLd"

const employmentType: Record<Job["employment"], string> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Contract: "CONTRACTOR",
  Internship: "INTERN",
}

/** The job's own place, or the office when the API names none. */
function jobAddress(job: Job) {
  const place = job.jobLocation
  if (!place || !(place.city || place.region || place.country))
    return organization.address
  return {
    "@type": "PostalAddress",
    ...(place.city && { addressLocality: place.city }),
    ...(place.region && { addressRegion: place.region }),
    ...(place.country && { addressCountry: place.country }),
  }
}

/** schema.org JobPosting, for Google's job search. */
export function jobPostingJsonLd(job: Job): Record<string, unknown> {
  const escape = (text: string) =>
    text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  const list = (items: readonly string[]) =>
    `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`
  const description = [
    ...job.about.map((paragraph) => `<p>${escape(paragraph)}</p>`),
    ...(job.responsibilities.length > 0
      ? ["<h3>What you’ll do</h3>", list(job.responsibilities)]
      : []),
    ...(job.requirements.length > 0
      ? ["<h3>What you’ll bring</h3>", list(job.requirements)]
      : []),
    ...(job.niceToHave.length > 0
      ? ["<h3>Nice to have</h3>", list(job.niceToHave)]
      : []),
  ].join("")
  const salary = job.baseSalary
  const remote = job.workplace === "Remote"
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: description || `<p>${escape(job.summary)}</p>`,
    datePosted: job.postedAt,
    ...(job.closesAt && { validThrough: job.closesAt }),
    employmentType: employmentType[job.employment],
    hiringOrganization: {
      "@type": "Organization",
      name: site.name,
      sameAs: site.url?.href,
    },
    directApply: true,
    ...(salary &&
      (salary.min !== null || salary.max !== null) && {
        baseSalary: {
          "@type": "MonetaryAmount",
          currency: salary.currency,
          value: {
            "@type": "QuantitativeValue",
            ...(salary.min !== null && { minValue: salary.min }),
            ...(salary.max !== null && { maxValue: salary.max }),
            unitText: salary.unit,
          },
        },
      }),
    ...(remote
      ? {
          jobLocationType: "TELECOMMUTE",
          ...(job.remoteCountries.length > 0 && {
            applicantLocationRequirements: job.remoteCountries.map((code) => ({
              "@type": "Country",
              name: code,
            })),
          }),
        }
      : { jobLocation: { "@type": "Place", address: jobAddress(job) } }),
    url: site.url ? new URL(paths.job(job.slug), site.url).href : undefined,
  }
}
