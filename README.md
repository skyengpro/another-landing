# Another landing

The bilingual website for Another, in English and French. It has the download page for the
desktop apps, and pages for the LLM gateway, the models and their prices, and the integrations.

## Pages

- **Downloads**: the home page (`/en`, `/fr`) shows the app for each platform. The links come from
  the downloads service.
- **LLM gateway** (`/en/gateway`): how to use the gateway's OpenAI and Anthropic surfaces, how to
  sign in, and the limits and billing.
- **Models and prices** (`/en/models`): a price table for every model the gateway serves, and one
  page per model (`/en/models/<id>`).
- **Integrations** (`/en/integrations`): guides for OpenCode and MCP.

What is coming next: [ROADMAP.md](ROADMAP.md).

## Install

Use Node 22 or newer, then run:

```sh
npm ci
```

## Use it

```sh
npm run dev
```

`npm run verify` type-checks, runs the content smoke test, and makes the production build.
The site pre-renders the pages in `/en` and `/fr`. One small browser component, on the `/download` page, highlights the
visitor's operating system. It asks `/api/releases`, which asks the downloads service, for the
newest desktop installers.

To refresh the model list the site uses as a fallback, run:

```sh
npm run models:sync
```

## How it works

- [Content](docs/content.md): the pages, the MDX text, the model list and prices, the settings
  from the environment and the search metadata. It also says how to add a page, an integration or
  a model note.
- [Architecture](docs/architecture/README.md): the goals, the context, the building blocks and the
  glossary (arc42).
- [Contact form](docs/contact.md): the rules, the log line and the alert.
- [Downloads](docs/downloads.md): how each download button gets its link.
- [Deployment](docs/deployment.md): how a merge to `main` becomes a container image.

## Contributing, security and licence

- [`CONTRIBUTING.md`](CONTRIBUTING.md): how to build, test and open a pull request. A pull
  request against `main` runs `npm run verify` and a container build in CI
  ([verify.yml](.github/workflows/verify.yml)).
- [`SECURITY.md`](SECURITY.md): how to report a vulnerability privately.

Licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or
[MIT license](LICENSE-MIT) at your option.
