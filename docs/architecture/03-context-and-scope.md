# Context and scope

The landing site talks to one external system: the downloads service (another-releases), which
holds the desktop builds in a private bucket. The visitor's browser follows the service's short link, and the service redirects
it to a short-lived download URL. The landing site never reads the bucket.

```mermaid
flowchart LR
  visitor["Visitor<br/>[Person]<br/>Wants Another on a device"]
  site["Landing site<br/>[Software system: Next.js]<br/>Shows the downloads"]
  downloads["Downloads service<br/>[External system: another-releases]<br/>Serves the installers and the update feeds"]
  stores["App stores<br/>[External system]<br/>Google Play, App Store"]
  visitor -->|Opens /en or /fr, HTTPS| site
  site -->|Calls downloadIndex on /public/rpc, compact CBOR| downloads
  visitor -->|Follows /download/platform, HTTPS| downloads
  visitor -.->|Not linked yet| stores
```

| Boundary | What crosses it | Code |
|---|---|---|
| Visitor to site | Page requests for `/`, `/en`, `/fr` and `/api/releases` | [proxy.ts](../../proxy.ts), [app/](../../app) |
| Site to downloads service | the procedure `downloadIndex`, `POST /public/rpc/...`, CBOR with compact keys, no JSON | [route.ts](../../app/api/releases/route.ts) |
| Visitor to downloads service | `GET /download/<platform>`, which redirects to the installer | [route.ts](../../app/api/releases/route.ts) |
| Visitor to app stores | Nothing yet: the mobile buttons have no link | [downloads.ts](../../app/downloads.ts) |

Out of scope: the app itself, its accounts and its updates. Installed apps update themselves
from the downloads service, without the landing site.
