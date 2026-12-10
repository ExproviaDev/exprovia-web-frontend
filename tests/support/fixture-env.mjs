/**
 * Settings shared by the fixture API (fixture-api.mjs), the e2e build
 * (with-fixture-api.mjs) and playwright.config.ts.
 *
 * The test suite never talks to the real backend: CI has no site key by
 * design, and a test run must never send a lead to the real backend. The
 * site is built and served against a local stand-in that answers from the
 * saved responses in tests/fixtures.
 */

export const fixtureApiPort = Number(process.env.FIXTURE_API_PORT) || 4010
export const fixtureApiOrigin = `http://127.0.0.1:${fixtureApiPort}`
/** Not a real key: the fixture API accepts only this one. */
export const fixtureSiteKey = "test-site-key"

/**
 * Environment for building and serving the site in tests. Content comes from
 * the mocks, as in CI; the parts that only exist in the API (the header
 * menus, Insights and the lead form) come from the fixture API. Values set
 * here, empty ones included, override .env.local.
 */
export const fixtureEnv = {
  BACKEND_API_URL: `${fixtureApiOrigin}/api/v1/public`,
  SITE_API_KEY: fixtureSiteKey,
  LIVE_CONTENT: "",
  NEXT_PUBLIC_USE_MOCK: "true",
}
