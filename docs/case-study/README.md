# Case study content API

The site draws the case study listing at `/case-studies` and every detail page
at `/case-studies/{slug}` from the case-study API. The listing uses the
published index; opening a card loads the full record for that slug. This guide
covers what the backend sends and what each field does.

| File                                                                                             | What it is                                                                                                         |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| [`case-study.schema.json`](case-study.schema.json)                                               | JSON Schema (draft 2020-12) with a description on every field. Use it to validate records before you publish them. |
| [`../../tests/fixtures/case-studies.velora.json`](../../tests/fixtures/case-studies.velora.json) | A saved `GET /case-studies/velora` response: the live Velora page.                                                 |
| [`minimal.example.json`](minimal.example.json)                                                   | The smallest useful record.                                                                                        |
| [`../../src/schemas/caseStudyPage.schema.ts`](../../src/schemas/caseStudyPage.schema.ts)         | The source of truth. The site validates every response against it.                                                 |

## Endpoints

| Request                    | Response                                                                                                                                                                                                                                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /case-studies`        | Array of published studies with the listing fields only: `slug`, `client`, `headline`, `summary`, `demo`, `cover`, `metrics`, `industry`, `duration`, `services`. Paged with `limit` and `cursor` (`meta.nextCursor`): /case-studies shows nine and "Load more" brings the next nine; the sitemap and static params follow every page. |
| `GET /case-studies/{slug}` | One full record. Return `404` when the study does not exist or is unpublished.                                                                                                                                                                                                                                                         |

Requests carry the same `x-site-key` header as the other content endpoints.
Pages refresh every hour. To publish a change sooner, revalidate the cache tag
`case-studies` (all studies) or `case-study:{slug}` (one study).

A study that is published after a deploy renders on its first request, so you
do not need to redeploy. If a record fails validation, the page shows an error
instead of half-rendering, and the server log names the field.

## Rules

- `null`, `""` and a missing key all mean "not provided".
- Lists such as `metrics`, `hero.facts`, `aliases` and `blocks` may be left
  out. They default to an empty list.
- Section `id` values and `aliases` must be unique on the page. They become URL
  anchors, such as `/case-studies/velora#risks`.
- Slugs and ids use lowercase letters, digits and hyphens, starting with a letter.
- Images and videos are site paths (`/images/...`) or HTTPS URLs.
- Set `"demo": true` for illustrative work. Demo pages are labelled, marked
  `noindex` and left out of the sitemap.

## Page structure

```
record
├── listing fields   slug, client, headline, summary, demo, cover, metrics,
│                    industry, duration, services
├── hero             eyebrow, headline, coverCaption, facts[], demoSectionId
├── showcase         eyebrow, title, intro, slides[]   (optional)
└── phases[]         title, summary, image
    └── sections[]   id, navLabel, title, intro, aliases[]
        └── blocks[] { "type": "...", ... }
```

### Listing fields

| Field      | Required | Meaning                                                                                                                                                                           |
| ---------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slug`     | yes      | URL segment: `/case-studies/{slug}`.                                                                                                                                              |
| `client`   | yes      | Client or product name. Appears in the breadcrumb, the page title and listing cards.                                                                                              |
| `headline` | yes      | Title on listing cards, such as the Work page. The page's H1 is `hero.headline`.                                                                                                  |
| `summary`  | yes      | One or two sentences. Appears under the H1 and as the meta description.                                                                                                           |
| `demo`     | no       | `true` for illustrative studies. Defaults to `false`.                                                                                                                             |
| `cover`    | yes      | `{ src, alt }`. The hero image. Also used on listing cards and for social sharing. Use a 4:3 image, such as 1600×1200: the hero frame is 4:3 on every screen, so all of it shows. |
| `metrics`  | no       | `[{ value, label, detail? }]`. The at-a-glance section under the hero shows them all, and so does a `metrics` block. Listing cards show the first two.                            |
| `industry` | no       | Client industry, such as "Healthcare". The first tag on listing cards.                                                                                                            |
| `duration` | no       | Delivery time, such as "8 weeks". Shown next to the client on listing cards.                                                                                                      |
| `services` | no       | What was built, such as `["AI agent", "WhatsApp"]`. Listing cards show the first two as tags.                                                                                     |

### `hero`

| Field           | Required | Meaning                                                                                              |
| --------------- | -------- | ---------------------------------------------------------------------------------------------------- |
| `headline`      | yes      | The page's H1.                                                                                       |
| `eyebrow`       | no       | Small label above the client name. Defaults to "Software engineering case study".                    |
| `coverCaption`  | no       | Caption on the hero image.                                                                           |
| `facts`         | no       | `[{ label, value }]`. The project facts grid in the at-a-glance section under the hero.              |
| `demoSectionId` | no       | Section `id` that the "Try the Interactive Demo" button scrolls to. Leave it out to hide the button. |

### `showcase`

An optional band between the hero and the roadmap. The heading sits in the
middle on top, and the open screen under it, with the screens before and after
it at its sides on wide screens. Under the frame are the open screen's number,
title and caption, and a mark for each screen that fills while it plays. It
advances on its own, but only while on screen, and it holds the first screen
for visitors who prefer reduced motion. Choosing a screen (its mark, or a
screen at the side) shows it and pauses the slideshow for 12 seconds. The frame is 16:10 on every screen, so a 16:10 image
shows whole. Leave `showcase` out to hide the band.

| Field     | Required | Meaning                                                                                                                                                                                              |
| --------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`   | yes      | Band heading.                                                                                                                                                                                        |
| `eyebrow` | no       | Small label above the heading. Defaults to "Product screens".                                                                                                                                        |
| `intro`   | no       | A sentence or two under the heading.                                                                                                                                                                 |
| `slides`  | yes      | `[{ src, alt, title, caption? }]`, at least one. Use 16:10 images about 2400×1500, cropped to the screen with no outer margin. `title` names the screen under the frame, and `caption` describes it. |

### `phases[]` and `sections[]`

A phase is a numbered group, such as "Phase 01 · Discovery". Its sections are
numbered 1.1, 1.2 and so on, and they appear in the sticky roadmap navigation.

| Field              | Required | Meaning                                                                                                      |
| ------------------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `phase.title`      | yes      | Phase heading.                                                                                               |
| `phase.summary`    | no       | One line under the phase heading.                                                                            |
| `phase.image`      | no       | `{ src, alt }` or `null`. A picture above the phase heading, shown whole. `null` or left out shows no frame. |
| `section.id`       | yes      | Anchor id.                                                                                                   |
| `section.navLabel` | yes      | Short label in the roadmap navigation.                                                                       |
| `section.title`    | yes      | Section heading.                                                                                             |
| `section.intro`    | no       | Lead paragraph under the heading.                                                                            |
| `section.aliases`  | no       | Extra anchor ids that lead to this section, for old links.                                                   |
| `section.blocks`   | no       | Content blocks, drawn in order.                                                                              |

## Blocks

Every block has a `type`. The other fields depend on the type.

| `type`          | Fields                                                                                                                   | Draws                                                                                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `facts`         | `items: [{ label, detail }]`, `layout?: "list" \| "cards"`                                                               | Label and detail rows, or a numbered card grid.                                                                                                                                                                  |
| `table`         | `caption`, `columns: [..]`, `rows: [[..]]`, `badgeColumns?: [..]`                                                        | A table that stacks into cards on phones. Every row needs one cell per column. The first column labels each row. Cells in `badgeColumns` become coloured badges.                                                 |
| `workflow`      | `label`, `steps: [..]`                                                                                                   | Numbered steps.                                                                                                                                                                                                  |
| `comparison`    | `before: { label, steps }`, `after: { label, steps }`                                                                    | Two workflows side by side, tagged "Today" and "Pilot".                                                                                                                                                          |
| `timeline`      | `items: [{ when?, title, detail }]`                                                                                      | A vertical timeline. `when` is a badge, such as "Weeks 1–2".                                                                                                                                                     |
| `paragraph`     | `text`                                                                                                                   | A paragraph of body text.                                                                                                                                                                                        |
| `riskMatrix`    | `risks: [{ name, likelihood, impact, severity, mitigation, recovery }]`, `matrixCaption?`, `registerCaption?`            | A likelihood by impact heat map and a register table. `likelihood` is Low, Medium or High. `impact` and `severity` are Low, Medium, High or Critical.                                                            |
| `decisions`     | `items: [{ title, problem, options, approach, rationale, tradeoffs }]`                                                   | Expandable decision records. The first one starts open.                                                                                                                                                          |
| `architecture`  | `caption?`, `flow: [node \| branches]`                                                                                   | A layered diagram joined by connectors. A node is `{ kind: "node", title, detail?, tags?: [..] }`. Branches are `{ kind: "branches", items: [{ title, detail?, steps?: [..] }] }`, with 1 to 4 parallel columns. |
| `disclosure`    | `summary`, `workflows?: [{ label, steps }]`, `text?`                                                                     | Collapsed supporting detail.                                                                                                                                                                                     |
| `chatWireframe` | `assistantName`, `greeting`, `assistantStatus?`, `shortcuts?`, `placeholder?`, `notes?: [{ title, detail }]`, `caption?` | A static chat widget mockup with design notes beside it.                                                                                                                                                         |
| `chatDemo`      | `title`, `assistantName`, `scenarios: [{ name, title, question, answer, source, steps }]`, `badge?`                      | An interactive demo with one button per scenario.                                                                                                                                                                |
| `adminPreview`  | `caption`, `panels: [{ title, items: [{ label, status }] }]`                                                             | Panels from an admin screen.                                                                                                                                                                                     |
| `video`         | `src`, `poster`, `label`, `caption?`, `description?`                                                                     | A silent MP4 that loops while on screen, with no controls. `label` is read by screen readers. `description` appears in a disclosure.                                                                             |
| `metrics`       | none                                                                                                                     | The record's top-level `metrics` as large figures.                                                                                                                                                               |
| `distribution`  | `caption`, `segments: [{ value, label }]`                                                                                | A proportional bar with 1 to 4 segments. `value` is a number.                                                                                                                                                    |
| `cta`           | none                                                                                                                     | The contact buttons. The section that holds it gets the dark call-to-action style and no number. Put it in the last section.                                                                                     |

Badge colours: `P0`, `High` and `Critical` are warm. `P1` and `Medium` are
purple, and `Low` is muted. "Demonstrated with sample data" is green. Any other
value gets a neutral badge.

## Changing the contract

1. Edit `src/schemas/caseStudyPage.schema.ts`.
2. Update the renderer in `src/components/sections/case-study/` if you added a
   block type.
3. Run `npm run schema:case-study`. It regenerates `case-study.schema.json` and
   fails if either example no longer matches.
