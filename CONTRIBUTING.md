# Contributing to another-landing

Thank you for helping. This repository is the bilingual (English and French) download page for Another, a small Next.js site.

## Before you start

For anything larger than a typo or a small fix, open an issue first and agree the approach. Read the
[architecture](docs/architecture/README.md) and [downloads](docs/downloads.md) pages for how the site works.

## Run the site locally

Use Node 26 or newer.

```sh
npm ci
npm run dev        # the site, with hot reload
npm run verify     # type check, content smoke test and production build: what CI runs
```

## Conventions

- **Conventional Commits.** Shape: `<type>[(scope)][!]: <description>`. Types: `feat fix docs style refactor perf test build ci chore revert`. The pull request title follows the same shape.
- **Docs.** Update the docs in the same pull request as the change. A Markdown page stays under 2,400 words; `npm test` checks it.
- **Mark facts** about third parties as *verified* (date and source) or *unverified*.
- **Secrets.** Never put one in a file, a log or an issue.

## Open a pull request

1. Work on a branch and open a pull request against `main`. Keep it to one concern.
2. Say what you ran and what it showed. The checks in [`verify.yml`](.github/workflows/verify.yml) must pass: `npm run verify` and a container build.
3. A maintainer merges it when CI is green.

## AI-assisted contributions

They are welcome. Say in the pull request what the AI did. You stay responsible for every change, generated tests included. AI output is not evidence: run the checks yourself.

## Security

Do not report a vulnerability in a public issue. See [`SECURITY.md`](SECURITY.md).

## Licence

This repository is licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or [MIT license](LICENSE-MIT) at your option. A contribution you submit is licensed the same way.
