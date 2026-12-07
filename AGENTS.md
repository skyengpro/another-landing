<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## This repository

- `npm run verify` is what CI runs: type check, tests, production build, then a scan of the built pages for upstream names, USD and `/providers` links (`npm run check:built`). Node 26 (`.node-version`).
- Docs: `README.md`, `docs/` (how each part works) and `docs/architecture/` (arc42). A Markdown page stays under 2,400 words, and this file under 400; `npm test` checks both.
- Pages, MDX content, the model list and prices, and the search metadata: `docs/content.md`.
