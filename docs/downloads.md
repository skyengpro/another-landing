# How downloads work

The buttons sit on the `/download` page. Each download button takes its link from one of two places. Mobile buttons read a fixed list
in `app/downloads.ts`. Desktop buttons ask the `/api/releases` route, which asks the downloads service
(another-releases) what to show. Both are building blocks in the [building block view](architecture/05-building-block-view.md).

## Mobile

Mobile download buttons intentionally remain unavailable until their store URLs are published in `app/downloads.ts`.

## Desktop

Desktop downloads resolve through `/api/releases`, which asks the downloads service (another-releases, on `downloads.<domain>`) for its index: for each platform, whether an installer exists, the newest version and the five most recent. The service reads the release bucket, which is private. The landing never reads the bucket and holds no bucket address.

The route asks the service through a **generated TypeScript client**. The schema, `schema/public.cstack`, is a copy of the file
`crates/bin/another-releases/schema/public.cstack` of another-backend (the service is built from the original). `npm run generate`
runs `@cratestack/cli` (0.23.1) on it and writes `generated/downloads/`, which git ignores: no generated file is committed. The client
speaks CBOR with compact keys, with no JSON, and the index is anonymous, so it is not signed. When the schema changes in
another-backend, copy the file here by hand and run `npm run generate` again.

The generated client imports its own files as `./runtime.js`, which is TypeScript source. `next.config.ts` aliases `.js` to `.ts`
for webpack. The Docker image generates the client in a Debian stage, because the CLI's binary does not run on Alpine.

Each button links to the service's short link, `https://downloads.<domain>/download/<platform>` (`windows`, `mac` or `linux`). The service redirects it to a short-lived presigned URL of the installer, with a clean file name. The route returns a link only when it is exactly that short link, so the page cannot be made to link anywhere else. It caches the answer for five minutes. A failed or malformed answer leaves that platform visibly unavailable rather than linking visitors to an invalid download.

The origin comes from the environment variable `DOWNLOADS_ORIGIN` (`https://host`, read on each request); without it, or with a value that is not an `https` origin, it is `https://downloads.another.camer.digital`. The route keeps up to five
recent full versions, and the newest one labels the button
([route.ts](../app/api/releases/route.ts)).

## The shareable link

`/<locale>/download/<platform>` (`linux`, `mac` or `windows`) answers a 307 to the service's short link, `https://downloads.<domain>/download/<platform>`, built from the same `DOWNLOADS_ORIGIN` ([route.ts](../app/[locale]/download/[platform]/route.ts)). Any other platform is a 404. It is a 307 because the target changes with each release.

## The visitor's device

The browser component reads the user agent and marks the matching button "Your device"
([download-picker.tsx](../app/download-picker.tsx)).

## Screenshots

[docs/screenshots](screenshots) keeps one picture per state a visitor can see, in each language. They show the page as a visitor sees it
while the downloads service has no release yet: every desktop card says "Coming soon" ("Bientôt disponible" in French), with no link.

- [English](screenshots/downloads-coming-soon-en.png) and [French](screenshots/downloads-coming-soon-fr.png).

Take them again after a change to the picker. Build the site, serve it with `node .next/standalone/server.js`, then run headless Chrome
at 1280 by 2600 pixels: `chrome --headless=new --window-size=1280,2600 --virtual-time-budget=12000 --screenshot=FILE URL`.

## Limits and gotchas

- A button without a link says "Coming soon". That is a platform the downloads service answered for and has no release of yet. It is
  never a link, so a visitor never reaches a 404. The same goes when the call fails: the 2.0.x index is `POST /public/rpc/procedure.downloadIndex`,
  and an older service answers 404 there, so every platform says "Coming soon". The route never answers 500: the client loads inside the guarded call, and any failure is logged (`downloads index failed`) and shown as "Coming soon". Only the browser's own lookup of `/api/releases` can say "Temporarily unavailable".
- The hero no longer claims that a platform is available: the buttons say so, from the service's answer.
- The tests in [landing.test.mjs](../test/landing.test.mjs) check that the route reads the downloads
  service only, and that no file of the site names an object storage address.

## Related

- arc42: [context and scope](architecture/03-context-and-scope.md),
  [building block view](architecture/05-building-block-view.md).
- [How the landing page is deployed](deployment.md).
