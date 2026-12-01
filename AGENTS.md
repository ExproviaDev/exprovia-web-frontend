# Project instructions

- Preserve the homepage design, content, and responsive behavior when working on adjacent features. The live components and `src/app/site.css` define the design.
- Add marketing pages under `src/app/(marketing)` and API route handlers under `src/app/api`. The root layout supplies the shared header and footer. Reuse existing layout components, CSS tokens, and media components.
- Keep route components as Server Components by default. Use Client Components for React state, event handling, or browser APIs.
- Keep content and destinations typed and centralized as they become shared. Link only to implemented routes and use homepage anchors for destinations that are currently sections.
- Provide page-specific metadata and include only published indexable routes in the sitemap. Preserve the production indexing gate.
- Test the affected desktop and mobile layouts. Run lint, strict type checking, the production build, and the affected Playwright coverage before handoff.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
