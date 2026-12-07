import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {StatusTag} from '../../components/rows';
import Shell from '../../components/shell';
import {Breadcrumbs, JsonLd, OpenAppButton, PageIntro} from '../../components/ui';
import {ui} from '../../i18n';
import {solutionSlugs, solutions, solutionsPage} from '../../solutions';
import {isLocale, locales, pageMetadata, siteUrl} from '../../site';

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/solutions', solutionsPage[locale].title, solutionsPage[locale].description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = solutionsPage[locale];
  // No contact route exists yet: the call to action is the web app.
  return <Shell locale={locale} path="/solutions">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.solutions, path: '/solutions'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}><OpenAppButton locale={locale}/></PageIntro>
    <div className="sec-body"><div className="g cards four" role="list">{solutionSlugs.map((slug, index) => {
      const topic = solutions[locale][slug];
      return <a key={slug} role="listitem" className="card" href={`/${locale}/solutions/${slug}`}>
        <span className="mono muted">0{index + 1} · {topic.tag}</span><h3>{topic.title}</h3><p>{topic.card}</p><span className="push"/>
        <StatusTag locale={locale} status={topic.status}/>
        <span className="split"><span>{t.read}</span><span className="btn-cell" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M4 12L12 4M5 4h7v7"/></svg></span></span>
      </a>;
    })}</div></div>
    <section className="sec" aria-labelledby="solutions-cta"><div className="g sec-head"><span className="mono ix">02</span><span className="mono lb">{ui[locale].webApp}</span><h2 id="solutions-cta">{t.ctaTitle}</h2></div>
      <div className="cta-block"><p>{t.ctaBody}</p><OpenAppButton locale={locale}/></div>
    </section>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'CollectionPage', name: t.title, description: t.description, url: `${siteUrl}/${locale}/solutions`, inLanguage: locale, mainEntity: {'@type': 'ItemList', itemListElement: solutionSlugs.map((slug, index) => ({'@type': 'ListItem', position: index + 1, name: solutions[locale][slug].title, url: `${siteUrl}/${locale}/solutions/${slug}`}))}}}/>
  </Shell>;
}
