# Live API

The site is moving from local mock data (`src/mocks`) to the Exprovia core
API one section at a time. This page explains how a section is connected and
how to connect the next one.

## Settings

Set these in `.env.local` for development and in the hosting provider's
environment settings for production. `.env.local` is ignored by Git, so the
key never reaches the repository. `.env.example` lists every setting.

| Setting                | Example                                  | Meaning                                                                                                  |
| ---------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `BACKEND_API_URL`      | `https://api.exprovia.com/api/v1/public` | Base URL of the public API, without a trailing slash.                                                    |
| `SITE_API_KEY`         | `exp_live_…`                             | Sent as the `x-site-key` header on every request. Server-side only: never prefix it with `NEXT_PUBLIC_`. |
| `LIVE_CONTENT`         | `service-categories`                     | Comma-separated resources served from the API. Everything else keeps using the mocks.                    |
| `NEXT_PUBLIC_USE_MOCK` | `true`                                   | `false` switches every resource to the API at once. Use it only when the API serves everything.          |

Without `SITE_API_KEY` the API answers `401 Unauthorized`. The site then logs
the error on the server and hides the section; it does not fall back to mock
content that may not match the backend.

Settings are read when a page is built (a build without `SITE_API_KEY`
renders pages on request and reads them then). After changing them, restart
`npm run dev`, or rebuild for production.

## How a request flows

```
page (src/app/(marketing)/page.tsx)
  └─ getHomeServiceCards()          src/services/serviceCategoryService.ts
       ├─ isLive("service-categories")?   src/services/contentSource.ts
       │    no  → mock cards (src/mocks/services.mock.ts), as before
       │    yes ↓
       ├─ apiClient("/service-categories?featured=true")   src/services/apiClient.ts
       │    adds the x-site-key header, caches for 1 hour, tags the cache
       ├─ serviceCategorySchema           src/schemas/serviceCategory.schema.ts
       │    checks every record; a bad record is skipped with a warning
       └─ toServiceCard()                 src/utils/serviceCategoryCard.ts
            turns API content into a card: tone, illustration, link
  └─ <ServicesGrid services={…} />  src/components/sections/ServicesGrid.tsx
```

Each layer has one job:

- **apiClient**: the only place that talks to the API. It adds the key,
  rejects unsafe base URLs and throws `ApiError` on a non-2xx status.
- **Schema (zod)**: the contract. If the backend changes a field, the schema
  is the one place to update, and TypeScript then flags every use.
- **Mapper**: design decisions that the API doesn't make, such as which
  accent tone a hex colour becomes, which illustration a category gets, and
  which route a card may link to (only routes that exist).
- **Service function**: chooses live or mock and handles failure.
- **Component**: only renders what it is given.

## Caching and updates

Service categories, the Services menu, service pages, Insights and Work
refresh every 5 minutes (`revalidate: 300`), the same as the backend cache;
other responses every hour. Each uses a tag such as `service-categories`,
`service-pages` or `work`, the names the backend sends (its
`revalidation.service.ts`; the dashboard's Revalidation page lists them).
The Services menu uses `service-categories`; the Solutions menu and lists use
`solution-groups` and `solution-pages`; topics also use `insight-categories`. To show a backend change straight away, have the
backend (or anyone with the secret) call:

```
POST /api/revalidate
Authorization: Bearer <REVALIDATION_SECRET>
{ "tags": ["service-categories"] }
```

## Connected sections

| Section (homepage)                                    | Resource name        | Endpoint                                                                           | Files                                                                                                                                                            |
| ----------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What we build                                         | `service-categories` | `GET /service-categories?featured=true`                                            | `serviceCategoryService.ts`, `serviceCategory.schema.ts`, `serviceCategoryCard.ts`                                                                               |
| /services and category pages (cards + service finder) | `service-categories` | `GET /service-categories`                                                          | `contentService.ts` (`getAllServiceCategories`, `getServiceCatalog`, `getServiceGoals`), `servicePillar.ts`                                                      |
| Services mega menu (header)                           | always (no mock)     | `GET /service-categories/menu`                                                     | `serviceCategoryService.ts` (`withServiceMenu`), `serviceCategory.schema.ts`, `serviceMenu.ts`                                                                   |
| Service pages (`/services/{slug}`)                    | `service-pages`      | `GET /service-pages`, `GET /service-pages/{slug}`                                  | `contentService.ts` (`getServicePageIndex`, `getServiceDetail`, `getServiceCatalog`), `servicePage.schema.ts`                                                    |
| Solutions mega menu (header)                          | always (no mock)     | `GET /solutions/menu`                                                              | `solutionMenuService.ts` (`withSolutionMenu`), `solutionMenu.schema.ts`, `solutionMenu.ts`                                                                       |
| Industries + Solutions by goal                        | `solutions`          | `GET /solutions?featured=true`                                                     | `contentService.ts` (`getFeaturedSolutionGroups`), `IndustriesSection.tsx`, `BusinessGoalsSection.tsx`                                                           |
| /solutions                                            | `solutions`          | `GET /solutions`                                                                   | `contentService.ts` (`getSolutionCatalog`, `getSolutionGroups`, `getSolutionPageIndex`)                                                                          |
| Solution pages (`/solutions/{slug}`)                  | `solutions`          | `GET /solutions/{slug}`                                                            | `contentService.ts` (`getSolutionPage`), `solutionPage.schema.ts`                                                                                                |
| Work (home "Selected work", /work, `/work/{slug}`)    | `work`               | `GET /work?featured=true`, `GET /work`, `GET /work/categories`, `GET /work/{slug}` | `contentService.ts` (`getFeaturedProjects`, `getProjects`, `getWorkCategories`, `getProject`), `projectPage.schema.ts`, see [docs/project](../project/README.md) |
| Insights (home, /insights, `/insights/{slug}`)        | always (no mock)     | `GET /insights`, `GET /insights/{slug}`, `GET /insight-categories`                 | `contentService.ts` (`getInsights`, `getHomeInsights`, `getInsight`, `getInsightCategories`), `insight.schema.ts`, `InlineText.tsx`                              |
| Client reviews (home carousel, /reviews)              | `reviews`            | `GET /reviews`                                                                     | `contentService.ts` (`getReviews`), `review.schema.ts`, `ReviewAvatar.tsx`. See `docs/review`                                                                    |

### Contact form (leads): how it works

The contact form (`LeadCaptureForm.tsx`, homepage `#contact`) calls only this
site's route handlers. They call the API from the server with `SITE_API_KEY`,
so the key never reaches the browser. Files: `src/app/api/leads/`,
`src/services/leadService.ts` (server), `src/services/leadApi.ts` (browser),
`src/schemas/lead.schema.ts`.

- `GET /api/leads/form-options` when the form loads. It returns the
  backend's `GET /leads/form-options`, cached for 5 minutes with the tag
  `lead-form-options`. `serviceOptions[{ value, label }]` fill "Main service"
  (sends `value`, shows `label`); `budgetOptions[]` fill "Budget". "Not sure
  yet" comes from the backend. While loading, the dropdowns are disabled; if
  it fails, a "Try again" link reloads them.
- `POST /api/leads` on submit with `fullName`, `email`, `phone`, `company`,
  `serviceInterest`, `goal`, `budget`, `message`, `marketingConsent`,
  `sourcePageUrl` (`window.location.href`), `utmSource/Medium/Campaign`
  (from `utm_*` in the URL), `referrer` and the empty honeypot `website`.
  The browser checks the backend's rules first and the route checks them
  again. The route then calls `POST /leads` with the visitor's IP
  (`X-Forwarded-For`) and `User-Agent`, so the backend's limit of 5 leads
  per 10 minutes applies to each visitor, not to the whole site.
- 201 shows a thank-you message. Errors come back as
  `{ success: false, error: { code, message, fields? } }`: 400
  `VALIDATION_ERROR` marks the fields; 400 `REJECTED` (for example a service
  the backend no longer offers) shows the backend's message and reloads the
  options; 429 `RATE_LIMITED` asks the visitor to wait; 503 `NOT_CONFIGURED`
  (no `SITE_API_KEY`) and 502 `UPSTREAM_ERROR` show the error and the email
  address.

### Insights: how it works

Matches the backend's public insight service
(`src/services/insightPage.service.ts` in exprovia-core-backend).

- There is no mock: every article comes from the API. Until one is
  published, /insights shows "New articles are on the way" and the homepage
  section is hidden.
- `GET /insights` sends cards; `GET /insights/{slug}` adds `seo`,
  `takeaways`, `body`, `faqs` and `related`. Topic labels and card tags come
  from `GET /insight-categories`.
- The homepage shows up to six articles marked featured for this site, or
  the newest six when none is featured. The API has no `?featured=true`
  filter; the site reads `featured` from each card.
- Body blocks: `heading` (level 2 or 3; level 2 feeds the table of
  contents), `paragraph`, `list`, `callout`, `quote`, `image`, `table` and
  `code`. Unknown types are skipped. Running text may hold `**bold**` and
  `[text](link)`; `InlineText` renders it without HTML.
- `seo.title`, `seo.description` and `seo.keywords` feed the page metadata;
  FAQs also become FAQ structured data.
- An article without a cover picture still shows, without an image.
  Cloudinary pictures are shown without Next.js image optimization.
- The backend caches answers for 5 minutes, and so does the site: a
  dashboard change shows within about 5 minutes. To show it at once, POST
  `{ "tags": ["insights"] }` (or `insight:<slug>`) to `/api/revalidate`.

### Solutions: how it works

- `GET /solutions` returns groups, each with its solution cards. The site
  reads the groups (sections on /solutions) and the cards (tiles, sitemap,
  menu links, static pages) from this one call.
- The homepage takes the featured groups by id: `industry` fills the
  Industries section, `goal` the "Solutions by goal" section. A section is
  hidden when its group is missing or the API fails.
- Solution pages are built ahead for every published slug, and a solution
  published later renders on its first visit (`dynamicParams = true`), so
  a new solution needs no code or rebuild. Unknown slugs are a 404.
- Refresh after an edit with the `solution-groups` and `solution-pages`
  tags, or `solution-page:<slug>` for one page. The Solutions menu uses the
  same two tags.
- Icons: a group, solution or capability shows its `icon` (a react-icons/lu
  name such as `LuFactory`), else the legacy `iconUrl` picture. While the
  API sends neither, known groups, pages and capabilities keep their mock
  icon, and anything new gets the default icon (`LuSparkles`).
  Goal cards use a built-in photo while `imageUrl` is empty.
- Sections the API doesn't send are hidden: today that is the Live demo,
  the testimonial and "Services we use" (`demo`, `testimonial`,
  `serviceIds`).

### /services and category pages: field mapping

/services shows one card per category. Each card opens the category page
(`/services/category/{slug}`), which lists that category's services; a
published service opens its own page (`/services/{slug}`). Category pages are
built ahead for every category and a new one renders on its first visit.
Unknown slugs are a 404.

| API field                                                    | On /services                                                                                                                                      |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slug`, `name`                                               | Category page (`/services/category/{slug}`) and title                                                                                             |
| `tagline`, `description`                                     | Capability tagline and text; the tagline is also the service finder goal                                                                          |
| `color`, `icon`                                              | Accent tone, icon and illustration (same rules as the homepage cards)                                                                             |
| `tags`                                                       | Hint on the service finder goal                                                                                                                   |
| `services[].slug`, `title`, `shortDescription`, `cardPoints` | Service card on the category page: anchor (`#{slug}`), name, text and chips                                                                       |
| `services[].pagePublished`                                   | The card links to `/services/{slug}` only when this is true **and** the site has that page; otherwise it shows "Coming soon" and links to contact |

Counts (capabilities, services) are worked out from the API. The Services
mega menu and the homepage cards link to the category pages; the service
finder links to a service's page, else its card on the category page. A category without
services still shows as a capability but gets no finder goal.

### What we build: field mapping

| API field                                   | On the card                                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `name`                                      | Title                                                                                                   |
| `cardDescription`, `description`, `tagline` | Text: the first one that is set                                                                         |
| `tags`                                      | Tags: the first three                                                                                   |
| `color`                                     | Accent tone: `#5B3DF5` purple, `#E85F2A` orange, `#0B8F6E` teal. Other colours rotate through the three |
| `slug`                                      | Link to `/services/category/{slug}` when /services lists that category, otherwise `/services`           |
| `slug`, then `icon`                         | Illustration: one is drawn for each built-in category; a new one gets the closest match to its icon     |
| `isFeatured`                                | Filtered by the API (`?featured=true`); the site shows what it returns, in order                        |
| `services`, `imageUrl`                      | Not used on this card yet                                                                               |

The section heading counts the cards: "Three ways we put AI to work…".

### Services mega menu: field mapping

| API field                    | In the menu                                                                                                                                                                              |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                       | Column title                                                                                                                                                                             |
| `slug`                       | Column link and "View all": `/services/category/{slug}` when /services lists that category, otherwise `/services`. Tone from its /services card                                          |
| `icon`                       | Column icon (react-icons/lu name). Without a known name, the icon for the slug in `src/utils/menuIcons.ts`, else the default icon                                                        |
| `services[].name`            | Link text                                                                                                                                                                                |
| `services[].slug`, `hasPage` | Opens `/services/{slug}` when `hasPage` is true (the page is published; it renders on its first visit). In mock mode the site must also have that mock page. Otherwise the category page |

The feature card ("AI Discovery Sprint") and the line under the menu still
come from the bootstrap mock. If the API fails, the Services menu is hidden
and the error is logged.

### Solutions mega menu: field mapping

| API field                                                 | In the menu                                                                                                                     |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `label`                                                   | Column title                                                                                                                    |
| `id`                                                      | Column link and "View all": `/solutions#{anchor}` of the group with that id, otherwise `/solutions`                             |
| `icon`                                                    | Column icon (react-icons/lu name). Without a known name, the icon for the id in `src/utils/menuIcons.ts`, else the default icon |
| `tone`                                                    | Column colour (`p`, `s` or `t`); otherwise rotates through the three                                                            |
| `solutions[].name`                                        | Link text                                                                                                                       |
| `solutions[].slug`                                        | Opens `/solutions/{slug}` only when the site has that page; otherwise the group section                                         |
| `href`, `iconUrl`, `color`, `hasMore`, `solutions[].href` | Not used: the site builds its own links so they only open pages it can render                                                   |

The feature card and the line under the menu still come from the bootstrap
mock. If the API fails, the Solutions menu is hidden and the error is logged.

Both mega menus have no mock: the header always reads them from the API. A
build with `SITE_API_KEY` prerenders pages with the menus; a build without
it renders pages on request, with the running server's settings. A new
column without an `icon` name gets the default icon until it is added to
`src/utils/menuIcons.ts`.

## Connecting the next section

1. Add the resource name to `LiveResource` in `src/services/contentSource.ts`.
2. Write a zod schema for the response in `src/schemas/`, using
   `apiEnvelope()` for the `{ success, data }` wrapper.
3. If the API's shape differs from what the component needs, add a mapper in
   `src/utils/`.
4. Add a service function that calls `apiClient` with a cache tag, and
   falls back to the existing mock when the resource is not live.
5. Save a real response in `tests/fixtures/` and test the schema and mapper
   against it (see `tests/serviceCategories.spec.ts`). Tests must not call
   the live API. If a page always reads the endpoint, also serve it from the
   fixture API (`tests/support/fixture-api.mjs`).
6. Add the name to `LIVE_CONTENT` and add a row to the table above.

## Tests

The browser tests never call the real API. CI builds with a plain
`npm run build` and no site key, so the pages render on request (see
`src/app/layout.tsx`). `npm test` then starts the production server with a
local fixture API (`tests/support/fixture-api.mjs`, port 4010) that serves
the saved responses in `tests/fixtures/` and records the leads the contact
form sends. It accepts only the key `test-site-key`, so CI needs no secret.
On a machine whose `.env.local` has the real key, build with
`npm run build:e2e`: the same build, without the key.
