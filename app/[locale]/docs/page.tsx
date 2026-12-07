import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import DocsFrame from '../../components/docs/frame';
import {BaseUrls} from '../../components/docs/blocks';
import {Inline} from '../../components/docs/inline';
import {groups} from '../../components/docs/nav';
import {JsonLd} from '../../components/ui';
import {docsUi} from '../../docs-i18n';
import {isLocale, locales, pageMetadata, siteUrl} from '../../site';
import {pages, titlesOf} from './registry';

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  const t = docsUi[locale];
  return pageMetadata(locale, '/docs', t.indexTitle, t.indexDescription);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = docsUi[locale];
  const toc = [{id: 'base-urls', title: t.baseUrls.title}, ...groups.map(group => ({id: `g-${group.id}`, title: t.groups[group.id]})), {id: 'conventions', title: t.conventions.title}];
  return <DocsFrame locale={locale} path="/docs" titles={titlesOf(locale)} title={t.indexTitle} eyebrow={t.eyebrow} lead={t.indexLead} toc={toc}>
    <article className="prose docs-prose">
      <h2 id="base-urls">{t.baseUrls.title}</h2>
      <BaseUrls locale={locale}/>
      {groups.map(group => <section key={group.id} aria-labelledby={`g-${group.id}`}>
        <h2 id={`g-${group.id}`}>{t.groups[group.id]}</h2>
        <ul className="dindex">{group.slugs.map(slug => <li key={slug}>
          <Link href={`/${locale}/docs/${slug}`}><b>{pages[slug][locale].meta.title}</b><span>{pages[slug][locale].meta.description}</span></Link>
        </li>)}</ul>
      </section>)}
      <h2 id="conventions">{t.conventions.title}</h2>
      <ul>{t.conventions.items.map(item => <li key={item}><Inline text={item}/></li>)}</ul>
    </article>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'CollectionPage', name: t.indexTitle, description: t.indexDescription, inLanguage: locale, url: `${siteUrl}/${locale}/docs`, publisher: {'@type': 'Organization', name: 'Another', url: siteUrl}}}/>
  </DocsFrame>;
}
