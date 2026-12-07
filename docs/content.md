# How the content works

The site has several pages: the download page, the LLM gateway, the model list and prices, and the integration guides. Each page is in English and French. This page explains how the pages are built, where the text lives, how the model list gets its data, and how to change each part.

For the download links, see [downloads](downloads.md).

## The pages

| Address | Page file | What it shows |
|---|---|---|
| `/en`, `/fr` | [app/[locale]/page.tsx](../app/%5Blocale%5D/page.tsx) | The home page: the hero, the "For builders" section and the downloads |
| `/en/gateway`, `/fr/gateway` | `app/[locale]/gateway/page.tsx` | The LLM gateway: the API surfaces, sign-in, limits and billing |
| `/en/models`, `/fr/models` | `app/[locale]/models/page.tsx` | The price tables for all models |
| `/en/models/<id>`, `/fr/models/<id>` | `app/[locale]/models/[model]/page.tsx` | One page per model |
| `/en/integrations`, `/fr/integrations` | `app/[locale]/integrations/page.tsx` | The list of integrations |
| `/en/integrations/opencode`, `/en/integrations/mcp` | `app/[locale]/integrations/[slug]/page.tsx` | One guide per integration |

Any other locale is a 404. The root path `/` redirects to `/en` or `/fr` ([proxy.ts](../proxy.ts)).

## The MDX content

Long prose lives in `content/`, as MDX files. A page file imports the MDX file and shows it. A page file keeps its live parts, such as the price table, as components.

| Folder | Files | Used by |
|---|---|---|
| `content/gateway/` | `gateway.en.mdx`, `gateway.fr.mdx` | The gateway page |
| `content/integrations/` | `opencode.{en,fr}.mdx`, `mcp.{en,fr}.mdx` | The integration pages |
| `content/shared/` | `sign-in.{en,fr}.mdx` | Shared sign-in text, used by more than one page |

Each MDX file exports one object, `meta`, with four fields: `title`, `description`, `eyebrow` and `lead`. The page reads them for its heading and its search text.

The look of the prose comes from [mdx-components.tsx](../mdx-components.tsx). [next.config.ts](../next.config.ts) wraps the Next.js config with `@next/mdx`. It turns on GitHub-flavoured Markdown (tables, task lists) through `remark-gfm`.

## The model catalogue

The model pages, the model list and the price tables use four sources:

| Source | File | What it gives |
|---|---|---|
| The live list | `GET /openai/v1/models` on the gateway | The models the gateway serves now, with their limits and prices |
| The snapshot | [content/models.snapshot.json](../content/models.snapshot.json) | A copy of the list, committed to the repository. It is the fallback |
| Speech prices | `audioPrices` in [app/models.ts](../app/models.ts) | The price per million seconds of audio. The gateway lists speech-to-text models at zero, so this table gives their real price |
| Our notes | [app/model-notes.ts](../app/model-notes.ts) | Our own words for each model, in both languages |

The site shows prices in US dollars only.

Each model has a kind, set in `normalise` in [app/models.ts](../app/models.ts):

| Kind | Found by | Table | Price |
|---|---|---|---|
| `text` | the default | Language models | USD per million tokens, from the live list |
| `speech` | the modality starts with `audio` (audio in, text out) | Speech to text | USD per hour, from `audioPrices` |
| `voice` | `output_modalities` holds `audio` (text in, audio out) | Text to speech | none yet: the page says "Not priced yet" |

The order is text, speech to text, then voice. The `voice` check comes first, because the modality `text->audio` also contains audio.

A zero price is never shown as free. The gateway lists a model that counts no tokens at zero. `normalise` treats an all-zero token price as "not priced" for every kind, and the page then says "Not priced yet".

The gateway's price book has no meter for text to speech yet, and the gateway has no audio-out route. So a voice page shows its facts and no request to copy, and says that the API for voices is coming. When both exist, add a table of voice prices beside `audioPrices`, with its unit and its read date, and show the example request.

The site asks the gateway for the list with no credential. It keeps the answer for one hour. When the gateway does not answer in time, or answers with an error, the site uses the snapshot instead. A build never fails for want of the network.

```mermaid
sequenceDiagram
  participant V as "Visitor"
  participant P as "Model page<br/>app/[locale]/models/[model]/page.tsx"
  participant M as "getModels<br/>app/models.ts"
  participant G as "Gateway<br/>GET /openai/v1/models"
  participant S as "Snapshot<br/>content/models.snapshot.json"
  V->>P: GET /en/models/ID
  P->>M: getModel(ID)
  alt the list is still cached (under 1 hour)
    M-->>P: list
  else cache expired or first render
    M->>G: GET, no credential, 5 s timeout
    alt 200 with a non-empty data list
      G-->>M: models
    else timeout or non-200
      G --x M: timeout or non-200
      M->>S: read the committed snapshot
      S-->>M: snapshot models
    end
  end
  M-->>P: model, with its price and our note
  P-->>V: HTML page
```

```mermaid
stateDiagram-v2
  [*] --> Listed: gateway lists the id
  [*] --> Snapshot: timeout or non-200 at first render
  [*] --> NotFound: id not in the list
  Listed --> Prerendered: first render
  Prerendered --> Cached: kept for 1 hour
  Cached --> Revalidating: hour passes, next request
  Revalidating --> Cached: gateway answers with a list
  Revalidating --> Snapshot: timeout or non-200
  Revalidating --> NotFound: id no longer listed
  Snapshot --> Cached: snapshot served for the hour
  Snapshot --> NotFound: id not in the snapshot
```

The state diagram follows one model page. The files behind each step:

| Step | File |
|---|---|
| Gateway list read, checked, sorted and cached for an hour | [app/models.ts](../app/models.ts) |
| Fallback to the committed list | [content/models.snapshot.json](../content/models.snapshot.json), read by [app/models.ts](../app/models.ts) |
| Model page rendered and cached | `app/[locale]/models/[model]/page.tsx` |
| Snapshot refreshed by hand | [scripts/sync-models.mjs](../scripts/sync-models.mjs) |

A model the gateway adds appears on the site after the next render. No deploy is needed. A speech-to-text model with no entry in `audioPrices` shows no price. The site shows no price rather than a wrong one.

## Settings from the environment

The site reads these variables. Each must be an `https` origin. Otherwise the default is used.

| Variable | Default | Used for |
|---|---|---|
| `SITE_ORIGIN` | `https://another.camer.digital` | Canonical links, the sitemap and social cards |
| `WEB_APP_ORIGIN` | `https://app.another.camer.digital` | The "Open the web app" links |
| `API_ORIGIN` | `https://api.another.camer.digital` | The gateway's model list, and the API addresses shown on the gateway page |
| `IDP_ORIGIN` | `https://idp.another.camer.digital` | The sign-in address shown on the gateway page |
| `DOWNLOADS_ORIGIN` | `https://downloads.another.camer.digital` | The downloads service ([downloads](downloads.md)) |

The first four are read when the site is built. `DOWNLOADS_ORIGIN` is read on each request. The definitions are in [app/site.ts](../app/site.ts).

## Layout of the shell and the metadata

[app/components/shell.tsx](../app/components/shell.tsx) frames every inner page: the header, one `main`, the footer. Its root clips sideways overflow, so a wide child needs `min-w-0` or its own scroll box. [app/mdx-meta.ts](../app/mdx-meta.ts) holds the `Meta` type, and `mdx-meta.d.ts` types the `meta` export of every `*.mdx` file. A price table hides its context and cached-input columns on a phone, so the prices stay in view.

## Screenshots

Taken from the production build at 1280 px and on an iPhone 13 profile, in `docs/screenshots/`:

| File | Page |
|---|---|
| `home-en-desktop-light.png`, `home-en-mobile.png` | Home |
| `gateway-en-desktop.png` | The top of the gateway page |
| `model-page-desktop.png` | A model page |
| `models-en-desktop-dark.png` | The price tables, dark |

![Home, desktop](screenshots/home-en-desktop-light.png)
![The gateway page](screenshots/gateway-en-desktop.png)
![A model page](screenshots/model-page-desktop.png)
![Home, mobile](screenshots/home-en-mobile.png)
![The price tables, dark](screenshots/models-en-desktop-dark.png)

## Search engines and social cards

Every page sets its own metadata with `generateMetadata`. The shared part is `pageMetadata` in [app/site.ts](../app/site.ts). It sets:

- a title (the template is `%s · Another`);
- a description and a canonical link;
- one alternate link per language (`en`, `fr`) and `x-default` (the English page);
- Open Graph and Twitter card tags.

The other parts:

| Part | File | What it does |
|---|---|---|
| Sitemap | `app/sitemap.ts` | Lists every page in both languages, and each model |
| Robots | [app/robots.ts](../app/robots.ts) | Allows every crawler, except `/api/`. Points to the sitemap |
| Social image | `app/[locale]/opengraph-image.tsx` | Makes the image shown when a link is shared |
| Structured data | the page files | JSON-LD: `Organization`, `WebSite` and `SoftwareApplication` on the home page; `BreadcrumbList` on inner pages; `WebAPI` on the gateway page; `ItemList` on the model list; `Product` on each model page, with USD offers for a priced model and none for a voice |

## How to

### Add a page

1. Create `app/[locale]/<path>/page.tsx`. Export `generateMetadata` and call `pageMetadata`.
2. Write the prose in `content/<area>/<name>.{en,fr}.mdx`, if the page has long text. Export `meta` from both files.
3. Add the page to the list in `app/sitemap.ts`.
4. Add a link from the header or the footer, if the page needs one.
5. Check both languages in the browser.

### Add an integration

Follow "Add a page", with the guide under `content/integrations/`. Then add the guide to the integrations page.

### Add a model note

1. Open [app/model-notes.ts](../app/model-notes.ts).
2. Add an entry under the model's `id`, with `en` and `fr` notes. Each note has a `summary`, a `bestFor` list and a `hosting` value.
3. Keep each claim to what the gateway's list says, or to the model's public card.

A model with no note still gets a page. It shows the gateway's own description.

### Add a speech price

For a speech-to-text model, add the model's `id` and its price in USD per million seconds to `audioPrices` in [app/models.ts](../app/models.ts). Take the price from the gateway's price book. Use only the US dollar rows.

### Refresh the snapshot

Run this from the repository root, with Node 22 or newer:

```sh
npm run models:sync
```

The script reads the gateway's list, checks its shape, and writes [content/models.snapshot.json](../content/models.snapshot.json). The file holds the source address, the date and the list. The script writes nothing when the check fails, and exits with status 1. Read the change in the snapshot before you commit it.

Run the script when a model is added or removed, or before a release. The site does not need it to show new models. It needs it only for the fallback.

## Limits and gotchas

- The snapshot is only as new as its last refresh. The site shows the live list first, so the snapshot matters only when the gateway does not answer.
- Prices are in USD. The site does not show other currencies.
- A new speech-to-text model shows no price until its entry is in `audioPrices`.
- A model page for an unknown `id` is a 404.

## Related

- [Downloads](downloads.md): how the download buttons get their links.
- [Architecture](architecture/README.md): the goals, the context, the building blocks and the glossary (arc42).
- [Deployment](deployment.md): how a merge to `main` becomes a container image.
