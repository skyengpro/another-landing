import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {Skip} from '../components/skip';
import SiteFooter from '../components/site-footer';
import SiteHeader from '../components/site-header';
import ProductCards from '../components/product-cards';
import {JsonLd, OpenAppButton, ButtonLink, secondaryButton} from '../components/ui';
import {ui} from '../i18n';
import {cheapestOutput, getModels, perMillionPrice, perMillionUsd, tokens, xafLabel} from '../models';
import {productIds, products} from '../products';
import {isLocale, pageMetadata, siteUrl, webAppUrl} from '../site';

const copy = {
  en: {tag: 'A quieter place for big thoughts', title: 'Make room for what matters.', body: 'Another is four products that work together: the Another app, the LLM Gateway, Kombi cloud agents and on-prem model hosting.', productsLabel: 'Products', productsTitle: 'Four products, one platform', productsBody: 'Use them together or one at a time. Each one shows its real state: alpha, in development or planned.', productsList: 'The four products', solutions: 'Built for your needs', get: 'Choose your download', note: 'Desktop links follow the latest verified release. Mobile downloads are coming soon.', platforms: 'Windows · macOS · Linux', specs: {models: 'Models', modelsBody: 'models in the gateway’s live list.', input: 'Lowest input', inputBody: (unit: string, name: string, usd: string) => `XAF per ${unit} input tokens, ${name}. ${usd} USD.`, context: 'Longest context', contextBody: (name: string) => `${name}, in a single request.`, apis: 'Compatible with', apisUnit: 'APIs', apisBody: 'OpenAI and Anthropic request formats.', tokens: 'tok'}},
  fr: {tag: 'Un espace calme pour les grandes idées', title: 'Faites de la place pour l’essentiel.', body: 'Another, ce sont quatre produits qui fonctionnent ensemble : l’app Another, la passerelle LLM, les agents cloud Kombi et l’hébergement de modèles sur site.', productsLabel: 'Produits', productsTitle: 'Quatre produits, une plateforme', productsBody: 'Utilisez-les ensemble ou un par un. Chacun indique son état réel : alpha, en développement ou prévu.', productsList: 'Les quatre produits', solutions: 'Pensé pour vos besoins', get: 'Choisissez votre téléchargement', note: 'Les liens pour ordinateur suivent la dernière version vérifiée. Les téléchargements mobiles arrivent bientôt.', platforms: 'Windows · macOS · Linux', specs: {models: 'Modèles', modelsBody: 'modèles dans la liste en direct de la passerelle.', input: 'Entrée la moins chère', inputBody: (unit: string, name: string, usd: string) => `XAF par ${unit} de tokens d’entrée, ${name}. ${usd} USD.`, context: 'Plus long contexte', contextBody: (name: string) => `${name}, en une seule requête.`, apis: 'Compatible avec', apisUnit: 'API', apisBody: 'Les formats de requête OpenAI et Anthropic.', tokens: 'tok'}},
} as const;

// One short block per section of the site, each linking to its own page.
const blocks = {
  en: {
    label: 'The site', title: 'Everything has its own page.', body: 'Six more pages for builders and buyers. Pick one.', more: 'Open',
    description: 'Another is four products: the Another app, an OpenAI- and Anthropic-compatible LLM Gateway, Kombi cloud agents and on-prem model hosting.',
    items: (count: number, price?: string) => [
      ['gateway', 'The LLM Gateway', 'One base URL, two API styles, and a device-grant sign-in. No API key to leak.'],
      ['models', 'Models', `${count} models${price ? `, from ${price} per million output tokens` : ''}.`],
      ['pricing', 'Pricing', 'Every price in XAF, with USD for reference, and how billing works.'],
      ['docs', 'Docs', 'Quickstart, sign-in, errors, limits and the endpoint reference.'],
      ['integrations', 'Integrations', 'OpenCode, MCP, and any OpenAI or Anthropic SDK.'],
      ['download', 'Download', 'Windows, macOS, Linux, Android and iPhone.'],
    ] as const,
  },
  fr: {
    label: 'Le site', title: 'Chaque sujet a sa page.', body: 'Six autres pages pour les développeurs et les acheteurs. Choisissez-en une.', more: 'Ouvrir',
    description: 'Another, ce sont quatre produits : l’app Another, une passerelle LLM compatible OpenAI et Anthropic, les agents cloud Kombi et l’hébergement de modèles sur site.',
    items: (count: number, price?: string) => [
      ['gateway', 'La passerelle LLM', 'Une seule URL de base, deux styles d’API et une connexion par flux d’appareil. Aucune clé d’API à laisser fuiter.'],
      ['models', 'Modèles', `${count} modèles${price ? `, à partir de ${price} le million de tokens de sortie` : ''}.`],
      ['pricing', 'Tarifs', 'Tous les prix en XAF, avec l’USD à titre indicatif, et le fonctionnement de la facturation.'],
      ['docs', 'Docs', 'Démarrage rapide, connexion, erreurs, limites et référence des points d’accès.'],
      ['integrations', 'Intégrations', 'OpenCode, MCP, et tout SDK OpenAI ou Anthropic.'],
      ['download', 'Télécharger', 'Windows, macOS, Linux, Android et iPhone.'],
    ] as const,
  },
} as const;

export const revalidate = 3600;

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '', locale === 'fr' ? 'Another — l’app, la passerelle LLM, Kombi et les modèles sur site' : 'Another — the app, the LLM Gateway, Kombi and on-prem models', blocks[locale].description);
}

export function generateStaticParams() { return [{locale: 'en'}, {locale: 'fr'}]; }
export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params; if (!isLocale(locale)) notFound();
  const t = copy[locale]; const b = blocks[locale]; const sp = t.specs;
  const models = await getModels(); const cheapest = cheapestOutput(models);
  const text = models.filter(model => model.kind === 'text');
  const lowestInput = text.filter(model => model.pricing).sort((x, y) => Number(x.pricing!.input) - Number(y.pricing!.input))[0];
  const longest = [...text].sort((x, y) => y.contextLength - x.contextLength)[0];
  const links = b.items(models.length, cheapest ? xafLabel(locale, perMillionUsd(cheapest)) : undefined);
  return <>
    <Skip locale={locale}/>
    <SiteHeader locale={locale} path=""/>
    <main id="main">
    <section className="hero" aria-labelledby="landing-title"><div className="wrap">
      <div className="g hero-meta"><span className="mono m1">00 / Another</span><span className="mono m2 muted">{t.tag}</span><span className="mono m3 muted">{ui[locale].webApp} · {ui[locale].alpha}</span></div>
      <div className="g"><h1 id="landing-title" className="display">{t.title}</h1></div>
      <div className="g hero-body">
        <div className="lead"><p>{t.body}</p><p>{t.note}</p></div>
        <div className="acts"><OpenAppButton locale={locale}/><ButtonLink {...secondaryButton} icon="down" href={`/${locale}/download`}>{t.get}</ButtonLink><nav className="mono note" aria-label={t.productsList}><ul className="plist">{productIds.map(id => <li key={id}><a href={`/${locale}${products[locale][id].path}`}>{products[locale][id].name}</a></li>)}</ul></nav></div>
      </div>
      <div className="g specrow">
        <div className="spec"><span className="mono muted">A · {sp.models}</span><div className="fig num">{models.length}</div><p>{sp.modelsBody}</p></div>
        {lowestInput?.pricing && <div className="spec"><span className="mono muted">B · {sp.input}</span><div className="fig num">{perMillionPrice(locale, lowestInput.pricing.input).xaf}<sup>XAF</sup></div><p>{sp.inputBody('1M', lowestInput.name, perMillionPrice(locale, lowestInput.pricing.input).usd)}</p></div>}
        {longest && <div className="spec"><span className="mono muted">C · {sp.context}</span><div className="fig num">{tokens(locale, longest.contextLength)}<sup>{sp.tokens}</sup></div><p>{sp.contextBody(longest.name)}</p></div>}
        <div className="spec"><span className="mono muted">D · {sp.apis}</span><div className="fig num">2<sup>{sp.apisUnit}</sup></div><p>{sp.apisBody}</p></div>
      </div>
    </div></section>
    <section id="products" className="sec" aria-labelledby="products-title"><div className="wrap">
      <div className="g sec-head"><span className="mono ix">01</span><span className="mono lb">{t.productsLabel}</span><h2 id="products-title">{t.productsTitle}</h2><p className="nt">{t.productsBody}</p></div>
      <div className="sec-body"><ProductCards locale={locale}/><div className="cta-block"><ButtonLink {...secondaryButton} href={`/${locale}/solutions`}>{t.solutions}</ButtonLink></div></div>
    </div></section>
    <section id="pages" className="sec" aria-labelledby="pages-title"><div className="wrap">
      <div className="g sec-head"><span className="mono ix">02</span><span className="mono lb">{b.label}</span><h2 id="pages-title">{b.title}</h2><p className="nt">{b.body}</p></div>
      <div className="sec-body"><div className="g cards six">{links.map(([slug, title, body], index) => <a key={slug} className="card" href={`/${locale}/${slug}`}>
        <span className="mono muted">0{index + 1}</span><h3>{title}</h3><p>{body}</p><span className="push"/>
        <span className="split"><span>{b.more}</span><span className="btn-cell" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M4 12L12 4M5 4h7v7"/></svg></span></span>
      </a>)}</div></div>
    </div></section>
    </main>
    <SiteFooter locale={locale}/>
    <JsonLd data={{'@context': 'https://schema.org', '@graph': [
      {'@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'Another', url: siteUrl, logo: `${siteUrl}/icon.svg`},
      {'@type': 'WebSite', '@id': `${siteUrl}/#website`, name: 'Another', url: `${siteUrl}/${locale}`, inLanguage: locale, publisher: {'@id': `${siteUrl}/#organization`}},
      {'@type': 'SoftwareApplication', name: 'Another', applicationCategory: 'ProductivityApplication', operatingSystem: 'Windows, macOS, Linux, Android, iOS, Web', url: webAppUrl, description: b.description, publisher: {'@id': `${siteUrl}/#organization`}},
    ]}}/>
  </>;
}
