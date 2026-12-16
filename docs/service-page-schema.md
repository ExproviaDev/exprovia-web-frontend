# Service page content schema

Every page under `/services/[category]/[slug]` is rendered by one component
(`ServiceDetailPage`) from one JSON document. The backend stores and serves
that document; the site validates it with
[`src/schemas/servicePage.schema.ts`](../src/schemas/servicePage.schema.ts),
which is the source of truth. If this document and the schema disagree, the
schema wins.

## API endpoints

All requests send `x-site-key: <SITE_API_KEY>` and accept JSON. The base URL is
`BACKEND_API_URL`.

| Endpoint | Returns |
| --- | --- |
| `GET /service-pages` | Array of **published** pages: `[{ "slug", "name", "updatedAt" }]` |
| `GET /service-pages/{slug}` | One published page document (below), or **HTTP 404** if missing or unpublished |

- Pages listed by `/service-pages` are prerendered at build time. Pages
  published later render on first visit and are then cached.
- Responses are cached for one hour. After saving or publishing, call the
  revalidation webhook so the change shows immediately:

```http
POST /api/revalidate
Authorization: Bearer <REVALIDATION_SECRET>
Content-Type: application/json

{ "tags": ["service-pages", "service-page:ai-chatbots"] }
```

Use `service-page:<slug>` for a single page, and `service-pages` when a page
is published, unpublished or renamed (the index and sitemap change).

## How missing data is handled

The page only shows what the data contains. You never need to send empty
placeholders.

| You send | Result |
| --- | --- |
| Field missing, `null` or `""` | Treated as not provided |
| Optional section missing or `null` | Section is hidden and removed from the sticky "On this page" nav |
| Section with an empty main list (`items`, `stages`, `groups`, `steps`, `plans`) | Section is hidden |
| Empty sub-list (`examples`, `deliverables`, `highlights`, …) | That sub-block is hidden; the card still shows |
| Unknown `icon` name | Falls back to the default icon (`LuSparkles`); an optional icon is left out |
| Unknown `extraSections[].type`, or an invalid block | That block is skipped (warning in server logs); the page still renders |
| Missing required field (see below) or a malformed link | The page fails validation. A previously cached version stays live; a new page shows an error. Fix the data. |

Grids adapt to the number of items (for example, 3 facts give 3 columns, 6
features give 3 × 2), so any count looks intentional.

## Page document

Field names are camelCase. ✱ marks required fields.

### Identity and SEO

| Field | Type | Notes |
| --- | --- | --- |
| `slug` ✱ | string | URL segment, lowercase letters, digits and hyphens: `ai-chatbots` |
| `name` ✱ | string | Short name for breadcrumb, FAQ heading, structured data: `AI Chatbots` |
| `title` ✱ | string | `<title>` and social title: `AI Chatbot Development` |
| `description` ✱ | string | Meta description (120–160 characters) |
| `cta` ✱ | Link | Main consultation link: sticky nav button, and default for any CTA left empty |

**Link** = `{ "label": string, "href": string }`. `href` must be a same-page
anchor (`#features`), a site path (`/#contact`, `/case-studies/velora`) or an
`https://` URL. Link only to pages that exist.

**Heading block** – every section below starts with these fields:

| Field | Type | Notes |
| --- | --- | --- |
| `eyebrow` | string | Small label above the heading |
| `heading` ✱ | string | Section `<h2>` |
| `intro` | string | Paragraph beside the heading |
| `navLabel` | string | Overrides the label in the "On this page" nav |

### Sections, in page order

| Field | Shape | Shown when |
| --- | --- | --- |
| `hero` ✱ | `{ eyebrow?, heading ✱, intro ✱, primary?: Link, secondary?: Link, highlights?: string[], imageUrl?, imageAlt?, videoUrl?, videoAlt?, videoPoster?, image?: { src ✱, alt } }` | Always. `primary` defaults to `cta`. Beside the copy, in a 4:3 frame: `videoUrl` (a muted, looping inline video with `videoPoster` and `videoAlt` as its label; with reduced motion it waits, with controls), else `imageUrl` with `imageAlt`, else the older `image` (`src` a site path or an HTTPS URL), else the chat demo, else the picture of the service's category from the dashboard. `imageUrl`, `videoUrl` and `videoPoster` must be `https://` links; a malformed value is dropped |
| `facts` | `{ value, label }[]` (1–4 recommended) | Non-empty. Bar under the hero |
| `problems` | Heading block + `labels?: { before, after }`, `items: { before, after }[]` | `items` non-empty. Labels default to "Today" / "With Exprovia" |
| `useCases` | Heading block + `items: { icon, title, description, examples?: string[] }[]` | `items` non-empty |
| `features` | Heading block + `items: { icon, title, description }[]` | `items` non-empty |
| `architecture` | Heading block + `stages: { label, title, items?: string[] }[]`, `note?` | `stages` non-empty (dark "How it works" band) |
| `integrations` | Heading block + `groups: { title, icon, description?, items?: Integration[] }[]`, `note?`, `custom?: { heading, description?, link }` | `groups` non-empty |
| `process` | Heading block + `steps: { title, icon, timing, weeks?: [start, end], description, deliverables?: string[] }[]` | `steps` non-empty. The week chart appears when at least one step has `weeks`; steps without `weeks` are shown as "after launch" |
| `engagements` | Heading block + `plans: { name, badge?, price, timing?, description?, includes?: string[], cta?: Link, featured?: boolean }[]`, `note?` | `plans` non-empty. Set `featured` on one plan at most |
| `trust` | Heading block + `items: { icon, title, description }[]` | `items` non-empty |
| `proof` | `{ eyebrow?, heading, description, points?: string[], link }` | Present. Case-study panel |
| `faq` | `{ eyebrow?, heading?, intro?, navLabel?, items: { question, answer }[] }` | `items` non-empty. Heading defaults to "Questions about <name>". Also emitted as FAQPage structured data |
| `extraSections` | Block[] (see below) | Per block |
| `chatScenarios` | `{ id, label, messages: { from: "user" \| "bot", text, chips?, card? }[], outcome }[]` | Non-empty. Interactive chat demo beside the hero (chatbot-type services only). Until the API sends it, a page with a mock keeps the mock's demo |

**Integration** = `{ "name": string, "logo"?: string, "icon"?: Icon }`.
`logo` is a file name in `public/icons` without `.svg` (for example
`hubspot`); with neither `logo` nor `icon`, a lettered badge is shown.

**Icon** – the export name of a Lucide icon in react-icons 5.7.0
(`react-icons/lu`), such as `LuShoppingCart` or `LuChartLine`. The backend
and the dashboard accept the same names. The 22 names used before Lucide
(`chat`, `cart` …) still draw their migrated icons; the map is in
`src/components/ui/iconNames.ts`.

## Page-specific extra content (`extraSections`)

When one page needs content the built-in sections don't cover (compliance
notes for a voice agent, supported platforms for Shopify, results for a
growth service), add blocks to `extraSections` instead of inventing new
fields. Each block type reuses a layout that already exists on the page, so
extra content always matches the design.

Every block has the heading block fields plus:

| Field | Type | Notes |
| --- | --- | --- |
| `type` ✱ | `cards` \| `checklist` \| `stats` \| `comparison` \| `text` \| `cta` | Layout |
| `id` ✱ | string | Anchor id, lowercase-hyphenated, unique on the page. Cannot be a built-in id: `overview`, `use-cases`, `features`, `how-it-works`, `integrations`, `process`, `pricing`, `security`, `faq`, `main` |
| `after` | Section key | Where the block appears: after `hero`, `problems`, `useCases`, `features`, `architecture`, `integrations`, `process`, `engagements`, `trust` or `faq`. Default `trust` (just before the FAQ). Works even if that section is hidden |
| `background` | `plain` \| `dotted` \| `lavender` \| `peach` | Default `plain`. Alternate with neighbouring sections |
| `navLabel` | string | Set it to list the block in the "On this page" nav |

| `type` | `items` | Looks like |
| --- | --- | --- |
| `cards` | `{ icon?, title, description, tags?: string[] }[]` | Use-case cards, 3 per row |
| `checklist` | `string[]` | Ticked list in two columns |
| `stats` | `{ value, label }[]` | Hero facts bar |
| `comparison` | `{ before, after }[]` plus `labels?: { before, after }` | Problems before/after table |
| `text` | `string[]` (one per paragraph; HTML is not rendered) | Plain paragraphs |
| `cta` | `string[]` (optional chips) plus `link` ✱ | Proof call-to-action panel |

A block with an empty `items` list is hidden (except `cta`).

To add a new block type, add it to `extraSectionSchema` and `ExtraBody` in
`src/components/sections/ServiceExtraSection.tsx`. Until the site supports
it, the backend can already send it; the block is simply skipped.

## Example

A minimal valid page:

```json
{
  "slug": "ai-voice-agents",
  "name": "AI Voice Agents",
  "title": "AI Voice Agent Development",
  "description": "Voice agents that answer calls, book appointments and hand off to your team.",
  "cta": { "label": "Book a free consultation", "href": "/#contact" },
  "hero": {
    "heading": "Voice agents that pick up every call.",
    "intro": "We build voice agents for inbound and outbound calls."
  }
}
```

The same page with some sections and an extra block:

```json
{
  "slug": "ai-voice-agents",
  "name": "AI Voice Agents",
  "title": "AI Voice Agent Development",
  "description": "Voice agents that answer calls, book appointments and hand off to your team.",
  "cta": { "label": "Book a free consultation", "href": "/#contact" },
  "hero": {
    "eyebrow": "AI Voice Agents",
    "heading": "Voice agents that pick up every call.",
    "intro": "We build voice agents for inbound and outbound calls.",
    "secondary": { "label": "See features", "href": "#features" },
    "highlights": ["Answers 24/7", "Books into your calendar"]
  },
  "facts": [
    { "value": "24/7", "label": "Every call answered" },
    { "value": "30+", "label": "Languages" },
    { "value": "2 weeks", "label": "To a pilot" }
  ],
  "features": {
    "eyebrow": "What's included",
    "heading": "Everything a production voice agent needs",
    "items": [
      { "icon": "LuCalendar", "title": "Bookings", "description": "Books, moves and cancels appointments." },
      { "icon": "LuHandshake", "title": "Warm transfer", "description": "Transfers to a person with a summary." },
      { "icon": "LuShield", "title": "Guardrails", "description": "Stays on topic and on script." }
    ]
  },
  "faq": {
    "items": [
      { "question": "Can callers reach a person?", "answer": "Yes, at any point in the call." }
    ]
  },
  "extraSections": [
    {
      "type": "checklist",
      "id": "compliance",
      "eyebrow": "Compliance",
      "heading": "Built for regulated calls",
      "navLabel": "Compliance",
      "after": "features",
      "background": "lavender",
      "items": ["Call recording consent", "PCI-safe card payments", "GDPR data handling"]
    }
  ]
}
```

All other sections are omitted, so they are hidden. The full AI Chatbots page
in [`tests/fixtures/service-pages.ai-chatbots.json`](../tests/fixtures/service-pages.ai-chatbots.json)
uses every section.

## Suggested storage

The page is read as a whole, so store it as one JSON document per page with a
few columns for listing and publishing:

```sql
create table service_pages (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z][a-z0-9-]*$'),
  name        text not null,
  status      text not null default 'draft'
              check (status in ('draft', 'published', 'archived')),
  content     jsonb not null,          -- the page document above
  sort_order  int  not null default 0,
  published_at timestamptz,
  updated_at  timestamptz not null default now()
);
create index on service_pages (status);
```

- `GET /service-pages` → `select slug, name, updated_at as "updatedAt" from
  service_pages where status = 'published' order by sort_order`.
- `GET /service-pages/{slug}` → `content` of the published row, with `slug`
  and `name` taken from the columns so they always match.
- Validate `content` on save in the admin (the field tables above, or the
  Zod schema if the backend runs Node). The site validates again on read.
- After save or publish, call the revalidation webhook.

A relational layout (one table per section and item) also works, as long as
the API assembles the same JSON document. Keep the document shape and field
names unchanged so every page renders the same way.
