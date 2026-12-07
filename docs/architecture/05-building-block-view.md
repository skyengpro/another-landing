# Building block view

The site is one container: a Next.js server built as standalone output, listening on port
`8080` ([Dockerfile](../../Dockerfile)).

```mermaid
flowchart TB
  subgraph server["Landing site [Container: Next.js standalone, port 8080]"]
    proxy["Locale redirect<br/>[proxy.ts]<br/>Sends / to /en or /fr"]
    pages["Pages<br/>[app/[locale]]<br/>Home, gateway, models, integrations; English and French"]
    content["Long prose<br/>[content/*.mdx, mdx-components.tsx]<br/>Gateway and integration text, in both languages"]
    catalogue["Model catalogue<br/>[app/models.ts, app/model-notes.ts]<br/>Live list, snapshot, speech prices and our notes"]
    shared["Shared components<br/>[app/components]<br/>Price tables, code blocks, header and footer"]
    seo["Search files<br/>[app/sitemap.ts, app/robots.ts, opengraph-image.tsx]<br/>Sitemap, robots file, social image"]
    picker["Download picker<br/>[Browser component, TanStack Query]<br/>Fills the buttons and marks the visitor's device"]
    route["Release route<br/>[app/api/releases]<br/>Asks the downloads service, returns one link per desktop platform"]
  end
  downloads["Downloads service<br/>[External system: another-releases]"]
  gateway["LLM gateway<br/>[External system]<br/>Public model list"]
  proxy --> pages
  pages -->|Renders| content
  pages -->|Renders| shared
  pages -->|Prices and notes| catalogue
  pages -->|Renders| picker
  picker -->|GET /api/releases, JSON| route
  route -->|downloadIndex on /public/rpc, compact CBOR| downloads
  catalogue -->|GET /openai/v1/models| gateway
  seo -->|Lists the pages and models| pages
```

| Block | Code | Responsibility |
|---|---|---|
| Locale redirect | [proxy.ts](../../proxy.ts) | Redirects `/` to `/fr` when the browser asks for French, else to `/en` |
| Pages | [app/[locale]/](../../app/%5Blocale%5D) | The home page, the gateway page, the model pages, the integration pages and the layout; any other locale is a 404 |
| Long prose | [content/](../../content), [mdx-components.tsx](../../mdx-components.tsx) | The MDX text of each long page, with its `meta` (title, description, eyebrow, lead) and the styles for its elements |
| Model catalogue | [app/models.ts](../../app/models.ts), [app/model-notes.ts](../../app/model-notes.ts), [snapshot](../../content/models.snapshot.json) | Reads the gateway's model list, falls back to the snapshot, adds the speech prices and our notes, and formats prices in US dollars |
| Shared components | [app/components/](../../app/components) | Price tables, code blocks, the header and the footer, used by more than one page |
| Site settings | [app/site.ts](../../app/site.ts) | The origins of the site, the web app, the API and the sign-in, and the metadata every page shares |
| Search files | [app/sitemap.ts](../../app/sitemap.ts), [app/robots.ts](../../app/robots.ts), [opengraph-image.tsx](../../app/%5Blocale%5D/opengraph-image.tsx) | The sitemap (every page in both languages, and each model), the robots file, and the generated social image |
| Download list | [app/downloads.ts](../../app/downloads.ts) | The five platforms, and the fixed store links once they exist |
| Download picker | [app/download-picker.tsx](../../app/download-picker.tsx) | Calls the release route and shows each button's state |
| Query client | [app/query-provider.tsx](../../app/query-provider.tsx) | Keeps a release answer for five minutes and retries once |
| Release route | [app/api/releases/route.ts](../../app/api/releases/route.ts) | Returns the short link and the five newest versions per desktop platform |
| Styles | [app/styles.css](../../app/styles.css) | Tailwind v4 (`@theme`), and the light and dark theme tokens |

How the download links work: [downloads](../downloads.md). How the content and the model list work:
[content](../content.md).
