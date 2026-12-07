import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import {Breadcrumbs, JsonLd, PageIntro} from '../../components/ui';
import {resourcesUi} from '../../resources-i18n';
import {resourceSlugs} from '../../sections';
import {isLocale, locales, pageMetadata, siteUrl} from '../../site';
import {entries} from './entries';

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/resources', resourcesUi[locale].title, resourcesUi[locale].description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = resourcesUi[locale];
  const cards = resourceSlugs.map(slug => ({slug, meta: entries[slug][locale].meta}));
  return <Shell locale={locale} path="/resources">
    <Breadcrumbs locale={locale} trail={[{name: t.title, path: '/resources'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}/>
    <div className="sec-body"><div className="g cards four">{cards.map(({slug, meta}, index) => <a key={slug} href={`/${locale}/resources/${slug}`} className="card"><span className="mono muted">0{index + 1}</span><h3>{meta.cardTitle ?? meta.title}</h3><p>{meta.cardBody ?? meta.description}</p><span className="push"/><span className="split"><span>{t.open}</span><span className="btn-cell" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M4 12L12 4M5 4h7v7"/></svg></span></span></a>)}</div></div>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'CollectionPage', name: t.title, url: `${siteUrl}/${locale}/resources`, inLanguage: locale}}/>
  </Shell>;
}
