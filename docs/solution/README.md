# Solutions content API

The Solutions mega menu, the `/solutions` overview and every
`/solutions/{slug}` page come from two kinds of record:

- **Solution groups** are the solution types, such as "By industry",
  "By business goal" and "Popular". Each group becomes one mega-menu column and
  one section on `/solutions`.
- **Solution pages** are the solutions themselves. Each page belongs to one
  group through its `group` field.

Adding a type needs content only, not code. Create a group and point pages
at it with `group: "{id}"`. The menu column, the "View all" link
(`/solutions#{anchor}`), the section on `/solutions` and the hero counter
appear on their own.

Every group is drawn the same way on `/solutions`: a heading, then one tile
per solution, four per row (two on tablets, one on phones). Each tile shows
the solution's icon, `name` and `summary` in its `tone`, and links to
`/solutions/{slug}`. The first group ends with a "Not listed?" contact tile.

| File                                                                                   | What it is                                                                    |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [`solution-group.schema.json`](solution-group.schema.json)                             | JSON Schema (draft 2020-12) for one group, with a description on every field. |
| [`solution-page.schema.json`](solution-page.schema.json)                               | JSON Schema (draft 2020-12) for one page, with a description on every field.  |
| [`new-group.example.json`](new-group.example.json)                                     | A new "By platform" group with one full page and one minimal page.            |
| [`../../tests/fixtures/`](../../tests/fixtures/)                                         | `solutions.all.json` and `solutions.{slug}.json`, as the fixture API serves them. |
| [`../../src/schemas/solutionPage.schema.ts`](../../src/schemas/solutionPage.schema.ts) | The source of truth. The site validates every response against it.            |

Run `npm run schema:solution` after changing the zod schema. It regenerates
both JSON Schema files and checks that the fixtures and the example still parse.

## Endpoints

| Request                      | Response                                                                                                                            |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `GET /solution-groups`       | Array of published groups. Sorted by `order` on the site.                                                                           |
| `GET /solution-pages`        | Array of published pages with the listing fields only: `slug`, `name`, `group`, `tone`, `icon`, `summary`, `featured`, `updatedAt`. |
| `GET /solution-pages/{slug}` | One full page. Return `404` when the page does not exist or is unpublished.                                                         |

Requests carry the same `x-site-key` header as the other content endpoints.
To publish a change before the hourly refresh, revalidate the cache tag
`solution-groups`, `solution-pages`, or `solution-page:{slug}` for one page.

### Mega menu

The header reads its menus from `GET /bootstrap`. Build the Solutions columns
from the same groups and pages, in group `order`:

```json
{
  "id": "solutions-4",
  "menu": "solutions",
  "category_title": "By platform",
  "icon": "LuBuilding2",
  "tone": "s",
  "href": "/solutions#platforms",
  "view_all": { "label": "View all", "href": "/solutions#platforms" },
  "items": [
    {
      "id": "solutions-4-1",
      "label": "AI for Shopify",
      "href": "/solutions/ai-for-shopify"
    }
  ]
}
```

Send at most seven `items` per column; "View all" leads to the full list. The
desktop menu shows three columns per row, so a fourth group starts a second
row.

## Rules

- `null`, `""` and a missing key all mean "not provided".
- Ids, anchors and slugs use lowercase letters, digits and hyphens, starting
  with a letter. Group `anchor` values must be unique.
- Icons are react-icons/lu export names (react-icons 5.7.0), such as
  `LuFactory`. A group, page or capability shows its `icon`; when that is
  `null` or unknown it shows the legacy `iconUrl` picture, and without either
  the default icon (`LuSparkles`).
- An unknown `tone` falls back to `p` instead of failing.
- A group without published pages is hidden. A page whose `group` is not
  published still has its own URL, but is left out of the menu and `/solutions`.
- A page section without items, such as `challenges`, is hidden together with
  its on-page navigation link. Demo scenarios without messages are dropped.

### Page order

hero → challenges → capabilities → demo → process → results → testimonial →
services → faqs → cta → related.
See `full-page.example.json` for a page that uses every section.

## Solution group

| Field       | Required | Meaning                                                                                                   |
| ----------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `id`        | yes      | Stable id that pages reference in `group`, such as `industry`.                                            |
| `label`     | yes      | Menu column title and section eyebrow, such as "By industry".                                             |
| `title`     | yes      | Section heading on `/solutions`.                                                                          |
| `intro`     | yes      | One or two sentences under the section heading.                                                           |
| `anchor`    | no       | Section anchor on `/solutions`, such as `industries`. Defaults to `id`.                                   |
| `icon`      | no       | react-icons/lu name, such as `LuFactory`. See the rules above.                                            |
| `iconUrl`   | no       | Legacy HTTPS URL of an SVG icon. Shown only when `icon` is `null` or unknown.                             |
| `tone`      | no       | Accent colour: `p`, `s` or `t`. Defaults to `p`.                                                          |
| `statLabel` | no       | Plural noun for the hero counter, such as "industries". The first two groups with a value get a counter.  |
| `badge`     | no       | Label on this group's pages and on their related cards, such as "Industry solution". Defaults to `label`. |
| `order`     | no       | Sort position, lowest first. Defaults to `0`.                                                             |

## Solution page

| Field          | Required | Meaning                                                                                                                                                            |
| -------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slug`         | yes      | URL segment: `/solutions/{slug}`.                                                                                                                                  |
| `name`         | yes      | Name in menus, cards and the breadcrumb.                                                                                                                           |
| `group`        | yes      | The `id` of its group.                                                                                                                                             |
| `summary`      | yes      | One or two sentences for cards, menus and the meta description.                                                                                                    |
| `hero`         | yes      | `{ heading, intro, eyebrow?, highlights[], stats[{ value, label }] }`.                                                                                             |
| `cta`          | yes      | `{ heading, text, primary?{ label, href }, highlights[] }`.                                                                                                        |
| `icon`, `tone` | no       | As for groups.                                                                                                                                                     |
| `iconUrl`      | no       | As for groups.                                                                                                                                                     |
| `featured`     | no       | `true` shows it as "Most requested" on `/solutions`. The first featured page wins.                                                                                 |
| `updatedAt`    | no       | ISO date of the last change, for the sitemap.                                                                                                                      |
| `seo`          | no       | `{ title?, description? }`. Default to the name and summary.                                                                                                       |
| `challenges`   | no       | `{ eyebrow?, heading?, intro?, items[{ title, description }] }`.                                                                                                   |
| `capabilities` | no       | `{ eyebrow?, heading?, intro?, items[{ icon, iconUrl?, title, description }] }`.                                                                                   |
| `process`      | no       | `{ eyebrow?, heading?, intro?, steps[{ title, description, duration? }] }`.                                                                                        |
| `results`      | no       | `{ eyebrow?, heading?, intro?, items[{ value, label }], note? }`.                                                                                                  |
| `demo`         | no       | Interactive demo: `{ eyebrow?, heading?, intro?, scenarios[{ label, channel?, messages[{ from, text }], outcome? }] }`. `from` is `customer`, `agent` or `system`. |
| `testimonial`  | no       | `{ quote, name, role, avatar?{ src, alt }, metric?{ value, label } }`.                                                                                             |
| `serviceIds`   | no       | Catalog service ids from `/services`, most relevant first. Unknown ids are skipped.                                                                                |
| `faqs`         | no       | `{ eyebrow?, heading?, intro?, items[{ question, answer }] }`.                                                                                                     |
| `related`      | no       | Related page slugs. Pages from the same group fill the remaining places, up to three.                                                                              |

## Suggested database tables

```
solution_groups
  id          text primary key      -- "industry"
  anchor      text unique null      -- "industries"
  label       text not null
  title       text not null
  intro       text not null
  icon        text null
  tone        text null             -- p | s | t
  stat_label  text null
  badge       text null
  sort_order  int  default 0
  published   bool default false

solution_pages
  slug        text primary key
  group_id    text references solution_groups(id)
  name, summary, icon, tone, featured, updated_at, published
  seo, hero, challenges, capabilities, demo, process, results,
  testimonial, faqs, cta                                           jsonb
  service_ids text[]
  related     text[]
```

Store the page sections as JSON columns that match the schema, and map
`stat_label` and `sort_order` to `statLabel` and `order` in the response.
