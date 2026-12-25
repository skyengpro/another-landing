# How the content works

The site has several pages: pricing, downloads, the LLM gateway, the model list, the integration guides, the docs and the resources. Each page is in English and French. This page explains how each is built and how to change it.

For the download links, see [downloads](downloads.md). For the other sections, see [sections](sections.md).

## The pages

| Address | Page file | What it shows |
|---|---|---|
| `/en`, `/fr` | [app/[locale]/page.tsx](../app/%5Blocale%5D/page.tsx) | The home page: the hero and one short block per section, each linking out |
| `/en/products` | `app/[locale]/products/page.tsx` | The four products as cards, each with its state |
| `/en/products/<slug>` | `app/[locale]/products/[slug]/page.tsx` | One long page for the Another app, Kombi (cloud agents) and on-prem model hosting. The gateway keeps `/en/gateway` |
| `/en/solutions`, `/en/solutions/<slug>` | `app/[locale]/solutions/**` | "Built for your needs": an index and one long page per topic |
| `/en/contact` | `app/[locale]/contact/page.tsx` | The contact form, which posts to `/api/contact` ([contact](contact.md)) |
| `/en/pricing` | `app/[locale]/pricing/page.tsx` | The full price list, XAF first, and how billing works |
| `/en/download` | `app/[locale]/download/page.tsx` | The desktop and mobile downloads |
| `/en/extension` | `app/[locale]/extension/page.tsx` | [The browser extension](sections.md#the-browser-extension) |
| `/en/gateway` | `app/[locale]/gateway/page.tsx` | The LLM gateway: the API surfaces, sign-in, limits and billing |
| `/en/models` | `app/[locale]/models/page.tsx` | The price tables for all models |
| `/en/models/<slug>` | `app/[locale]/models/[model]/page.tsx` | One page per model |
| `/en/integrations` | `app/[locale]/integrations/page.tsx` | The list of integrations |
| `/en/integrations/opencode`, `/en/integrations/mcp` | `app/[locale]/integrations/[slug]/page.tsx` | One guide per integration |
| `/en/docs`, `/en/docs/<slug>` | `app/[locale]/docs/**` | The documentation, one page per slug of `docSlugs` |
| `/en/resources`, `/en/resources/<slug>` | `app/[locale]/resources/**` | Branding, assets, privacy, security, account deletion: one page per slug of `resourceSlugs` |

Every address exists in `/fr` too. [app/sections.ts](../app/sections.ts) lists the docs and resources slugs for the header, footer and sitemap.

Any other locale is a 404. The root path `/` redirects to `/en` or `/fr` ([proxy.ts](../proxy.ts)).

### Product and solution pages

Their words are in two files, in both languages: [app/products.ts](../app/products.ts) for the products and [app/solutions.ts](../app/solutions.ts) for the topics. A page file holds layout only. Each page is a list of sections, each a list of rows, then a block of further-reading cards.

Every row can carry a state: Live, Alpha, In development or Planned ("Prévu" in French). The label is always text, never only a colour. A planned row names no date. A figure appears only when a measurement backs it, with the conditions beside it. The slugs are `productSlugs` and `solutionSlugs`. Add a page to its list, to the sitemap and to the footer in one change.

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
| Speech and voice prices | [the price file](#the-price-file), read from `PRICES_FILE` | Their real prices: the gateway lists them at zero |
| Our notes | [app/model-notes.ts](../app/model-notes.ts) | Our own words for each model, in both languages |

The site shows prices in XAF only, the franc of CEMAC (owner, 2026-12-07). The gateway's list prices are converted at 655.957 XAF per unit (owner, 2026-12-03, the EUR peg), rounded half to even to **2 decimals**, for a price per million tokens and for a price per hour of audio. The rate and the rounding live in [app/xaf.ts](../app/xaf.ts) only. The unit is `XAF` in both languages; French writes `255,82`. The OpenCode config has no `cost` field.

Each model has a kind, set in `normalise` in [app/models.ts](../app/models.ts):

| Kind | Found by | Table | Price |
|---|---|---|---|
| `text` | the default | Language models | XAF per million tokens, from the live list |
| `speech` | the modality starts with `audio` (audio in, text out) | Speech to text | XAF per hour, from the price file |
| `voice` | `output_modalities` holds `audio` (text in, audio out) | Text to speech | XAF per 1M characters, from the price file |

The order is text, speech to text, then voice; within a kind, cheapest first. The `voice` check comes first, because the modality `text->audio` also contains audio.

A zero price is never shown as free. The gateway lists a model that counts no tokens at zero. `normalise` treats an all-zero token price as "not priced" for every kind, and the page then says "Not priced yet".

Text to speech is live: `POST /openai/v1/audio/speech`, billed per character of input. A voice page shows its price per million characters, a curl example and a link to the [speech API reference](../content/docs/api/audio-speech.en.mdx).

No page says where a model runs (owner, 2026-12-07). Pages take a model's label, slug and printed id from [app/public-names.ts](../app/public-names.ts), which drops hosting words such as "(self-hosted)" or "local". A model whose id has one gets no printed id, no code sample, and a slug without it. Of two models with one name, the cheaper is labelled "lower price".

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

A model the gateway adds appears after the next render, with no deploy. A speech or voice model missing from the price file shows no price rather than a wrong one.

## Settings from the environment

The site reads these variables. Each must be an `https` origin. Otherwise the default is used.

| Variable | Default | Used for |
|---|---|---|
| `SITE_ORIGIN` | `https://another.camer.digital` | Canonical links, the sitemap and social cards |
| `WEB_APP_ORIGIN` | `https://app.another.camer.digital` | The "Open the web app" links |
| `API_ORIGIN` | `https://api.another.camer.digital` | The gateway's model list, and the API addresses shown on the gateway page |
| `IDP_ORIGIN` | `https://idp.another.camer.digital` | The sign-in address shown on the gateway page |
| `DOWNLOADS_ORIGIN` | `https://downloads.another.camer.digital` | The downloads service ([downloads](downloads.md)) |
| `PRICES_FILE` | none | The price file ([the price file](#the-price-file)) |

The first four are read when the site is built. `DOWNLOADS_ORIGIN` and `PRICES_FILE` are read at run time. The definitions are in [app/site.ts](../app/site.ts).

## The price file

The gateway's list prices speech and voice models at zero, so their prices come from a JSON file, read on the server at run time. Text prices come from the live list, with no file.

| Part | Where |
|---|---|
| The path | `PRICES_FILE`, an absolute path. Unset: the shipped file |
| The shipped values, and the fallback | [content/prices.default.json](../content/prices.default.json) |
| The schema and the reader | [app/prices-file.ts](../app/prices-file.ts), used by [app/prices.ts](../app/prices.ts) |
| The deployment | A ConfigMap of another-gitops, mounted as a directory so a change reaches the pod without a restart |

The file holds `asOf` (a date), `audioPerMillionSeconds` and `charactersPerMillion`: each maps a model id to a decimal string above zero, in USD. The site converts to XAF as before ([app/xaf.ts](../app/xaf.ts)). A file with an unknown field, a bad price, more than 200 entries per table or more than 64 KiB is refused as a whole. A missing, unreadable or refused file never fails a page: the site uses the shipped values and logs one line. The pages are cached for one hour, so a new price shows within an hour of the file changing.

## The look

The design tokens, type, grid, button and shared components are in [the look](look.md).

## Layout of the shell and the metadata

[app/components/shell.tsx](../app/components/shell.tsx) frames every inner page: a skip link, the header, one `main` inside the grid wrap, the footer. A wide child needs `min-w-0` or its own scroll box. [app/mdx-meta.ts](../app/mdx-meta.ts) holds the `Meta` type, and `mdx-meta.d.ts` types the `meta` export of every `*.mdx` file. The social image ([opengraph-image.tsx](../app/%5Blocale%5D/opengraph-image.tsx)) uses the same palette and rules.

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
| Structured data | the page files | JSON-LD: `Organization`, `WebSite` and `SoftwareApplication` on the home page; `BreadcrumbList` on inner pages; `WebAPI` on the gateway page; `ItemList` on the model list; `Product` on each model page, with XAF offers for a priced model and none for a voice |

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
2. Add an entry under the model's `id`, with `en` and `fr` notes. Each note has a `summary` and a `bestFor` list. Never say who serves or hosts the model.
3. Keep each claim to what the gateway's list says, or to the model's public card.

A model with no note still gets a page. It shows a short line built from its name and kind: the gateway's own description is never shown, because it may say who serves the model.

### Add a speech price

For a speech-to-text model, add the model's `id` and its price per million seconds to `audioPerMillionSeconds` in the price file ([the price file](#the-price-file)). Take the price from the gateway's price book, in the unit the list uses. No code change and no rebuild.

### Add a voice price

For a text-to-speech model, add the model's `id` and its price per million characters to `charactersPerMillion` in the price file. Take it from the `tts.characters` rows of the gateway's price book, in the unit the list uses.

### Refresh the snapshot

Run this from the repository root, with Node 26 or newer:

```sh
npm run models:sync
```

The script reads the gateway's list, checks its shape, and writes [content/models.snapshot.json](../content/models.snapshot.json). The file holds the source address, the date and the list. The script writes nothing when the check fails, and exits with status 1. Read the change in the snapshot before you commit it.

Run the script when a model is added or removed, or before a release. The site does not need it to show new models. It needs it only for the fallback.

## Limits and gotchas

- The snapshot is only as new as its last refresh. The site shows the live list first, so the snapshot matters only when the gateway does not answer.
- A cache write costs 1.25 times the input price. The pricing page computes it; the gateway's list does not carry it.
- A new speech-to-text model shows no price until its entry is in the price file's `audioPerMillionSeconds`, and a new voice until its entry is in `charactersPerMillion`.
- A model page for an unknown `id` is a 404.

## Related

- [Sections](sections.md): where the text of each section lives.
- [The look](look.md): tokens, type, the button and components.
- [Downloads](downloads.md): how the download buttons get their links.
- [Architecture](architecture/README.md): the goals, the context, the building blocks and the glossary (arc42).
- [Deployment](deployment.md): how a merge to `main` becomes a container image.
