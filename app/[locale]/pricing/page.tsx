import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import {Breadcrumbs, ButtonLink, JsonLd, OpenAppButton, PageIntro, secondaryButton} from '../../components/ui';
import {ui} from '../../i18n';
import {cacheWriteUsd, getModels, perHourPrice, perHourUsd, perMillionCharsPrice, perMillionPrice, perMillionUsd, type Model, type Price} from '../../models';
import {providerName} from '../../providers';
import {modelNotes} from '../../model-notes';
import {isLocale, locales, pageMetadata, siteUrl, type Locale} from '../../site';
import {toXaf, xafPerUsd} from '../../xaf';

export const revalidate = 3600;

const copy = {
  en: {
    title: 'Pricing in XAF', eyebrow: 'Pricing',
    lead: 'Every price of the Another gateway in XAF, the franc of CEMAC, with the USD price beside it for reference. You pay for what you use, per request.',
    description: 'Prices of the Another LLM gateway in XAF for CEMAC: language models per million tokens, speech to text per hour of audio, text to speech per million characters. USD shown for reference.',
    models: 'See the models', docs: 'Read the docs',
    text: 'Language models', textUnit: 'XAF per 1M tokens', speech: 'Speech to text', speechUnit: 'XAF per hour of audio', voice: 'Text to speech', voiceUnit: 'XAF per 1M characters', voiceBody: 'Text is billed by the character of input, counted once. A call takes up to 4,096 characters.',
    model: 'Model', input: 'Input', cached: 'Cached input', cacheWrite: 'Cache write', output: 'Output', audio: 'Audio', provider: 'Provider', noPrice: 'Not priced yet',
    howTitle: 'How billing works',
    how: [
      'Usage is metered per request: input, cached input, cache writes and output tokens for a language model, the seconds of audio for a speech-to-text model, the characters of input text for a text-to-speech model.',
      'The unit price is the price in the table, per million tokens, per hour of audio or per million characters. A token or a second is counted once and charged once.',
      'A cache write costs 1.25 times the input price of the same model. A cached read is charged at the cached input price.',
      'Audio is billed by the second, rounded up.',
      `Prices are set in XAF for CEMAC. The USD figure is for reference: XAF = USD × ${xafPerUsd}, rounded half to even to two decimals.`,
      'Every call is charged to your Another account balance.',
    ],
    note: 'Prices follow the gateway’s live model list and may change; this page reads the list at most once an hour.',
  },
  fr: {
    title: 'Tarifs en XAF', eyebrow: 'Tarifs',
    lead: 'Tous les prix de la passerelle Another en XAF, le franc de la CEMAC, avec le prix en USD à côté, à titre indicatif. Vous payez ce que vous utilisez, par requête.',
    description: 'Les tarifs de la passerelle LLM d’Another en XAF pour la CEMAC : modèles de langage par million de tokens, parole en texte par heure d’audio, synthèse vocale par million de caractères. USD indiqué à titre de référence.',
    models: 'Voir les modèles', docs: 'Lire la documentation',
    text: 'Modèles de langage', textUnit: 'XAF par million de tokens', speech: 'Parole en texte', speechUnit: 'XAF par heure d’audio', voice: 'Synthèse vocale', voiceUnit: 'XAF par million de caractères', voiceBody: 'Le texte est facturé au caractère d’entrée, compté une fois. Un appel accepte jusqu’à 4 096 caractères.',
    model: 'Modèle', input: 'Entrée', cached: 'Entrée en cache', cacheWrite: 'Écriture en cache', output: 'Sortie', audio: 'Audio', provider: 'Fournisseur', noPrice: 'Pas encore de prix',
    howTitle: 'Comment fonctionne la facturation',
    how: [
      'L’usage est mesuré par requête : les tokens d’entrée, d’entrée en cache, d’écriture en cache et de sortie pour un modèle de langage, les secondes d’audio pour un modèle de parole en texte, les caractères du texte d’entrée pour un modèle de synthèse vocale.',
      'Le prix unitaire est celui du tableau, par million de tokens, par heure d’audio ou par million de caractères. Un token ou une seconde est compté une fois et facturé une fois.',
      'Une écriture en cache coûte 1,25 fois le prix d’entrée du même modèle. Une lecture en cache est facturée au prix de l’entrée en cache.',
      'L’audio est facturé à la seconde, arrondie au-dessus.',
      `Les prix sont fixés en XAF pour la CEMAC. Le montant en USD est indicatif : XAF = USD × ${xafPerUsd.replace('.', ',')}, arrondi à la moitié paire, à deux décimales.`,
      'Chaque appel est débité de votre solde Another.',
    ],
    note: 'Les prix suivent la liste en direct de la passerelle et peuvent changer ; cette page lit la liste au plus une fois par heure.',
  },
} as const;

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/pricing', copy[locale].title, copy[locale].description);
}

/** A price cell: the XAF figure first, the USD figure small under it. */
function Cell({price}: {price: Price}) {
  return <td className="num"><b>{price.xaf}</b><small className="mono usd">{price.usd} USD</small></td>;
}

function ModelName({model, locale}: {model: Model; locale: Locale}) {
  const note = modelNotes[model.id]?.[locale];
  return <th scope="row"><Link href={`/${locale}/models/${model.id}`}>{model.name}</Link>{note && <small className="mono prov">{providerName(note.provider, locale)}</small>}</th>;
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  const models = await getModels();
  const text = models.filter(m => m.kind === 'text' && m.pricing);
  const speech = models.filter(m => m.kind === 'speech' && m.audioPerMillionSeconds);
  const voice = models.filter(m => m.kind === 'voice');
  const offer = (name: string, usd: {toString(): string}, unitText: string) => ({'@type': 'Offer', name, priceCurrency: 'XAF', price: toXaf(usd.toString()).toFixed(2), priceSpecification: {'@type': 'UnitPriceSpecification', priceCurrency: 'XAF', price: toXaf(usd.toString()).toFixed(2), unitText}});
  const products = [
    ...text.map(m => ({'@type': 'Product', name: m.name, sku: m.id, url: `${siteUrl}/${locale}/models/${m.id}`, offers: [offer('input', perMillionUsd(m.pricing!.input), '1M input tokens'), offer('cached input', perMillionUsd(m.pricing!.cachedInput), '1M cached input tokens'), offer('cache write', perMillionUsd(cacheWriteUsd(m.pricing!.input)), '1M cache write tokens'), offer('output', perMillionUsd(m.pricing!.output), '1M output tokens')]})),
    ...voice.filter(m => m.charactersPerMillion).map(m => ({'@type': 'Product', name: m.name, sku: m.id, url: `${siteUrl}/${locale}/models/${m.id}`, offers: [offer('characters', m.charactersPerMillion!, '1M characters')]})),
    ...speech.map(m => ({'@type': 'Product', name: m.name, sku: m.id, url: `${siteUrl}/${locale}/models/${m.id}`, offers: [offer('audio', perHourUsd(m.audioPerMillionSeconds!), 'hour of audio')]})),
  ];
  return <Shell locale={locale} path="/pricing">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.pricing, path: '/pricing'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
      <OpenAppButton locale={locale}/>
      <ButtonLink {...secondaryButton} href={`/${locale}/models`}>{t.models}</ButtonLink>
      <ButtonLink {...secondaryButton} href={`/${locale}/docs`}>{t.docs}</ButtonLink>
    </PageIntro>
    <article className="prose">
      <h2 id="text">{t.text} <span className="mono muted unit-h">{t.textUnit}</span></h2>
      <div className="wide tablewrap"><table>
        <thead><tr><th scope="col">{t.model}</th><th scope="col">{t.input}</th><th scope="col">{t.cached}</th><th scope="col">{t.cacheWrite}</th><th scope="col">{t.output}</th></tr></thead>
        <tbody>{text.map(m => <tr key={m.id}>
          <ModelName model={m} locale={locale}/>
          <Cell price={perMillionPrice(locale, m.pricing!.input)}/>
          <Cell price={perMillionPrice(locale, m.pricing!.cachedInput)}/>
          <Cell price={perMillionPrice(locale, cacheWriteUsd(m.pricing!.input))}/>
          <Cell price={perMillionPrice(locale, m.pricing!.output)}/>
        </tr>)}</tbody>
      </table></div>
      <h2 id="speech">{t.speech} <span className="mono muted unit-h">{t.speechUnit}</span></h2>
      <div className="wide tablewrap"><table>
        <thead><tr><th scope="col">{t.model}</th><th scope="col">{t.audio}</th></tr></thead>
        <tbody>{speech.map(m => <tr key={m.id}><ModelName model={m} locale={locale}/><Cell price={perHourPrice(locale, m.audioPerMillionSeconds!)}/></tr>)}</tbody>
      </table></div>
      {voice.length > 0 && <>
        <h2 id="voice">{t.voice} <span className="mono muted unit-h">{t.voiceUnit}</span></h2>
        <div className="wide tablewrap"><table>
          <thead><tr><th scope="col">{t.model}</th><th scope="col">{ui[locale].table.price}</th></tr></thead>
          <tbody>{voice.map(m => <tr key={m.id}><ModelName model={m} locale={locale}/>{m.charactersPerMillion ? <Cell price={perMillionCharsPrice(locale, m.charactersPerMillion)}/> : <td>{t.noPrice}</td>}</tr>)}</tbody>
        </table></div>
        <p>{t.voiceBody}</p>
      </>}
      <h2 id="billing">{t.howTitle}</h2>
      <ul>{t.how.map(line => <li key={line}>{line}</li>)}</ul>
      <p className="mt-note">{t.note}</p>
    </article>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'ItemList', name: t.title, itemListElement: products.map((product, index) => ({'@type': 'ListItem', position: index + 1, item: product}))}}/>
  </Shell>;
}
