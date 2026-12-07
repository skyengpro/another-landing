# How the content works

The site has several pages: pricing, providers, downloads, the LLM gateway, the model list, the integration guides, the docs and the resources. Each page is in English and French. This page explains how the pages are built, where the text lives, how the model list gets its data, and how to change each part.

For the download links, see [downloads](downloads.md).

## The pages

| Address | Page file | What it shows |
|---|---|---|
| `/en`, `/fr` | [app/[locale]/page.tsx](../app/%5Blocale%5D/page.tsx) | The home page: the hero and one short block per section, each linking out |
| `/en/pricing` | `app/[locale]/pricing/page.tsx` | The full price list, XAF first, and how billing works |
| `/en/providers` | `app/[locale]/providers/page.tsx` | The upstream providers, what each serves and what happens to request data |
| `/en/download` | `app/[locale]/download/page.tsx` | The desktop and mobile downloads |
| `/en/gateway` | `app/[locale]/gateway/page.tsx` | The LLM gateway: the API surfaces, sign-in, limits and billing |
| `/en/models` | `app/[locale]/models/page.tsx` | The price tables for all models |
| `/en/models/<id>` | `app/[locale]/models/[model]/page.tsx` | One page per model |
| `/en/integrations` | `app/[locale]/integrations/page.tsx` | The list of integrations |
| `/en/integrations/opencode`, `/en/integrations/mcp` | `app/[locale]/integrations/[slug]/page.tsx` | One guide per integration |
| `/en/docs`, `/en/docs/<slug>` | `app/[locale]/docs/**` | The documentation, one page per slug of `docSlugs` |
| `/en/resources`, `/en/resources/<slug>` | `app/[locale]/resources/**` | Branding, assets, privacy and security, one page per slug of `resourceSlugs` |

Every address exists in `/fr` too. [app/sections.ts](../app/sections.ts) lists the docs and resources slugs for the header, footer and sitemap.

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

The site shows prices in XAF first, the franc of CEMAC, and the gateway's USD price smaller beside it (owner, 2026-12-07). XAF = USD x 655.957 (owner, 2026-12-03, the EUR peg), rounded half to even to **2 decimals**, for a price per million tokens and for a price per hour of audio. The rate and the rounding live in [app/xaf.ts](../app/xaf.ts) only. The unit is `XAF` in both languages; French writes `255,82`. The OpenCode config stays in USD, since its `cost` field is USD.

Each model has a kind, set in `normalise` in [app/models.ts](../app/models.ts):

| Kind | Found by | Table | Price |
|---|---|---|---|
| `text` | the default | Language models | XAF per million tokens (USD beside it), from the live list |
| `speech` | the modality starts with `audio` (audio in, text out) | Speech to text | XAF per hour (USD beside it), from `audioPrices` |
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

## The look

The site follows the "Swiss spec" design: flush-left type on a visible grid, one solid green block, 1px rules, no radius, no shadow, no gradient. The tokens are in [tailwind.config.js](../tailwind.config.js) (class names by role) and [app/styles.css](../app/styles.css) (the CSS variables, light and dark). Dark follows `prefers-color-scheme`. There is no manual toggle.

| Token | Light | Dark |
|---|---|---|
| `page` / `panel` | `#f4f7ef` / `#eaf0e3` | `#0e130e` / `#151c15` |
| `ink` (text, structural rules) / `muted` | `#172019` / `#566657` | `#eef3ea` / `#a4b2a3` |
| `hair` (row rules) | `#c3cfbc` | `#2b372b` |
| `block` (the green button) | `#345f36` | `#3f7542` |
| `cyan` (hover cell, focus in dark) | `#a9e2e5` | `#a9e2e5` |
| `night` (footer, code) | `#111710` | `#111710` (code `#080b08`) |

- **Type:** Inter Tight (variable) and IBM Plex Mono, both under the SIL Open Font License 1.1. The files are in [app/fonts/](../app/fonts/NOTICE.md) and load through `next/font/local` ([app/fonts.ts](../app/fonts.ts)), so no page asks a font host for anything. Scale: display 152/144, H2 72/72, H3 40/40, lead 20/28, body 16/24, small 14/20, mono label 12/16, figures 48/48. The sizes step down at 1200 px and again at 720 px.
- **Grid:** 12 columns with a 16px gutter, a 32px margin and a 1440px maximum; 4 columns, 16px margin and 12px gutter under 720 px. Spacing is the 4px baseline.
- **Motion:** 120 ms, colour fills and a 2px arrow nudge. `prefers-reduced-motion` turns it off.

### The button

`Button` and `ButtonLink` in [app/components/ui.tsx](../app/components/ui.tsx) are one row of cells: the label, a 1px rule, and a 48px arrow cell (40px for `size="sm"`, as in the header). Variants: `primary` (solid green) and `secondary` (1px ink frame). The cell can hold an arrow, a download arrow or an index (`icon="index"`). The states are in CSS: default, hover, active, focus-visible (2px outline, 2px offset), disabled and loading (`aria-busy`, three stepping bars). The site has no keyboard shortcut and no key hint in a button.

`OpenAppButton` is the leading action: the first button of the home hero and the only button in the header bar.

### Components

| Part | File |
|---|---|
| Header: 64px bar, active link underlined; a menu (`details`, no JavaScript) under 1100 px | [site-header.tsx](../app/components/site-header.tsx) |
| Footer: night block, links, the wordmark | [site-footer.tsx](../app/components/site-footer.tsx) |
| Price list: 12-column rows, big figures, a 4px bar under the lowest price of a column, 2-up blocks on a phone | [model-table.tsx](../app/components/model-table.tsx) |
| Code box with a Copy button | [code.tsx](../app/components/code.tsx), `copy-button.tsx` |
| Prose of the MDX pages | `.prose` in [styles.css](../app/styles.css), [mdx-components.tsx](../mdx-components.tsx) |
| Model datasheet: the four figures, the specification, the request, a worked example | `app/[locale]/models/[model]/page.tsx` |

The worked example on a datasheet prices 1M input and 100k output tokens (none cached) from the model's live prices. The hero figures on the home page (model count, lowest input, longest context) are read from the same list.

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
2. Add an entry under the model's `id`, with `en` and `fr` notes. Each note has a `summary`, a `bestFor` list and a `provider` id (`deepinfra`, `another-llama` or `another-whisper`, from [app/providers.ts](../app/providers.ts)). The provider shows on the models table, the model page and the providers page. Never print an internal host name.
3. Keep each claim to what the gateway's list says, or to the model's public card.

A model with no note still gets a page. It shows the gateway's own description.

### Add a speech price

For a speech-to-text model, add the model's `id` and its USD price per million seconds to `audioPrices` in [app/models.ts](../app/models.ts). Take the price from the gateway's price book. Use only the US dollar rows.

### Refresh the snapshot

Run this from the repository root, with Node 22 or newer:

```sh
npm run models:sync
```

The script reads the gateway's list, checks its shape, and writes [content/models.snapshot.json](../content/models.snapshot.json). The file holds the source address, the date and the list. The script writes nothing when the check fails, and exits with status 1. Read the change in the snapshot before you commit it.

Run the script when a model is added or removed, or before a release. The site does not need it to show new models. It needs it only for the fallback.

## Limits and gotchas

- The snapshot is only as new as its last refresh. The site shows the live list first, so the snapshot matters only when the gateway does not answer.
- A cache write costs 1.25 times the input price. The pricing page computes it; the gateway's list does not carry it.
- A new speech-to-text model shows no price until its entry is in `audioPrices`.
- A model page for an unknown `id` is a 404.

## Related

- [Downloads](downloads.md): how the download buttons get their links.
- [Architecture](architecture/README.md): the goals, the context, the building blocks and the glossary (arc42).
- [Deployment](deployment.md): how a merge to `main` becomes a container image.
