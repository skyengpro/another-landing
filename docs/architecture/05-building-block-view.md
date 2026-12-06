# Building block view

The site is one container: a Next.js server built as standalone output, listening on port
`8080` ([Dockerfile](../../Dockerfile)).

```mermaid
flowchart TB
  subgraph server["Landing site [Container: Next.js standalone, port 8080]"]
    proxy["Locale redirect<br/>[proxy.ts]<br/>Sends / to /en or /fr"]
    pages["Pages<br/>[app/[locale]]<br/>Pre-rendered English and French pages"]
    picker["Download picker<br/>[Browser component, TanStack Query]<br/>Fills the buttons and marks the visitor's device"]
    route["Release route<br/>[app/api/releases]<br/>Asks the downloads service, returns one link per desktop platform"]
  end
  downloads["Downloads service<br/>[External system: another-releases]"]
  proxy --> pages
  pages -->|Renders| picker
  picker -->|GET /api/releases, JSON| route
  route -->|downloadIndex on /public/rpc, compact CBOR| downloads
```

| Block | Code | Responsibility |
|---|---|---|
| Locale redirect | [proxy.ts](../../proxy.ts) | Redirects `/` to `/fr` when the browser asks for French, else to `/en` |
| Pages | [app/[locale]/](../../app/%5Blocale%5D) | The text of both languages, and the layout; any other locale is a 404 |
| Download list | [app/downloads.ts](../../app/downloads.ts) | The five platforms, and the fixed store links once they exist |
| Download picker | [app/download-picker.tsx](../../app/download-picker.tsx) | Calls the release route and shows each button's state |
| Query client | [app/query-provider.tsx](../../app/query-provider.tsx) | Keeps a release answer for five minutes and retries once |
| Release route | [app/api/releases/route.ts](../../app/api/releases/route.ts) | Returns the short link and the five newest versions per desktop platform |
| Robots | [app/robots.ts](../../app/robots.ts) | Lets every crawler index every path |
| Styles | [app/styles.css](../../app/styles.css) | Tailwind, and the light and dark theme tokens |

How the download links work: [downloads](../downloads.md).
