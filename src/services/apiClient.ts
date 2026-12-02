import "server-only"

/** A non-2xx response from the content API. */
export class ApiError extends Error {
  constructor(
    readonly endpoint: string,
    readonly status: number,
  ) {
    super(`API request failed for ${endpoint} (HTTP ${status})`)
    this.name = "ApiError"
  }
}

type ApiOptions = Omit<RequestInit, "cache" | "redirect"> & {
  tags?: string[]
  revalidate?: number | false
}

export async function apiClient<T>(
  endpoint: `/${string}`,
  { headers, tags, revalidate = 3600, ...options }: ApiOptions = {},
): Promise<T> {
  const base = new URL(
    process.env.BACKEND_API_URL || "https://api.exprovia.com/v1",
  )
  if (
    base.username ||
    base.password ||
    base.search ||
    base.hash ||
    (base.protocol !== "https:" &&
      !(
        base.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)
      ))
  ) {
    throw new Error(
      "BACKEND_API_URL must be HTTPS or a local development URL without credentials",
    )
  }
  const key = process.env.SITE_API_KEY?.trim()
  if (!key)
    throw new Error("SITE_API_KEY is required when live content is enabled")

  const requestHeaders = new Headers(headers)
  requestHeaders.set("accept", "application/json")
  requestHeaders.set("content-type", "application/json")
  requestHeaders.set("x-site-key", key)
  const response = await fetch(base.href.replace(/\/$/, "") + endpoint, {
    ...options,
    headers: requestHeaders,
    next: { revalidate, tags },
    redirect: "error",
  })
  if (!response.ok) throw new ApiError(endpoint, response.status)
  return response.json() as Promise<T>
}
