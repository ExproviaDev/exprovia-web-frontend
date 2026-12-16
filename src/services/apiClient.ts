import "server-only"

/** The production content API, used when BACKEND_API_URL is not set. */
const DEFAULT_BACKEND_API_URL = "https://api.exprovia.com/api/v1/public"

/** A non-2xx response from the content API. */
export class ApiError extends Error {
  constructor(
    readonly endpoint: string,
    readonly status: number,
    /** The parsed JSON body, when the API sent one. */
    readonly body?: unknown,
    /** The Retry-After header of a 429 response. */
    readonly retryAfter?: string,
  ) {
    super(`API request failed for ${endpoint} (HTTP ${status})`)
    this.name = "ApiError"
  }

  /** The API's own explanation: `{ error: { message } }` in the body. */
  get detail(): string | undefined {
    const { body } = this
    if (typeof body !== "object" || body === null || !("error" in body))
      return undefined
    const { error } = body
    return typeof error === "object" &&
      error !== null &&
      "message" in error &&
      typeof error.message === "string"
      ? error.message
      : undefined
  }
}

/**
 * Whether the site can call the API at all. Without a site key (local
 * development or CI without the fixture API) every request would fail, so
 * callers can treat the content as missing instead.
 */
export function isApiConfigured(): boolean {
  return Boolean(process.env.SITE_API_KEY?.trim())
}

type ApiOptions = Omit<RequestInit, "cache" | "redirect"> & {
  tags?: string[]
  revalidate?: number | false
}

export async function apiClient<T>(
  endpoint: `/${string}`,
  { headers, tags, revalidate = 3600, ...options }: ApiOptions = {},
): Promise<T> {
  const base = new URL(process.env.BACKEND_API_URL || DEFAULT_BACKEND_API_URL)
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
  // A FormData body sets its own multipart content type and boundary.
  if (!(options.body instanceof FormData))
    requestHeaders.set("content-type", "application/json")
  requestHeaders.set("x-site-key", key)
  const response = await fetch(base.href.replace(/\/$/, "") + endpoint, {
    ...options,
    headers: requestHeaders,
    next: { revalidate, tags },
    redirect: "error",
  })
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => undefined)
    throw new ApiError(
      endpoint,
      response.status,
      body,
      response.headers.get("retry-after") ?? undefined,
    )
  }
  return response.json() as Promise<T>
}
