# Live API

All content comes from the Exprovia core API; the site has no mock data. Only
the site's own copy that the API does not serve (menu feature cards and
footers, homepage text, company, FAQ and review themes) lives in
`src/content`. This page explains how a section is connected and how to
connect the next one.

## Settings

Set these in `.env.local` for development and in the hosting provider's
environment settings for production. `.env.local` is ignored by Git, so the
key never reaches the repository. `.env.example` lists every setting.

| Setting           | Example                                  | Meaning                                                                                                  |
| ----------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `BACKEND_API_URL` | `https://api.exprovia.com/api/v1/public` | Base URL of the public API, without a trailing slash.                                                    |
| `SITE_API_KEY`    | `exp_live_…`                             | Sent as the `x-site-key` header on every request. Server-side only: never prefix it with `NEXT_PUBLIC_`. |

Without `SITE_API_KEY` the site does not call the API: every API section is
empty or hidden. When a call fails, the site logs the error on the server and
hides the section. `LIVE_CONTENT` and `NEXT_PUBLIC_USE_MOCK` are no longer
read.

Settings are read when a page is built (a build without `SITE_API_KEY`
renders pages on request and reads them then). After changing them, restart
`npm run dev`, or rebuild for production.

## How a request flows

```
page (src/app/(marketing)/page.tsx)
  └─ getHomeServiceCards()          src/services/serviceCategoryService.ts
       ├─ apiClient("/service-categories?featured=true")   src/services/apiClient.ts
       │    adds the x-site-key header, caches for 1 hour, tags the cache
       ├─ serviceCategorySchema           src/schemas/serviceCategory.schema.ts
       │    checks every record; a bad record is skipped with a warning
       └─ toServiceCard()                 src/utils/serviceCategoryCard.ts
            turns API content into a card: tone, picture, link
  └─ <ServicesGrid services={…} />  src/components/sections/ServicesGrid.tsx
```

Each layer has one job:

- **apiClient**: the only place that talks to the API. It adds the key,
  rejects unsafe base URLs and throws `ApiError` on a non-2xx status.
- **Schema (zod)**: the contract. If the backend changes a field, the schema
  is the one place to update, and TypeScript then flags every use.
- **Mapper**: design decisions that the API doesn't make, such as which
  accent tone a hex colour becomes and which route a card may link to (only
  routes that exist). Pictures and icons are the dashboard's own; the site
  draws none of its own in their place.
- **Service function**: calls the API (nothing without a site key) and
  handles failure.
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

| Section (homepage)                                            | Cache tag            | Endpoint                                                           | Files                                                                                                                                   |
| ------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| What we build                                                 | `service-categories` | `GET /service-categories?featured=true&limit=6`                    | `serviceCategoryService.ts`, `serviceCategory.schema.ts`, `serviceCategoryCard.ts`                                                      |
| /services and category pages (cards + service finder)         | `service-categories` | `GET /service-categories`, `/service-categories/menu`              | `contentService.ts` (`getServiceCategoriesPage`, `getAllServiceCategories`, `getServiceCatalog`, `getServiceGoals`), `servicePillar.ts` |
| Services mega menu (header)                                   | `service-categories` | `GET /service-categories/menu`                                     | `serviceCategoryService.ts` (`withServiceMenu`), `serviceCategory.schema.ts`, `serviceMenu.ts`                                          |
| Service pages (`/services/{category}/{slug}`)                 | `service-pages`      | `GET /service-pages`, `GET /service-pages/{slug}`                  | `contentService.ts` (`getServicePageIndex`, `getServiceDetail`, `getServiceCatalog`), `servicePage.schema.ts`                           |
| Solutions mega menu (header)                                  | `solution-groups`    | `GET /solutions/menu`                                              | `solutionMenuService.ts` (`withSolutionMenu`), `solutionMenu.schema.ts`, `solutionMenu.ts`                                              |
| Industries + Solutions by goal                                | `solutions`          | `GET /solutions?featured=true`                                     | `contentService.ts` (`getFeaturedSolutionGroups`), `IndustriesSection.tsx`, `BusinessGoalsSection.tsx`                                  |
| /solutions                                                    | `solutions`          | `GET /solutions`                                                   | `contentService.ts` (`getSolutionCatalog`, `getSolutionGroups`, `getSolutionPageIndex`)                                                 |
| Solution pages (`/solutions/{slug}`)                          | `solutions`          | `GET /solutions/{slug}`                                            | `contentService.ts` (`getSolutionPage`), `solutionPage.schema.ts`                                                                       |
| Work (home "Selected work" only; the site has no /work pages) | `work`               | `GET /work?featured=true`                                          | `contentService.ts` (`getFeaturedProjects`), `projectPage.schema.ts`, see [docs/project](../project/README.md)                          |
| Insights (home, /insights, `/insights/{slug}`)                | `insights`           | `GET /insights`, `GET /insights/{slug}`, `GET /insight-categories` | `contentService.ts` (`getInsights`, `getHomeInsights`, `getInsight`, `getInsightCategories`), `insight.schema.ts`, `InlineText.tsx`     |
| Client reviews (home carousel, /reviews)                      | `reviews`            | `GET /reviews`, `GET /reviews/featured`                            | `contentService.ts` (`getReviewsPage`, `getFeaturedReviews`), `review.schema.ts`, `ReviewAvatar.tsx`. See `docs/review`                 |
| Review figures (hero, footer, company, /services, /reviews)   | `reviews`            | `GET /reviews/summary`                                             | `contentService.ts` (`getReviewSummary`), `src/content/site.ts` (`withReviewFigures`, `footerRating`)                                   |
| Footer: Services and Industries columns                       | menus, solutions     | `GET /service-categories/menu`, `GET /solutions`                   | `contentService.ts` (`getFooterColumns`): the Services menu's categories and the first six solutions of the `industry` group            |
| Category page (`/services/{slug}`): hero, Overview, services  | `service-categories` | `GET /service-categories/{slug}?limit=12`, `…/{slug}/services`     | `contentService.ts` (`getServiceCategoryPage`, `getCategoryServicesPage`); the Overview is hidden until the API sends `details`         |
| /case-studies                                                 | `case-studies`       | `GET /case-studies?limit=9`, `GET /case-studies/{slug}`            | `contentService.ts` (`getCaseStudiesPage`, `getCaseStudies`, `getCaseStudy`), `CaseStudyList.tsx`                                       |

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

### Lists a page at a time ("Load more")

Every public list pages with a cursor: `GET /x?limit=…&cursor=…` answers
`{ success, data: [...], meta: { nextCursor, hasMore } }`. Without `limit`
the backend sends only its first 12.

| List                       | First page (server)                      | "Load more" (browser → site → API)                                       | Per page |
| -------------------------- | ---------------------------------------- | ------------------------------------------------------------------------ | -------- |
| /insights                  | `getInsightsPage`                        | `/api/insights?cursor=…&category=…` → `GET /insights`                    | 12       |
| /reviews                   | `getReviewsPage`                         | `/api/reviews?cursor=…&offset=…` → `GET /reviews`                        | 30       |
| /case-studies              | `getCaseStudiesPage`                     | `/api/case-studies?cursor=…` → `GET /case-studies`                       | 9        |
| /services capability cards | `getServiceCategoriesPage`               | `/api/service-categories?cursor=…&offset=…` → `GET /service-categories`  | 12       |
| A category page's services | `getServiceCategoryPage` (with the hero) | `/api/service-categories/{slug}/services?cursor=…` → `…/{slug}/services` | 12       |

- The browser only calls the site's own `/api/…` routes, so `SITE_API_KEY`
  never leaves the server.
- A cursor the API refuses (a 400) gives page 1 again, marked `reset`, so a
  stale or made-up cursor never breaks a page. A malformed one is refused
  with a 400 before it reaches the API.
- Where every item is needed (the sitemap, static params, counts, the
  service catalog), `fetchAll` asks for `limit=100` and follows
  `nextCursor` to the last page.
- An older backend ignores `limit` and sends everything without `meta`:
  that is read as the only page, so the site works with either.
- While a page loads, placeholder cards (`SkeletonItems`) hold its place and
  the button shows a spinner. The new cards rise in one after another with a
  short ring, the first takes focus, and it glides into view if it landed
  below the fold. All of it is in `src/components/ui/LoadMore.tsx`.
- Service categories: a paged list sends each category's first four
  services and `serviceCount`. `GET /service-categories/menu` names every
  service, so the catalog (finder, map, links, static params) is completed
  from it (`withMenuServices`). Counts use `serviceCount`.
- /case-studies: the hero counts every case study (`getCaseStudies`, all
  pages, cached), the grid pages through the API.

### Insights: how it works

Matches the backend's public insight service
(`src/services/insightPage.service.ts` in exprovia-core-backend).

- Every article comes from the API. Until one is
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
  Industries section, `business-goal` (or `goal`) the "Solutions by goal"
  section. A section is
  hidden when its group is missing or the API fails.
- Solution pages are built ahead for every published slug, and a solution
  published later renders on its first visit (`dynamicParams = true`), so
  a new solution needs no code or rebuild. Unknown slugs are a 404.
- Refresh after an edit with the `solution-groups` and `solution-pages`
  tags, or `solution-page:<slug>` for one page. The Solutions menu uses the
  same two tags.
- Icons: a group, solution or capability shows its `icon` (a react-icons/lu
  name such as `LuFactory`), else the legacy `iconUrl` picture, else the
  default icon (`LuSparkles`).
  Goal cards show the solution's `imageUrl` from the dashboard, or no
  picture when it is empty.
- Sections the API doesn't send are hidden: today that is the Live demo,
  the testimonial and "Services we use" (`demo`, `testimonial`,
  `serviceIds`).

### /services and category pages: field mapping

/services shows one card per category. Each card opens the category page
(`/services/{slug}`), which lists that category's services; a published
service opens its own page under its category
(`/services/{category}/{slug}`). The old `/services/category/{slug}` and
`/services/{service}` URLs move there with a permanent redirect. Category pages are
built ahead for every category and a new one renders on its first visit.
Unknown slugs are a 404.

| API field                                                    | On /services                                                                                                                                                 |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slug`, `name`                                               | Category page (`/services/{slug}`) and title                                                                                                                 |
| `tagline`, `description`                                     | Capability tagline and text; the tagline is also the service finder goal                                                                                     |
| `color`, `icon`, `imageUrl`                                  | Accent tone, icon and the dashboard picture (none when `imageUrl` is empty); same rules as the homepage cards                                                |
| `tags`                                                       | Hint on the service finder goal                                                                                                                              |
| `services[].slug`, `title`, `shortDescription`, `cardPoints` | Service card on the category page: anchor (`#{slug}`), name, text and chips                                                                                  |
| `services[].pagePublished`                                   | The card links to `/services/{category}/{slug}` only when this is true **and** the site has that page; otherwise it shows "Coming soon" and links to contact |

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
| `slug`                                      | Link to `/services/{slug}` when /services lists that category, otherwise `/services`                    |
| `imageUrl`                                  | Picture, shown whole; a card without one shows none                                                     |
| `isFeatured`                                | Filtered by the API (`?featured=true`); the site shows what it returns, in order                        |
| `services`                                  | Not used on this card                                                                                   |

The section heading counts the cards: "Three ways we put AI to work…".

### Services mega menu: field mapping

| API field                    | In the menu                                                                                                                                    |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                       | Column title                                                                                                                                   |
| `slug`                       | Column link and "View all": `/services/{slug}` when /services lists that category, otherwise `/services`. Tone from its /services card         |
| `icon`                       | Column icon (react-icons/lu name). Without a known name, the category's `icon` from `GET /service-categories`, else the default icon           |
| `services[].name`            | Link text                                                                                                                                      |
| `services[].slug`, `hasPage` | Opens `/services/{category}/{slug}` when `hasPage` is true (the page is published; it renders on its first visit). Otherwise the category page |

The feature card ("AI Discovery Sprint") and the line under the menu, with
its "All services" link to /services, are the site's own copy in
`src/content/site.ts`. If the API fails, the Services menu is hidden and the
error is logged.

### Solutions mega menu: field mapping

| API field                                                 | In the menu                                                                                         |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `label`                                                   | Column title                                                                                        |
| `id`                                                      | Column link and "View all": `/solutions#{anchor}` of the group with that id, otherwise `/solutions` |
| `icon`                                                    | Column icon (react-icons/lu name). Without a known name, the default icon                           |
| `tone`                                                    | Column colour (`p`, `s` or `t`); otherwise rotates through the three                                |
| `solutions[].name`                                        | Link text                                                                                           |
| `solutions[].slug`                                        | Opens `/solutions/{slug}` only when the site has that page; otherwise the group section             |
| `href`, `iconUrl`, `color`, `hasMore`, `solutions[].href` | Not used: the site builds its own links so they only open pages it can render                       |

The feature card and the line under the menu are the site's own copy in
`src/content/site.ts`. If the API fails, the Solutions menu is hidden and the
error is logged.

The header always reads both mega menus from the API. A build with `SITE_API_KEY` prerenders pages with the menus; a build without
it renders pages on request, with the running server's settings. A column
without a known `icon` name gets the default icon (`LuSparkles`).

## Connecting the next section

1. Write a zod schema for the response in `src/schemas/`, using
   `apiEnvelope()` for the `{ success, data }` wrapper.
2. If the API's shape differs from what the component needs, add a mapper in
   `src/utils/`.
3. Add a service function that calls `apiClient` with a cache tag. Without
   a site key (`isApiConfigured()`) it returns nothing; when the call fails
   it logs the error and the section is hidden.
4. Save a real response in `tests/fixtures/` and test the schema and mapper
   against it (see `tests/serviceCategories.spec.ts`). Tests must not call
   the live API. Serve it from the fixture API too
   (`tests/support/fixture-api.mjs`), which every page test reads.
5. Add a row to the table above.

## Tests

The browser tests never call the real API. CI builds with a plain
`npm run build` and no site key, so the pages render on request (see
`src/app/layout.tsx`). `npm test` then starts the production server with a
local fixture API (`tests/support/fixture-api.mjs`, port 4010) that serves
the saved responses in `tests/fixtures/` and records the leads the contact
form sends. It accepts only the key `test-site-key`, so CI needs no secret.
On a machine whose `.env.local` has the real key, build with
`npm run build:e2e`: the same build, without the key.
