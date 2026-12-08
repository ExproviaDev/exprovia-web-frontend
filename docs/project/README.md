# Projects content API

Project cards on `/work` and the homepage, and every project page at
`/work/{slug}`, come from one kind of record. A record holds the card fields,
which every list needs, and the page sections, which only the project page
needs.

| File                                                                                 | What it is                                                                                        |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| [`project.schema.json`](project.schema.json)                                         | JSON Schema (draft 2020-12) for a full record, with a description on every field.                 |
| [`project-card.schema.json`](project-card.schema.json)                               | JSON Schema for the card fields only, as `GET /projects` returns them.                            |
| [`example.json`](example.json)                                                       | A complete record that uses every field, including a screenshot cover, a live link and a gallery. |
| [`../../src/mocks/projects.mock.ts`](../../src/mocks/projects.mock.ts)               | The six live projects, as the site uses them in mock mode.                                        |
| [`../../src/schemas/projectPage.schema.ts`](../../src/schemas/projectPage.schema.ts) | The source of truth. The site validates every response against it.                                |

Run `npm run schema:project` after changing the zod schema. It regenerates
both JSON Schema files and checks that the mocks and the example still parse.

## Endpoints

| Request                | Response                                                                                              |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `GET /projects`        | Array of published projects with the card fields only, in display order.                              |
| `GET /projects/{slug}` | One full record. `{slug}` is the project `id`. Return `404` when it does not exist or is unpublished. |

Requests carry the same `x-site-key` header as the other content endpoints.
To publish a change before the hourly refresh, revalidate the cache tag
`projects`, or `project:{slug}` for one page. A project published after a
deploy renders on its first request, so you do not need to redeploy.

## Rules

- `null`, `""` and a missing key all mean "not provided".
- `id` uses lowercase letters, digits and hyphens, starting with a letter. It
  is the URL: `/work/{id}`.
- Images are site paths (`/images/...`) or HTTPS URLs. Screenshots read best at
  16:10, such as 2400×1500; frames keep the top of the page in view.
- A page section without items is hidden together with its link in the
  on-page navigation. Section headings have defaults.
- Set `"hasPage": false` for a project that has a card but no page yet. Its
  card then links to `story`, or to the contact form.

## Page structure

```
record
├── card fields     id, client, sector, tone, capabilities, headline, summary,
│                   visual, overlay, results[], stack[], featured, hasPage,
│                   story, updatedAt
├── seo             title, description
├── hero            eyebrow, intro, cover{src, alt}, liveUrl
├── facts[]         { label, value }        bar under the hero
├── services[]      tags in the hero
├── overview        challenge, solution, outcome
├── results[]       (card field) + resultsNote   dark results band
├── highlights      items[{ icon, title, description }]   features
├── gallery         items[{ src, alt, caption }]          screens
├── process         steps[{ title, description, duration }]
├── techStack[]     { group, items[] }      falls back to `stack`
├── testimonial     quote, name, role, avatar{src, alt}
├── related[]       project ids for "More work"
└── cta             { label, href }         main button
```

`overview`, `highlights`, `gallery` and `process` also accept `eyebrow`,
`heading` and `intro` to override the section heading.

## Card fields

| Field          | Required | Meaning                                                                                                 |
| -------------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `id`           | yes      | Stable id and URL slug.                                                                                 |
| `client`       | yes      | Client or product name.                                                                                 |
| `sector`       | yes      | Industry and product type, such as "HR platform · SaaS".                                                |
| `capabilities` | yes      | One or more of `ai`, `web`, `mobile`, `automation`, `commerce`. These are the filters on `/work`.       |
| `headline`     | yes      | Result-led title. Also the page's h1.                                                                   |
| `summary`      | yes      | One or two sentences for cards and the meta description.                                                |
| `visual`       | yes      | `{ "kind": "image", src, alt }`, `{ "kind": "mockup", "mockup": "workwise" }` or `{ "kind": "video" }`. |
| `overlay`      | yes      | `{ title, text }`. The glass caption over the visual.                                                   |
| `tone`         | no       | Accent colour: `p`, `s` or `t`. Defaults to `p`.                                                        |
| `results`      | no       | `[{ value, label, detail? }]`. Cards show `value` and `label`; the page also shows `detail`.            |
| `stack`        | no       | Main technologies, shown as card tags.                                                                  |
| `featured`     | no       | `true` shows the card on the homepage. Defaults to `false`.                                             |
| `hasPage`      | no       | Whether the project has a page. Defaults to `true`.                                                     |
| `story`        | no       | `{ label, href }`. A longer story elsewhere, such as a case study.                                      |
| `updatedAt`    | no       | ISO date of the last change, for the sitemap.                                                           |

## Page fields

| Field         | Meaning                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------ |
| `seo`         | `{ title?, description? }`. Defaults to "{client} Project" and the summary.                                  |
| `hero`        | `{ eyebrow?, intro?, cover?, liveUrl? }`. Without `cover` the card visual is shown. `liveUrl` must be HTTPS. |
| `facts`       | `[{ label, value }]`, such as Client, Industry, Timeline, Team and Platform. Four to six read best.          |
| `services`    | What we did, as tags under the intro.                                                                        |
| `overview`    | `{ challenge?, solution?, outcome? }`. Hidden when all three are empty.                                      |
| `resultsNote` | Basis for the results, under the results band.                                                               |
| `highlights`  | `{ items[{ icon, title, description }] }`. Three or six items show in rows of three, others in rows of two.  |
| `gallery`     | `{ items[{ src, alt, caption? }] }`. The first screen is shown full width.                                   |
| `process`     | `{ steps[{ title, description, duration? }] }`.                                                              |
| `techStack`   | `[{ group, items[] }]`, such as Frontend, Backend, AI and Infrastructure.                                    |
| `testimonial` | `{ quote, name, role, avatar? }`. Without `avatar` the person's initials are shown.                          |
| `related`     | Project ids, most relevant first. The next projects in display order fill the remaining places, up to three. |
| `cta`         | `{ label, href }`. The main button in the hero and the on-page navigation.                                   |

Icon names are listed in the `icon` field of the schema. Unknown names fall
back to `spark`.

## Suggested database tables

```
projects
  id            text primary key
  client, sector, headline, summary   text not null
  tone          text null              -- p | s | t
  capabilities  text[] not null
  visual, overlay                      jsonb not null
  results       jsonb default '[]'
  stack         text[] default '{}'
  featured      bool default false
  has_page      bool default true
  sort_order    int  default 0
  published     bool default false
  updated_at    date
  -- page
  seo, hero, overview, highlights, gallery, process, testimonial, cta   jsonb null
  facts, tech_stack                    jsonb default '[]'
  services, related                    text[] default '{}'
  results_note  text null
```

`GET /projects` selects the card columns of published rows by `sort_order`;
`GET /projects/{slug}` returns the whole row. Map `has_page`, `results_note`
and `tech_stack` to `hasPage`, `resultsNote` and `techStack` in the response.
