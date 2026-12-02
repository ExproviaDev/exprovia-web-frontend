# Adding pages and features

1. For a static page, add `src/app/(marketing)/<route>/page.tsx` with a default server component and a visible `main` with `id="main"` and `tabIndex={-1}`. The root layout supplies the global navigation and footer.
2. Service pages are data-driven: `src/app/(marketing)/services/[slug]/page.tsx` renders every published record with `ServiceDetailPage`, and unknown slugs return 404. The content contract is `servicePageSchema` in `src/schemas/servicePage.schema.ts`, documented for the backend in [service-page-schema.md](service-page-schema.md). Sections without data are hidden automatically; page-specific content goes in `extraSections`. In mock mode, add a record to `serviceDetails` in `src/mocks/serviceDetails.mock.ts`; in live mode, publish it in the backend (`GET /service-pages`). Add `chatScenarios` to show the interactive chat preview.
3. To publish a case study, add a `CaseStudy` record to `caseStudies` in `src/mocks/caseStudies.mock.ts`. `src/app/(marketing)/case-studies/[slug]/page.tsx` renders it with `CaseStudyPage`. Only link proof cards when the destination has been published. Location pages follow the same pattern with `LocationPageResponse` records in `src/mocks/locations.mock.ts`.
4. For articles, follow the same pattern under `insights/[slug]/page.tsx`. Keep the content and publication dates in a typed source and check that the article is public before serving or listing it.
5. Update destinations in `src/config/routes.ts` when replacing a homepage anchor with a route. Add new links with `next/link` in the shared header or footer where appropriate. Use `/#section-id` from routes outside the homepage.
6. Put reusable marketing sections under `src/components/sections` and interactive widgets under `src/components/widgets`. Keep content and page assembly on the server and add a client boundary only for the interactive portion.
7. Store images in `public/images/<feature>`, clips in `public/videos/<feature>`, and matching posters in `public/posters/<feature>`. Update `src/config/media.ts` for homepage clips. Give meaningful content descriptive alternative text and reserve its dimensions.
8. Export `metadata` from static route components, or derive it via `generateMetadata` for dynamic routes. Supply titles, descriptions, canonicals, and social fields. Render structured data with `JsonLd` from `src/components/ui` and the builders in `src/utils/jsonLd.ts`.
9. For nested pages, render a breadcrumb in a labeled navigation list, mark the current page with `aria-current="page"`, and derive any BreadcrumbList structured data from those same destinations.
10. `src/app/sitemap.ts` lists the homepage and every published service, location and non-demo case study from the content getters, behind the indexing gate. Add other published, indexable URLs there. Verify the new route, metadata, sitemap and missing-slug behavior after a build.

## Using the case study example

`/case-studies/velora` renders the Velora Commerce demonstration, and `/case-studies` redirects there. Keep the section copy, facts, metrics, cover, and optional video together in a typed `CaseStudy` record, using `velora` in `src/mocks/caseStudies.mock.ts` as the example. Set `demo: true` only for illustrative studies: it labels the page as a demonstration, shows the Velora support preview, and keeps the page out of search results and the sitemap. Verify outcomes and obtain approval for any client quotation before adding a real project to the sitemap.

## Consultation integration

Reuse `consultationSchema` from `src/utils/consultationSchema.ts` on the server when a delivery provider is selected. A route handler or Server Action can limit request size and rate, verify spam controls, forward validated fields using server-only credentials, and return explicit invalid, failed, or accepted outcomes. Update the form to show an in-flight state and confirm success only after the provider accepts the request. Keep the current local validation and email fallback until the integration is configured.

