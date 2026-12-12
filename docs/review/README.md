# Client reviews

Reviews fill the homepage "What clients say" carousel and `/reviews`. They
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

## Endpoint

| Request        | Response                                                                 |
| -------------- | ------------------------------------------------------------------------ |
| `GET /reviews` | `{ success: true, data: Review[] }`: published reviews, in display order |

- Send only published reviews, in the order to show them.
- The site caches the answer for an hour. To show an edit at once, POST
  `{ "tags": ["reviews"] }` to `/api/revalidate`.
- If the request fails, the homepage section and the review wall are
  hidden and the error is logged.

## Fields

| Field       | Required | Meaning                                                                                                                                   |
| ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `id`        | yes      | Stable id, unique among reviews, such as `sarah-lee`.                                                                                     |
| `name`      | yes      | Reviewer name or marketplace username, as published with permission.                                                                      |
| `quote`     | yes      | The review text, without quotation marks.                                                                                                 |
| `rating`    | yes      | Whole number from 1 to 5.                                                                                                                 |
| `project`   | no       | Project type under the name, such as "AI support chatbot".                                                                                |
| `avatarUrl` | no       | The client's photo or logo: an HTTPS URL (Cloudinary) or a site path. Shown in a circle, so upload a square image of at least 96 × 96 px. |
| `tone`      | no       | `p`, `s` or `t`: the colour behind the initial when there is no photo. Defaults to rotating by position.                                  |
| `featured`  | no       | `true` quotes it at the top of `/reviews`. The first featured review wins; without one, the first review is used.                         |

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
