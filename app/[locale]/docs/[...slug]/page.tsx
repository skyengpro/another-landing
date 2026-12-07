import {readFileSync} from 'node:fs';
import path from 'node:path';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import DocsFrame from '../../../components/docs/frame';
import {docComponents} from '../../../components/docs';
import {h2Titles, slugify} from '../../../components/docs/slug';
import {JsonLd} from '../../../components/ui';
import {docsUi} from '../../../docs-i18n';
import {docSlugs, type DocSlug} from '../../../sections';
import {isLocale, locales, pageMetadata, siteUrl} from '../../../site';
import {isDocSlug, pages, titlesOf} from '../registry';

// Every page is built once: the slugs are the list of app/sections.ts and nothing else is a page.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap(locale => docSlugs.map(slug => ({locale, slug: slug.split('/')})));
}

function slugOf(parts: string[]): DocSlug | undefined {
  const slug = parts.join('/');
  return isDocSlug(slug) ? slug : undefined;
}

export async function generateMetadata({params}: {params: Promise<{locale: string; slug: string[]}>}): Promise<Metadata> {
  const {locale, slug: parts} = await params;
  const slug = slugOf(parts);
  if (!isLocale(locale) || !slug) return {};
  const {meta} = pages[slug][locale];
  return pageMetadata(locale, `/docs/${slug}`, meta.title, meta.description);
}

// The "On this page" list reads the headings from the page's own source at build time, so the prose is written once.
function tocOf(slug: DocSlug, locale: string) {
  const source = readFileSync(path.join(process.cwd(), 'content', 'docs', `${slug}.${locale}.mdx`), 'utf8');
  return h2Titles(source).map(title => ({id: slugify(title), title: title.replace(/`/g, '')}));
}

export default async function Page({params}: {params: Promise<{locale: string; slug: string[]}>}) {
  const {locale, slug: parts} = await params;
  const slug = slugOf(parts);
  if (!isLocale(locale) || !slug) notFound();
  const {Body, meta} = pages[slug][locale];
  const t = docsUi[locale];
  return <DocsFrame locale={locale} path={`/docs/${slug}`} current={slug} titles={titlesOf(locale)} title={meta.title} eyebrow={meta.eyebrow} lead={meta.lead} toc={tocOf(slug, locale)}>
    <article className="prose docs-prose"><Body components={docComponents(locale)}/></article>
    <JsonLd data={{
      '@context': 'https://schema.org', '@type': 'TechArticle', headline: meta.title, description: meta.description, inLanguage: locale,
      url: `${siteUrl}/${locale}/docs/${slug}`, articleSection: slug.startsWith('api/') ? t.groups.api : slug === 'quickstart' || slug === 'authentication' ? t.groups.start : t.groups.concepts,
      author: {'@type': 'Organization', name: 'Another', url: siteUrl}, publisher: {'@type': 'Organization', name: 'Another', url: siteUrl},
    }}/>
  </DocsFrame>;
}
