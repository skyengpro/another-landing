import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import DownloadPicker from '../download-picker';
import {Skip} from '../components/skip';
import SiteFooter from '../components/site-footer';
import SiteHeader from '../components/site-header';
import {JsonLd, OpenAppButton, ButtonLink, secondaryButton} from '../components/ui';
import {ui} from '../i18n';
import {cheapestOutput, getModels, perMillion, perMillionFigure, tokens} from '../models';
import {isLocale, pageMetadata, siteUrl, webAppUrl} from '../site';

const copy = {
  en: {tag: 'A quieter place for big thoughts', title: 'Make room for what matters.', body: 'Another gives your conversations a calm, focused home — on every device you use.', get: 'Choose your download', mobile: 'Mobile', desktop: 'Desktop', note: 'Desktop links follow the latest verified release. Mobile downloads are coming soon.', lang: 'Français', nav: 'Download Another', ritual: 'Made for the thought between everything else', ritualBody: 'A composed desktop experience that keeps the conversation, not the chrome, in focus.', featureOne: 'A clear canvas', featureOneBody: 'Space to think, write, and return without competing for your attention.', featureTwo: 'Your conversations, held close', featureTwoBody: 'Pick up a thread where you left it, across the devices you use.', featureThree: 'Deliberately quiet', featureThreeBody: 'A visual system tuned for long, unhurried sessions.', closing: 'Begin with a little more room.', by: 'Another, by design', principles: 'Another principles', take: 'Take Another with you', takeBody: 'One familiar place, wherever your thoughts find you.', platforms: 'Windows · macOS · Linux', specs: {models: 'Models', modelsBody: 'models in the gateway’s live list.', input: 'Lowest input', inputBody: (unit: string, name: string) => `USD per ${unit} input tokens, ${name}.`, context: 'Longest context', contextBody: (name: string) => `${name}, in a single request.`, apis: 'Compatible with', apisUnit: 'APIs', apisBody: 'OpenAI and Anthropic request formats.', tokens: 'tok'}},
  fr: {tag: 'Un espace calme pour les grandes idées', title: 'Faites de la place pour l’essentiel.', body: 'Another donne à vos conversations un espace calme et concentré — sur tous vos appareils.', get: 'Choisissez votre téléchargement', mobile: 'Mobile', desktop: 'Ordinateur', note: 'Les liens pour ordinateur suivent la dernière version vérifiée. Les téléchargements mobiles arrivent bientôt.', lang: 'English', nav: 'Télécharger Another', ritual: 'Conçu pour la pensée entre tout le reste', ritualBody: 'Une expérience de bureau composée qui garde la conversation — et non l’interface — au centre.', featureOne: 'Un espace clair', featureOneBody: 'De la place pour penser, écrire et revenir sans rivaliser pour votre attention.', featureTwo: 'Vos conversations, tout près', featureTwoBody: 'Reprenez un fil là où vous l’avez laissé, sur les appareils que vous utilisez.', featureThree: 'Volontairement calme', featureThreeBody: 'Un système visuel pensé pour des sessions longues et posées.', closing: 'Commencez avec un peu plus d’espace.', by: 'Another, par conception', principles: 'Les principes d’Another', take: 'Emportez Another avec vous', takeBody: 'Un seul endroit familier, où que vos pensées vous trouvent.', platforms: 'Windows · macOS · Linux', specs: {models: 'Modèles', modelsBody: 'modèles dans la liste en direct de la passerelle.', input: 'Entrée la moins chère', inputBody: (unit: string, name: string) => `USD par ${unit} de tokens d’entrée, ${name}.`, context: 'Plus long contexte', contextBody: (name: string) => `${name}, en une seule requête.`, apis: 'Compatible avec', apisUnit: 'API', apisBody: 'Les formats de requête OpenAI et Anthropic.', tokens: 'tok'}},
} as const;

const builders = {
  en: {label: 'For builders', title: 'Use the models behind Another, in your own tools.', body: 'The same gateway that powers the app speaks the OpenAI and Anthropic APIs. Sign in as yourself, with no API key to leak.', gateway: 'The LLM Gateway', gatewayBody: 'One base URL, two API styles, and a device-grant sign-in.', models: 'Models and prices', modelsBody: (count: number, price?: string) => `${count} models${price ? `, from ${price} per million output tokens` : ''}.`, integrations: 'Integrations', integrationsBody: 'OpenCode, MCP, and any OpenAI or Anthropic SDK.', more: 'Read more', description: 'Another is a calm place to think, on every device, with an OpenAI- and Anthropic-compatible LLM gateway for your own tools.'},
  fr: {label: 'Pour les développeurs', title: 'Utilisez les modèles d’Another dans vos propres outils.', body: 'La passerelle qui alimente l’app parle les API OpenAI et Anthropic. Connectez-vous en votre nom, sans clé d’API à laisser fuiter.', gateway: 'La passerelle LLM', gatewayBody: 'Une seule URL de base, deux styles d’API et une connexion par flux d’appareil.', models: 'Modèles et prix', modelsBody: (count: number, price?: string) => `${count} modèles${price ? `, à partir de ${price} le million de tokens de sortie` : ''}.`, integrations: 'Intégrations', integrationsBody: 'OpenCode, MCP, et tout SDK OpenAI ou Anthropic.', more: 'En savoir plus', description: 'Another est un endroit calme pour penser, sur tous vos appareils, avec une passerelle LLM compatible OpenAI et Anthropic pour vos propres outils.'},
} as const;

export const revalidate = 3600;

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '', 'Another — a calm place to think, and an LLM gateway', builders[locale].description);
}

export function generateStaticParams() { return [{locale: 'en'}, {locale: 'fr'}]; }
export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params; if (!isLocale(locale)) notFound();
  const t = copy[locale]; const b = builders[locale]; const sp = t.specs;
  const models = await getModels(); const cheapest = cheapestOutput(models);
  const text = models.filter(model => model.kind === 'text');
  const lowestInput = text.filter(model => model.pricing).sort((x, y) => Number(x.pricing!.input) - Number(y.pricing!.input))[0];
  const longest = [...text].sort((x, y) => y.contextLength - x.contextLength)[0];
  const features = [[t.featureOne, t.featureOneBody, 'canvas'], [t.featureTwo, t.featureTwoBody, 'thread'], [t.featureThree, t.featureThreeBody, 'calm']] as const;
  const links = [[b.gateway, b.gatewayBody, 'gateway'], [b.models, b.modelsBody(models.length, cheapest ? perMillion(locale, cheapest) : undefined), 'models'], [b.integrations, b.integrationsBody, 'integrations']];
  return <>
    <Skip locale={locale}/>
    <SiteHeader locale={locale} path=""/>
    <main id="main">
    <section className="hero" aria-labelledby="landing-title"><div className="wrap">
      <div className="g hero-meta"><span className="mono m1">00 / Another</span><span className="mono m2 muted">{t.tag}</span><span className="mono m3 muted">{ui[locale].webApp} · {ui[locale].alpha}</span></div>
      <div className="g"><h1 id="landing-title" className="display">{t.title}</h1></div>
      <div className="g hero-body">
        <div className="lead"><p>{t.body}</p><p>{t.note}</p></div>
        <div className="acts"><OpenAppButton locale={locale}/><ButtonLink {...secondaryButton} icon="down" href="#downloads">{t.get}</ButtonLink><span className="mono note">{t.platforms}</span></div>
      </div>
      <div className="g specrow">
        <div className="spec"><span className="mono muted">A · {sp.models}</span><div className="fig num">{models.length}</div><p>{sp.modelsBody}</p></div>
        {lowestInput?.pricing && <div className="spec"><span className="mono muted">B · {sp.input}</span><div className="fig num"><span className="d">$</span>{perMillionFigure(locale, lowestInput.pricing.input)}</div><p>{sp.inputBody('1M', lowestInput.name)}</p></div>}
        {longest && <div className="spec"><span className="mono muted">C · {sp.context}</span><div className="fig num">{tokens(locale, longest.contextLength)}<sup>{sp.tokens}</sup></div><p>{sp.contextBody(longest.name)}</p></div>}
        <div className="spec"><span className="mono muted">D · {sp.apis}</span><div className="fig num">2<sup>{sp.apisUnit}</sup></div><p>{sp.apisBody}</p></div>
      </div>
    </div></section>
    <section className="sec" aria-labelledby="ritual-title"><div className="wrap">
      <div className="g sec-head"><span className="mono ix">01</span><span className="mono lb">{t.by}</span><h2 id="ritual-title">{t.ritual}</h2><p className="nt">{t.ritualBody}</p></div>
      <div className="sec-body"><div className="g cards" role="list" aria-label={t.principles}>{features.map(([title, body, kind], index) => <article className="card" role="listitem" key={title}>
        <span className="mono muted">0{index + 1}</span>
        <div className={`glyph ${kind}`} aria-hidden="true"><i/><i/><i/></div>
        <h3>{title}</h3><p>{body}</p><span className="push"/>
      </article>)}</div></div>
    </div></section>
    <section id="builders" className="sec" aria-labelledby="builders-title"><div className="wrap">
      <div className="g sec-head"><span className="mono ix">02</span><span className="mono lb">{b.label}</span><h2 id="builders-title">{b.title}</h2><p className="nt">{b.body}</p></div>
      <div className="sec-body"><div className="g cards">{links.map(([title, body, slug], index) => <a key={slug} className="card" href={`/${locale}/${slug}`}>
        <span className="mono muted">0{index + 1}</span><h3>{title}</h3><p>{body}</p><span className="push"/>
        <span className="split"><span>{b.more}</span><span className="btn-cell" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M4 12L12 4M5 4h7v7"/></svg></span></span>
      </a>)}</div></div>
    </div></section>
    <section id="downloads" className="sec" aria-labelledby="downloads-title"><div className="wrap">
      <div className="g sec-head"><span className="mono ix">03</span><span className="mono lb">{t.take}</span><h2 id="downloads-title">{t.closing}</h2><p className="nt">{t.takeBody}</p></div>
      <div className="sec-body"><DownloadPicker locale={locale} labels={{mobile: t.mobile, desktop: t.desktop, note: t.note}}/></div>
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
