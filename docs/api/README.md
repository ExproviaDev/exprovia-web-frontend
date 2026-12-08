# Live API

The site is moving from local mock data (`src/mocks`) to the Exprovia core
API one section at a time. This page explains how a section is connected and
how to connect the next one.

## Settings

Set these in `.env.local` for development and in the hosting provider's
environment settings for production. `.env.local` is ignored by Git, so the
key never reaches the repository. `.env.example` lists every setting.

| Setting                | Example                                                | Meaning                                                                                                  |
| ---------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `BACKEND_API_URL`      | `https://exprovia-core-api.onrender.com/api/v1/public` | Base URL of the public API, without a trailing slash.                                                    |
| `SITE_API_KEY`         | `exp_live_…`                                           | Sent as the `x-site-key` header on every request. Server-side only: never prefix it with `NEXT_PUBLIC_`. |
| `LIVE_CONTENT`         | `service-categories`                                   | Comma-separated resources served from the API. Everything else keeps using the mocks.                    |
| `NEXT_PUBLIC_USE_MOCK` | `true`                                                 | `false` switches every resource to the API at once. Use it only when the API serves everything.          |

Without `SITE_API_KEY` the API answers `401 Unauthorized`. The site then logs
the error on the server and hides the section; it does not fall back to mock
content that may not match the backend.

Settings are read when a page is built. After changing them, restart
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

Responses are cached for one hour (`revalidate: 3600`) under the tag
`service-categories`. To show a backend change straight away, have the
backend (or anyone with the secret) call:

```
POST /api/revalidate
Authorization: Bearer <REVALIDATION_SECRET>
{ "tags": ["service-categories"] }
```

## Connected sections

| Section (homepage)                 | Resource name        | Endpoint                                          | Files                                                                                                         |
| ---------------------------------- | -------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| What we build                      | `service-categories` | `GET /service-categories?featured=true`           | `serviceCategoryService.ts`, `serviceCategory.schema.ts`, `serviceCategoryCard.ts`                            |
| Services mega menu (header)        | `service-menu`       | `GET /service-categories/menu`                    | `serviceCategoryService.ts` (`withServiceMenu`), `serviceCategory.schema.ts`, `serviceMenu.ts`                |
| Service pages (`/services/{slug}`) | `service-pages`      | `GET /service-pages`, `GET /service-pages/{slug}` | `contentService.ts` (`getServicePageIndex`, `getServiceDetail`, `getServiceCatalog`), `servicePage.schema.ts` |

### What we build: field mapping

| API field                                   | On the card                                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `name`                                      | Title                                                                                                   |
| `cardDescription`, `description`, `tagline` | Text: the first one that is set                                                                         |
| `tags`                                      | Tags: the first three                                                                                   |
| `color`                                     | Accent tone: `#5B3DF5` purple, `#E85F2A` orange, `#0B8F6E` teal. Other colours rotate through the three |
| `slug`                                      | Link to `/services#{slug}` when /services lists that category, otherwise `/services`                    |
| `slug`, then `icon`                         | Illustration: one is drawn for each built-in category; a new one gets the closest match to its icon     |
| `isFeatured`                                | Filtered by the API (`?featured=true`); the site shows what it returns, in order                        |
| `services`, `imageUrl`                      | Not used on this card yet                                                                               |

The section heading counts the cards: "Three ways we put AI to work…".

### Services mega menu: field mapping

| API field                    | In the menu                                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                       | Column title                                                                                                                                        |
| `slug`                       | Column link and "View all": `/services#{slug}` when /services lists that category, otherwise `/services`. Known categories keep their icon and tone |
| `services[].name`            | Link text                                                                                                                                           |
| `services[].slug`, `hasPage` | Opens `/services/{slug}` only when `hasPage` is true **and** the site has that page; otherwise the category section                                 |

The Solutions menu, the feature card ("AI Discovery Sprint") and the line
under the menu still come from the bootstrap mock. If the API fails, the
Services menu is hidden and the error is logged.

The end-to-end tests in `tests/home.spec.ts` and `tests/services.spec.ts`
click mock menu items such as "AI Chatbots". Run them against a mock build:
`LIVE_CONTENT= npm run build`, then `npx playwright test`.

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
   the live API.
6. Add the name to `LIVE_CONTENT` and add a row to the table above.
