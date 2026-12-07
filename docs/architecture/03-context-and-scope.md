# Context and scope

The landing site talks to two external systems. The downloads service (another-releases) holds the desktop
builds in a private bucket. The LLM gateway serves a public list of its models. The visitor's browser follows
the downloads service's short link, and the service redirects it to a short-lived download URL. The landing
site never reads the bucket. The site also links visitors to the web app, where they sign in and use Another.

```mermaid
flowchart LR
  visitor["Visitor<br/>[Person]<br/>Wants Another on a device, or a model's price"]
  site["Landing site<br/>[Software system: Next.js]<br/>Shows the downloads, the gateway, the models and the guides"]
  downloads["Downloads service<br/>[External system: another-releases]<br/>Serves the installers and the update feeds"]
  gateway["LLM gateway<br/>[External system]<br/>Serves its public model list"]
  webapp["Web app<br/>[External system]<br/>Where visitors sign in and use Another"]
  stores["App stores<br/>[External system]<br/>Google Play, App Store"]
  visitor -->|Opens /en or /fr, HTTPS| site
  site -->|Calls downloadIndex on /public/rpc, compact CBOR| downloads
  site -->|GET /openai/v1/models, no credential, server side| gateway
  visitor -->|Follows /download/platform, HTTPS| downloads
  visitor -->|Follows Open the web app, HTTPS| webapp
  visitor -.->|Not linked yet| stores
```

| Boundary | What crosses it | Code |
|---|---|---|
| Visitor to site | Page requests for `/`, `/en`, `/fr` and their sub-pages, and `/api/releases` | [proxy.ts](../../proxy.ts), [app/](../../app) |
| Site to downloads service | the procedure `downloadIndex`, `POST /public/rpc/...`, CBOR with compact keys, no JSON | [route.ts](../../app/api/releases/route.ts) |
| Site to gateway | `GET /openai/v1/models`, no credential, 5 s timeout; the answer is kept for one hour, and the committed snapshot is the fallback | [models.ts](../../app/models.ts), [snapshot](../../content/models.snapshot.json) |
| Visitor to downloads service | `GET /download/<platform>`, which redirects to the installer | [route.ts](../../app/api/releases/route.ts) |
| Visitor to web app | Links only, from the home page and the gateway page; the site makes no call to it | [site.ts](../../app/site.ts) |
| Visitor to app stores | Nothing yet: the mobile buttons have no link | [downloads.ts](../../app/downloads.ts) |

Out of scope: the app itself, its accounts and its updates. Installed apps update themselves
from the downloads service, without the landing site. The gateway's accounts, keys and billing are
also out of scope. The site only describes them.

How the content and the model list work: [content](../content.md).
