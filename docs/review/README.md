# Client reviews

Reviews fill the "What clients say" carousel (home, company and work pages)
and `/reviews`. They
come from `GET /reviews` once `reviews` is listed in `LIVE_CONTENT` (or
`NEXT_PUBLIC_USE_MOCK=false`); until then the site shows
`src/mocks/reviews.mock.ts`.

| File                 | What it is                                              |
| -------------------- | ------------------------------------------------------- |
| `review.schema.json` | JSON Schema of one review (generated, do not edit)      |
| `example.json`       | Two valid reviews: one with a photo, one without        |
| `README.md`          | This guide: the endpoint, the fields and a table to use |

The contract is `src/schemas/review.schema.ts`. After changing it, run
`npm run schema:review`: it rewrites the JSON Schema and checks that the
mock reviews and `example.json` still parse.

## Endpoints

Reviews are managed in the dashboard, and each site gets its own: the API
knows the site from the `x-site-key` header that `apiClient` sends.

| Request                 | Response                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `GET /reviews`          | `{ success: true, data: Review[] }`: the site's live reviews, in display order                |
| `GET /reviews/summary`  | `{ success: true, data: { average, count } }`: the average rating and number of those reviews |
| `GET /reviews/featured` | `{ success: true, data: Review[] }`: the site's featured live reviews, in order, at most six  |

- `GET /reviews` sends only the site's live reviews, in the order to show
  them (dashboard → Mappings → Reviews). The site keeps that order.
- `GET /reviews/featured` fills the "What clients say" section on the
  home, company and work pages: only the reviews picked in the dashboard
  (Mappings → Reviews → website → "On the home page"), at most six. Same
  shape as `GET /reviews`. With none, or if the request fails, the section
  is hidden. `/reviews` still shows every review from `GET /reviews`.
- `GET /reviews/summary`: `average` is rounded to one decimal and is `null`
  while there are no reviews; `count` is the number of live reviews. The
  homepage lede ("4.7 average across 12 reviews.") and the figures on
  `/reviews` (hero, score card, page description) come from it. They are
  hidden when `average` is `null`, `count` is `0` or the request fails.
  The client countries, the map and the review themes stay in
  `src/mocks/reviews.mock.ts` for now.
- Both answers use the `reviews` tag: the backend revalidates it when a
  review, its Work item or the Mappings change. To refresh by hand, POST
  `{ "tags": ["reviews"] }` to `/api/revalidate`.
- If `GET /reviews` fails, the homepage section and the review wall are
  hidden and the error is logged.
- In mock mode (`reviews` not in `LIVE_CONTENT`) all three come from
  `src/mocks/reviews.mock.ts`: the featured reviews are its first six, the
  summary 4.9 from 593+.

## Fields

| Field       | Required | Meaning                                                                                                                                                      |
| ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`        | yes      | Stable id, unique among reviews: the review's uuid in the dashboard. Used as the React key.                                                                  |
| `name`      | yes      | Reviewer name or marketplace username, as published with permission.                                                                                         |
| `quote`     | yes      | The review text, without quotation marks.                                                                                                                    |
| `rating`    | yes      | Whole number from 1 to 5.                                                                                                                                    |
| `project`   | no       | Under the name: the headline of the Work item picked in the dashboard, while that item is live.                                                              |
| `avatarUrl` | no       | The client's photo or logo: an HTTPS URL (Cloudinary) or a site path. Shown in a circle, so upload a square image of at least 96 × 96 px.                    |
| `tone`      | no       | `p`, `s` or `t`: the colour behind the initial when there is no photo, the closest to the colour the admin picked. Defaults to rotating by position.         |
| `color`     | no       | The admin's exact colour (`#RRGGBB`). Not used yet: the site shows `tone`.                                                                                   |
| `featured`  | no       | `true` ("Top of /reviews" in the site's Mappings) quotes it at the top of `/reviews`. The first featured review wins; without one, the first review is used. |

## Rules

- `null`, `""` and a missing key all mean "not provided".
- A review that breaks the contract (no `name`, a rating of 0 …) is skipped
  and logged; the others still show.
- An invalid `avatarUrl` (such as `http://…`) is ignored, and the initial is
  shown instead.

## Suggested database table

```
reviews
  id           text primary key      -- "sarah-lee"
  name         text not null
  project      text null
  quote        text not null
  rating       smallint not null     -- 1..5
  avatar_url   text null             -- Cloudinary URL of the photo or logo
  tone         text null             -- p | s | t
  featured     boolean not null default false
  sort_order   integer not null default 0
  published    boolean not null default false
  created_at   timestamptz not null default now()
  updated_at   timestamptz not null default now()
```

`GET /reviews` returns the published rows ordered by `sort_order`, with
`avatar_url` sent as `avatarUrl`.

## Dashboard form

- Name, project, quote: text inputs (quote as a text area).
- Rating: 1–5 stars.
- Photo: an image upload to Cloudinary that stores the URL in `avatar_url`,
  with a round preview.
- Featured and published: switches; order: drag to sort.
