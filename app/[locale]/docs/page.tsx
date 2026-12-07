import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import {Breadcrumbs, JsonLd, OpenAppButton, PageIntro} from '../../components/ui';
import {ui} from '../../i18n';
import {docsPage} from '../../products';
import {isLocale, locales, pageMetadata, siteUrl} from '../../site';

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/docs', docsPage[locale].title, docsPage[locale].description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = docsPage[locale];
  return <Shell locale={locale} path="/docs">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.docs, path: '/docs'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}><OpenAppButton locale={locale}/></PageIntro>
    <div className="sec-body"><div className="g cards four">{t.cards.map((card, index) => <a key={card.title} href={`/${locale}${card.href}`} className="card">
      <span className="mono muted">0{index + 1}</span><h3>{card.title}</h3><p>{card.body}</p><span className="push"/>
      <span className="split"><span>{t.more}</span><span className="btn-cell" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M4 12L12 4M5 4h7v7"/></svg></span></span>
    </a>)}</div></div>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'CollectionPage', name: t.title, url: `${siteUrl}/${locale}/docs`, inLanguage: locale}}/>
  </Shell>;
}
