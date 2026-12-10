/**
 * Settings shared by the fixture API (fixture-api.mjs) and the tests.
 * playwright.config.ts repeats the port and the key: it cannot import from
 * tests/, which the Docker build leaves out.
 *
 * The test suite never talks to the real backend: CI has no site key by
 * design, and a test run must never send a lead to the real backend. The
 * site is served against a local stand-in that answers from the saved
 * responses in tests/fixtures.
 */

export const fixtureApiPort = Number(process.env.FIXTURE_API_PORT) || 4010
export const fixtureApiOrigin = `http://127.0.0.1:${fixtureApiPort}`
/** Not a real key: the fixture API accepts only this one. */
export const fixtureSiteKey = "test-site-key"
