# Exprovia agency website

The Soft Bento homepage lives in `src/app/page.tsx` with a shared site layout in `src/app/layout.tsx`. The project uses Next.js 16, React 19, strict TypeScript, Tailwind CSS 4, Outfit through `next/font`, Zod, ESLint, Prettier, and Playwright.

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
| `src/features/home` | Seventeen individual homepage sections and enhancements |
| `src/features/contact` | Consultation form and shared validation schema |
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

