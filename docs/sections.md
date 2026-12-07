# The sections and where their text lives

This page lists the sections of the site that sit beside the gateway and the model list: pricing, providers, download, docs and resources. For each one it names the page files, the content files and the files that hold its strings. Every section exists in English and French.

## Where each section lives

| Section | Pages | Long text | Strings and data |
|---|---|---|---|
| Home | `app/[locale]/page.tsx` | none | the page file; names of the sections come from `ui[locale].nav` in [app/i18n.ts](../app/i18n.ts) |
| Pricing | `app/[locale]/pricing/page.tsx` | none | the page file; prices from [app/models.ts](../app/models.ts); XAF rate in [app/xaf.ts](../app/xaf.ts) |
| Providers | `app/[locale]/providers/page.tsx` | none | [app/providers.ts](../app/providers.ts), one entry per upstream provider, with its source and the date it was read |
| Download | `app/[locale]/download/page.tsx` | none | [app/downloads.ts](../app/downloads.ts); see [downloads](downloads.md) |
| Docs | `app/[locale]/docs/**` | `content/docs/<slug>.{en,fr}.mdx` and `content/docs/api/` | [app/docs-i18n.ts](../app/docs-i18n.ts), request samples in `content/docs/samples.ts` |
| Resources | `app/[locale]/resources/**` | `content/resources/<slug>.{en,fr}.mdx` | [app/resources-i18n.ts](../app/resources-i18n.ts); the logos in `public/brand/` |

## The shared list of sections

[app/sections.ts](../app/sections.ts) holds `docSlugs` and `resourceSlugs`. The header, the footer, the sitemap and the routes of each section read them, so a new page is added in one place. A test checks that each slug has an entry in both languages.

The labels of the header and the footer are `ui[locale].nav` in [app/i18n.ts](../app/i18n.ts). The docs breadcrumbs use the same `nav.docs` label.

## Pricing and providers

The site sells in XAF, the franc of CEMAC, and shows the USD price of the gateway beside it. The rate and the rounding are in [app/xaf.ts](../app/xaf.ts) only; the details are in [content](content.md).

The providers page names the upstream providers. Each provider text keeps only claims that come from the gateway's configuration or from the provider's own published page, with the date read. Never print an internal host name. A model note names its provider by id ([how to add a model note](content.md)).

## Docs

The docs have an index and one page per `docSlugs` entry: the guides (quickstart, authentication, errors, rate limits, streaming) and the API reference under `api/`. Each page is an MDX file with a `meta` export. The frame (sidebar, breadcrumbs, "On this page", previous and next) is in `app/components/docs/`.

The access token lasts 5 minutes (`expires_in` is 300) and the authorisation code 600 seconds. These numbers appear in the sign-in text, the gateway text, the integration guides and `content/docs/authentication.*.mdx`. Change them together.

To add a docs page: add its slug to `docSlugs`, then add `<slug>.en.mdx` and `<slug>.fr.mdx` with a `meta` export, and register them where the docs routes import their content.

## Resources

The resources section holds branding, assets, privacy and security.

- **Branding** draws the logo, colours, type and button with the site's own elements, so the page cannot disagree with the site.
- **Assets** lists the logo files in `public/brand/`, each with its size. The files are SVG only. The site has a test that forbids raster images in `app/`, so no PNG is offered. A PNG export would need a change to that test, in its own pull request.
- **Privacy** is a draft under legal review. It ships with `robots: {index: false, follow: true}` and is left out of the sitemap ([app/sitemap.ts](../app/sitemap.ts)). When the owner has filled in the placeholders, remove the noindex in `app/[locale]/resources/[slug]/page.tsx` and the `draftPaths` entry in the sitemap, then update `privacyUpdated` in `app/resources-i18n.ts`.
- **Security** describes the practices of Another and how to report a problem.

The fonts and their licences are in [app/fonts/NOTICE.md](../app/fonts/NOTICE.md).

## Related

- [Content](content.md): the pages, the model catalogue and the look.
- [Downloads](downloads.md) and [Deployment](deployment.md).
