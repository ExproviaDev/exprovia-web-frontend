# Exprovia agency website

The Soft Bento homepage lives in `src/app/(marketing)/page.tsx` with a shared site layout in `src/app/layout.tsx`. The project uses Next.js 16, React 19, strict TypeScript, Tailwind CSS 4, Outfit through `next/font`, Zod, ESLint, Prettier, and Playwright.

## Run locally

Use Node.js 20.9 or newer with npm. Development and verification used Node.js 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For production and verification:

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

Run `npx playwright install chromium` once and then `npm test` against the completed production build. On Windows, set `$env:PLAYWRIGHT_CHANNEL = 'msedge'` to use installed Microsoft Edge. The suite starts a local production server on port 3100 and checks navigation, responsive access, motion preferences, and the consultation form.

## Where to work

| Location | Contents |
| --- | --- |
| `src/app` | Shared layouts, homepage route, metadata, crawler files and 404 |
| `src/components/layout` | Header, desktop and mobile navigation, and footer |
| `src/components/media` | Viewport-aware background video |
| `src/components/sections` | Marketing page sections, including the hero, stats, services grid and CTA banner |
| `src/components/widgets` | Consultation form and chat UI |
| `src/features/contact`, `src/features/chat` | Shared consultation validation and local chat behavior |
| `src/config`, `src/data` | Site identity, current anchor destinations and video slots |
| `src/app/site.css`, `src/app/interactions.css` | Design tokens, responsive layouts, hover and reveal styles |
| `public`, `tests` | Site media and browser verification |

For homepage scroll reveals, use `data-reveal="rise"` on headings and `data-reveal="fade"` on cards or media that should stay stationary. Add `data-reveal-group` to a card grid for a short stagger. The shared `ScrollReveal` component runs the effect once and respects reduced motion.

## Deployment configuration

Copy `.env.example` to `.env.local` for local overrides or set deployment environment variables before building.

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public website origin used for metadata, site schema, and sitemap |
| `SITE_EMAIL` | Verified public contact address displayed on the site |
| `SITE_INDEXABLE` | Set to `true` for the intended public production build. The default disables indexing and leaves the sitemap empty. |

Deploy to a Next.js-capable Node or managed hosting platform that supports the Image Optimization endpoint. Confirm the canonical domain, email address, client names, reviews, outcome figures, guarantees, and prices before enabling indexing. Add approved Privacy and Terms pages when available.

The form validates locally and displays the configured consultation email, if available. It does not submit data or create bookings. The demo approval button changes the illustration state locally. See [adding new pages](docs/adding-new-pages.md) for routing and form integration, and [media assets](docs/media-assets.md) for the video mapping.


## Milestone 1 data flow

- `src/services/contentService.ts` exposes `getBootstrapData()`, validates the live payload and resolves featured cards in the order of `featured_service_ids`. The root layout passes typed navigation to the header and footer. The homepage passes typed data to the hero, trust band and services grid.
- `src/types/api.types.ts` contains the API contracts from the specification. The bootstrap contract has optional presentation fields for the current design, including menu groups and feature panels, footer columns and CTAs, hero actions, and inline featured cards. Empty mock logo URLs preserve the existing text wordmarks.
- `src/mocks/bootstrap.mock.ts` holds the menu, footer and homepage bootstrap content. `src/mocks/services.mock.ts` holds the six featured card records. Internal navigation targets the published case-study page and implemented homepage sections.
- `src/app/globals.css` maps Tailwind utilities to the shared color and font tokens. `src/app/design-tokens.css` holds typography, spacing and radii. The project uses its existing Next.js App Router and strict TypeScript setup.

Mock mode is the default. To enable live content, set `NEXT_PUBLIC_USE_MOCK=false`, `BACKEND_API_URL` and the server-only `SITE_API_KEY` before building. The client sends `x-site-key` on server requests, rejects redirects and uses a one-hour revalidation interval with content-specific tags. This implementation assumes `GET /bootstrap` returns a bare bootstrap object and `GET /services` returns an array containing the requested featured IDs. The services request is only needed when a referenced card is absent from the bootstrap response. Confirm these endpoint paths and response shapes with the Hono team before deploying live mode.

The existing homepage shell, case-study route, local contact form and chat remain available. The services route engine, location SEO and revalidation webhook, lead integration, streaming chat and Lighthouse targets belong to Milestones 2–4. The example environment file leaves secrets empty. Supply them through the hosting environment.

## Reserved marketing and API paths

The marketing route group preserves the public URLs for the homepage and the existing case-study page. The folders below contain only tracking markers until their route implementations are ready.

| Folder | Future entry point |
| --- | --- |
| `src/app/(marketing)/services` | `page.tsx` and `[slug]/page.tsx` for the service catalog |
| `src/app/(marketing)/case-studies/[slug]` | `page.tsx` for individual case studies |
| `src/app/(marketing)/locations/[slug]` | `page.tsx` for localized landing pages |
| `src/app/api/revalidate` | `route.ts` for the CMS revalidation webhook |

Future backend adapters belong in `src/services/leadService.ts` and `src/services/chatService.ts`. Future location and case-study fixtures belong in `src/mocks/locations.mock.ts` and `src/mocks/caseStudies.mock.ts`. The current form and chatbot live in `src/components/widgets` and use their existing local behavior.
