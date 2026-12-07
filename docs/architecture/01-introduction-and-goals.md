# Introduction and goals

The landing site is where a visitor gets Another and learns how to use it. It shows one download per
platform, the LLM gateway and its models with their prices, and the integration guides. It is in English
or French. It is a small Next.js site. It reads two outside sources: the downloads service and the gateway's
public model list.

## Quality goals

| Priority | Goal | How the site meets it |
|---|---|---|
| 1 | No broken download link | A platform whose release feed is missing or malformed shows as unavailable, never as a dead link ([downloads](../downloads.md)) |
| 2 | Fast | The pages are pre-rendered, and the release lookup is cached for five minutes ([route.ts](../../app/api/releases/route.ts)) |
| 3 | Bilingual | `/en` and `/fr`; the root path picks one from the browser's language ([proxy.ts](../../proxy.ts)) |
| 4 | Accessible | A button without a link is marked `aria-disabled`, and a test checks it ([landing.test.mjs](../../test/landing.test.mjs)) |
| 5 | Findable | Each page has its own title, description, language links, social cards and structured data. A sitemap and a robots file list the pages ([content](../content.md#search-engines-and-social-cards)) |
| 6 | Honest prices | Model prices come from the gateway's live list, and the committed snapshot is used only when the gateway does not answer. A speech model with no known price shows none ([content](../content.md#the-model-catalogue)) |

## Stakeholders

| Who | Wants |
|---|---|
| Visitors | The right download for their device, in their language, and clear prices and guides |
| Search engines | Pages they can read, with the right language and address |
| Release engineering | To publish a build and see the page link it, with no change to the site |
| Operators | One small container image, pinned by tag |
