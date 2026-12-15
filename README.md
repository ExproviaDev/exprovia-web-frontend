# Exprovia agency website

Exprovia's official frontend targets [exprovia.com](https://exprovia.com), with https://exprovia-web.vercel.app/ as the design reference. The frontend lead is Ashish.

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

Run `npx playwright install chromium` once. The tests run against a production build without the site key, as in CI: `npm run build` when `.env.local` has no `SITE_API_KEY`, otherwise `npm run build:e2e` (the same build without the key). Then run `npm test`. The tests never call the real API: `npm test` starts a production server on port 3100 together with a local fixture API (`tests/support/fixture-api.mjs`, port 4010) that serves the saved responses in `tests/fixtures/`. Run `npm run build` again before `npm start`. On Windows, set `$env:PLAYWRIGHT_CHANNEL = 'msedge'` to use installed Microsoft Edge. The suite checks navigation, responsive access, motion preferences, and the contact form.

## Project structure

```
src/
├── app/
│   ├── (marketing)/
│   │   ├── layout.tsx                 # Marketing-only behaviour (scroll reveal)
│   │   ├── page.tsx                   # Homepage
│   │   ├── services/[category]/[slug]/page.tsx   # Service detail pages
│   │   ├── locations/[slug]/page.tsx  # Localized landing pages
│   │   └── case-studies/[slug]/page.tsx
│   ├── api/
│   │   ├── revalidate/route.ts        # CMS revalidation webhook
│   │   ├── leads/                     # Contact form: sends leads to the backend
│   │   └── chat/route.ts              # Site assistant endpoint
│   ├── globals.css
│   └── layout.tsx                     # Header, footer and chat widget for every page
├── components/
│   ├── layout/      # Header (Navbar), MegaMenu, Footer
│   ├── sections/    # Page sections and page templates (HeroSection, ServicesGrid, StatsCounter, ServiceDetailPage, CaseStudyPage, LocationPage)
│   ├── widgets/     # Interactive client pieces (LeadCaptureForm, AiChatbotWidget, ChatbotPreview, ServiceSubnav)
│   └── ui/          # Reusable primitives (ServiceIcon, JsonLd, BackgroundVideo, ScrollReveal)
├── config/          # routes.ts (anchors, pages, path helpers), site.ts, media.ts
├── content/         # The site's own copy the API does not serve (header, footer, homepage text, company, FAQ, review themes)
├── services/        # apiClient.ts, contentService.ts (data getters), chatService.ts
├── types/           # api.types.ts (single source of truth)
└── utils/           # jsonLd.ts, cn.ts
```

| Location | Contents |
| --- | --- |
| `src/app` | Layouts, routes, metadata, crawler files, API route handlers and 404 |
| `src/components/layout` | Header, desktop and mobile navigation, and footer |
| `src/components/sections` | Marketing sections and the shared page templates for services, case studies and locations |
| `src/components/widgets` | Client Components: consultation form, chat widget, chat preview, case-study demo and on-page navigation |
| `src/components/ui` | Small reusable primitives used across sections |
| `src/config` | Site identity, routes and path helpers, homepage video slots |
| `src/content` | The site's own copy that the API does not serve: menu feature cards and footers, homepage text, company, FAQ and review themes |
| `src/services` | API client, content getters used by pages, and the site assistant |
| `src/utils` | Structured data builders and class-name helper |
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

The contact form sends leads to the backend through the site's `/api/leads` route, so `SITE_API_KEY` stays on the server (see [the API notes](docs/api/README.md#contact-form-leads-how-it-works)). The demo approval button changes the illustration state locally. See [adding new pages](docs/adding-new-pages.md) for routing and form integration, and [media assets](docs/media-assets.md) for the video mapping.

### GitHub Actions CI/CD

The `CI/CD` workflow runs lint, strict type checking, a production build, and the Playwright suite on pull requests targeting `main` and on pushes to `main`. A successful push to `main` deploys the production build to Vercel.

Add these repository secrets under **Settings → Secrets and variables → Actions**:

| Secret              | Source                                                              |
| ------------------- | ------------------------------------------------------------------- |
| `VERCEL_TOKEN`      | Create a token in Vercel account settings                           |
| `VERCEL_ORG_ID`     | `orgId` from the linked Vercel project's `.vercel/project.json`     |
| `VERCEL_PROJECT_ID` | `projectId` from the linked Vercel project's `.vercel/project.json` |

Keep these values in GitHub Secrets, not in the repository. The deploy job fails with an explicit error until all three are configured.

## Milestone 1 data flow

- `src/services/contentService.ts` exposes `getBootstrapData()`, which returns the site's own copy from `src/content/site.ts`. The root layout adds the Services and Solutions menus, the footer's Services and Industries links and its rating from the API, then passes typed navigation to the header and footer.
- `src/types/api.types.ts` contains the API contracts from the specification. The bootstrap contract has optional presentation fields for the current design, including menu groups and feature panels, footer columns and CTAs, hero actions, and inline featured cards. Empty mock logo URLs preserve the existing text wordmarks.
- `src/content/site.ts` holds the menu feature cards and footers, the footer's Company column and the homepage text. The review figures (hero, footer, company and services pages) come from `GET /reviews/summary`.
- `src/app/globals.css` maps Tailwind utilities to the shared color and font tokens. `src/app/design-tokens.css` holds typography, spacing and radii. The project uses its existing Next.js App Router and strict TypeScript setup.

All content comes from the content API: there are no mocks. Set `BACKEND_API_URL` (optional, defaults to production) and the server-only `SITE_API_KEY`. Without a key the pages render on request and show no API content (CI builds this way; the tests serve content from the fixture API in `tests/support`). The client sends `x-site-key` on server requests, rejects redirects and revalidates with content-specific tags.

The homepage, service, case-study and location routes, the revalidation webhook and the chat endpoint are in place (see below). Live content endpoints for services, case studies and locations, lead integration, streaming AI chat and Lighthouse targets belong to Milestones 2–4. The example environment file leaves secrets empty. Supply them through the hosting environment.

## Dynamic routes and API

Pages read content through the getters in `src/services/contentService.ts`. Service detail pages use `GET /service-pages` and `GET /service-pages/{slug}` in live mode and are validated by `src/schemas/servicePage.schema.ts` (see [docs/service-page-schema.md](docs/service-page-schema.md)). Case studies use `GET /case-studies` and `GET /case-studies/{slug}`. The API publishes no location pages yet.

| Route | Content | Notes |
| --- | --- | --- |
| `/services/[category]` | `GET /service-categories` | One page per category. Old `/services/category/{slug}` and `/services/{service}` links move to the new URLs (308). |
| `/services/[category]/[slug]` | `GET /service-pages/{slug}` | A page published in the dashboard renders on its first visit, under the category that lists it. |
| `/case-studies/[slug]` | `GET /case-studies/{slug}` | `/case-studies` lists published studies. Demonstration studies are `noindex` and left out of the sitemap. |
| `/locations/[slug]` | — | Uses the `LocationPageResponse` contract. The API publishes none yet, so every location returns 404. |
| `POST /api/revalidate` | — | Requires `Authorization: Bearer $REVALIDATION_SECRET`. Body: `{ "tags": [...], "paths": [...] }`. Returns 503 until the secret is set. |
| `POST /api/chat` | `src/services/chatService.ts` | Body: `{ "message": "..." }`. Answers from the same local topic matching as the chat widget. No AI provider is connected yet. |

Each dynamic route sets `dynamicParams = false` and builds only the slugs returned by its getter, so unpublished slugs return 404. The sitemap is generated from the same getters and keeps the `SITE_INDEXABLE` gate.

Future backend adapters for the consultation form belong in `src/services/leadService.ts`. The current form and chat widget live in `src/components/widgets` and keep their existing local behaviour.
