import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {CodeBlock, responsesCurl, speechCurl, transcriptionCurl} from '../../../components/code';
import Shell from '../../../components/shell';
import {Breadcrumbs, ButtonLink, JsonLd, OpenAppButton, secondaryButton} from '../../../components/ui';
import {ui} from '../../../i18n';
import {modelNotes} from '../../../model-notes';
import {getModel, getModels, perHourPrice, perHourUsd, perMillionCharsPrice, perMillionPrice, perMillionUsd, tokens, usdLabel, workedExample, xafLabel, type Model, type Price} from '../../../models';
import {providerName} from '../../../providers';
import {toXaf} from '../../../xaf';
import {isLocale, locales, pageMetadata, siteUrl, type Locale} from '../../../site';

export const revalidate = 3600;
export const dynamicParams = true;

const copy = {
  en: {titleSuffix: 'pricing, context and API', speech: 'Speech to text', voice: 'Text to speech', text: 'Language model', perMillion: 'per 1M tokens', perHour: 'per hour of audio', effort: (efforts: string) => `Thinking effort: ${efforts}. Send it as`, effortTail: 'in the request.', gateway: 'How to sign in', speechDocs: 'Speech API reference', yes: 'Yes', no: 'No', hf: 'Model card on Hugging Face', facts: 'Facts', unitIn: '1M input tokens', unitCached: '1M cached input tokens', unitOut: '1M output tokens', unitAudio: 'hour of audio', unitChars: '1M characters', perMillionChars: 'per 1M characters', desc: (name: string, price: string, ctx: string) => `${name} on the Another LLM gateway: ${price}, ${ctx} context. Prices, limits and a ready-to-run example.`, descSpeech: (name: string, price: string) => `${name} on the Another LLM gateway: speech to text at ${price}. Price, limits and a ready-to-run example.`, outputWord: 'output', descVoice: (name: string, price: string) => `${name} on the Another LLM gateway: text to speech at ${price}. Price, limits and a ready-to-run example.`},
  fr: {titleSuffix: 'prix, contexte et API', speech: 'Parole en texte', voice: 'Synthèse vocale', text: 'Modèle de langage', perMillion: 'par million de tokens', perHour: 'par heure d’audio', effort: (efforts: string) => `Effort de réflexion : ${efforts}. Envoyez-le avec`, effortTail: 'dans la requête.', gateway: 'Comment se connecter', speechDocs: 'Référence de l’API vocale', yes: 'Oui', no: 'Non', hf: 'Fiche du modèle sur Hugging Face', facts: 'Les faits', unitIn: '1 M de tokens d’entrée', unitCached: '1 M de tokens d’entrée en cache', unitOut: '1 M de tokens de sortie', unitAudio: 'heure d’audio', unitChars: '1 M de caractères', perMillionChars: 'par million de caractères', desc: (name: string, price: string, ctx: string) => `${name} sur la passerelle LLM d’Another : ${price}, contexte de ${ctx}. Prix, limites et un exemple prêt à lancer.`, descSpeech: (name: string, price: string) => `${name} sur la passerelle LLM d’Another : parole en texte à ${price}. Prix, limites et un exemple prêt à lancer.`, outputWord: 'de sortie', descVoice: (name: string, price: string) => `${name} sur la passerelle LLM d’Another : synthèse vocale à ${price}. Prix, limites et un exemple prêt à lancer.`},
};

export async function generateStaticParams() {
  return (await getModels()).map(model => ({model: model.id}));
}

function summary(model: Model, locale: Locale): string {
  return modelNotes[model.id]?.[locale].summary ?? model.description;
}

export async function generateMetadata({params}: {params: Promise<{locale: string; model: string}>}): Promise<Metadata> {
  const {locale, model: id} = await params;
  if (!isLocale(locale)) return {};
  const model = await getModel(id);
  if (!model) return {};
  const t = copy[locale];
  const description = model.kind === 'voice' ? t.descVoice(model.name, model.charactersPerMillion ? `${xafLabel(locale, model.charactersPerMillion)} ${t.perMillionChars} (${usdLabel(locale, model.charactersPerMillion)})` : '-') : model.kind === 'speech'
    ? t.descSpeech(model.name, model.audioPerMillionSeconds ? `${xafLabel(locale, perHourUsd(model.audioPerMillionSeconds))} ${t.perHour} (${usdLabel(locale, perHourUsd(model.audioPerMillionSeconds))})` : '-')
    : t.desc(model.name, model.pricing ? `${xafLabel(locale, perMillionUsd(model.pricing.output))} ${t.outputWord} ${t.perMillion} (${usdLabel(locale, perMillionUsd(model.pricing.output))})` : '-', tokens(locale, model.contextLength));
  return pageMetadata(locale, `/models/${model.id}`, `${model.name} — ${t.titleSuffix}`, description);
}

function Fact({term, children}: {term: string; children: React.ReactNode}) {
  return <><dt className="mono">{term}</dt><dd>{children}</dd></>;
}

type Fig = {label: string; text?: string; price?: Price; unit: string};

export default async function Page({params}: {params: Promise<{locale: string; model: string}>}) {
  const {locale, model: id} = await params;
  if (!isLocale(locale)) notFound();
  const models = await getModels();
  const model = models.find(m => m.id === id);
  if (!model) notFound();
  const t = copy[locale];
  const m = ui[locale].model;
  const note = modelNotes[model.id]?.[locale];
  const provider = note?.provider;
  const speech = model.kind === 'speech';
  const voice = model.kind === 'voice';
  const kindLabel = voice ? t.voice : speech ? t.speech : t.text;
  const related = models.filter(other => other.id !== model.id && other.kind === model.kind).slice(0, 4);
  const example = !speech && !voice && model.pricing ? workedExample(model.pricing) : null;
  const xaf = (usd: {toString(): string}) => toXaf(usd.toString()).toFixed(2);
  const offers: {unitText: string; price: string}[] = voice
    ? model.charactersPerMillion ? [{unitText: t.unitChars, price: xaf(model.charactersPerMillion)}] : []
    : speech
    ? model.audioPerMillionSeconds ? [{unitText: t.unitAudio, price: xaf(perHourUsd(model.audioPerMillionSeconds))}] : []
    : model.pricing ? [{unitText: t.unitIn, price: xaf(perMillionUsd(model.pricing.input))}, {unitText: t.unitCached, price: xaf(perMillionUsd(model.pricing.cachedInput))}, {unitText: t.unitOut, price: xaf(perMillionUsd(model.pricing.output))}] : [];
  const figs: Fig[] = voice ? [model.charactersPerMillion ? {label: ui[locale].table.price, price: perMillionCharsPrice(locale, model.charactersPerMillion), unit: `XAF ${t.perMillionChars}`} : {label: ui[locale].table.price, text: ui[locale].table.noPrice, unit: kindLabel}]
    : speech ? [model.audioPerMillionSeconds ? {label: ui[locale].table.audio, price: perHourPrice(locale, model.audioPerMillionSeconds), unit: `XAF ${t.perHour}`} : {label: ui[locale].table.audio, text: ui[locale].table.noPrice, unit: kindLabel}]
    : model.pricing ? [
      {label: ui[locale].table.context, text: tokens(locale, model.contextLength), unit: ui[locale].table.tokensUnit},
      {label: ui[locale].table.input, price: perMillionPrice(locale, model.pricing.input), unit: `XAF ${t.perMillion}`},
      {label: ui[locale].table.cached, price: perMillionPrice(locale, model.pricing.cachedInput), unit: `XAF ${t.perMillion}`},
      {label: ui[locale].table.output, price: perMillionPrice(locale, model.pricing.output), unit: `XAF ${t.perMillion}`},
    ] : [{label: ui[locale].table.context, text: tokens(locale, model.contextLength), unit: ui[locale].table.tokensUnit}, {label: ui[locale].table.price, text: ui[locale].table.noPrice, unit: kindLabel}];
  return <Shell locale={locale} path={`/models/${model.id}`}>
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.models, path: '/models'}, {name: model.name, path: `/models/${model.id}`}]}/>
    <div className="sec-body"><article className="ds" aria-labelledby="ds-title">
      <div className="ds-top mono"><span>{m.datasheet} · {kindLabel}</span><span>{ui[locale].nav.gateway} · {ui[locale].alpha}</span></div>
      <div className="g ds-hero">
        <h1 id="ds-title">{model.name}</h1>
        <p className="abs">{summary(model, locale)}</p>
        <div className="acts"><OpenAppButton locale={locale}/><ButtonLink {...secondaryButton} icon="index" index={String(models.length).padStart(2, '0')} href={`/${locale}/models`}>{m.back}</ButtonLink></div>
      </div>
      <div className="figs" data-count={figs.length} role="list">{figs.map(fig => <div key={fig.label} role="listitem" className={figs.length === 1 ? 'only' : undefined}>
        <span className="mono muted">{fig.label}</span>
        {fig.price ? <div className="fig num">{fig.price.xaf}</div> : <div className={`fig num${fig.text === ui[locale].table.noPrice ? ' txt' : ''}`}>{fig.text}</div>}
        <span className="mono unit">{fig.unit}</span>
        {fig.price && <span className="mono usd">{fig.price.usd} USD</span>}
      </div>)}</div>
      <p className="mt-note">{ui[locale].updated}</p>
      <div className="g ds-cols">
        <div className="facts">
          <h2 className="mono">{m.specification}</h2>
          <dl>
            <Fact term={m.id}><code className="mono nocase">{model.id}</code></Fact>
            {!speech && !voice && <Fact term={m.context}>{tokens(locale, model.contextLength)}</Fact>}
            {!speech && !voice && model.maxOutputTokens > 0 && <Fact term={m.maxOutput}>{tokens(locale, model.maxOutputTokens)}</Fact>}
            {model.inputModalities.length > 0 && <Fact term={m.inputs}>{model.inputModalities.map(x => ui[locale].modalities[x] ?? x).join(', ')}</Fact>}
            {voice && model.outputModalities.length > 0 && <Fact term={m.outputs}>{model.outputModalities.map(x => ui[locale].modalities[x] ?? x).join(', ')}</Fact>}
            {!speech && !voice && <Fact term={m.reasoning}>{model.reasoning ? (model.reasoning.mandatory ? m.reasoningAlways : `${m.reasoningOptional}: ${model.reasoning.efforts.join(', ')}`) : m.reasoningNone}</Fact>}
            {model.parameters.length > 0 && <Fact term={m.parameters}>{model.parameters.join(', ')}</Fact>}
            <Fact term={m.license}>{model.openWeight ? m.openWeight : m.closedWeight}{model.huggingFaceId && <> · <a href={`https://huggingface.co/${model.huggingFaceId}`} rel="noopener">{t.hf}</a></>}</Fact>
            {provider && <Fact term={m.provider}>{providerName(provider, locale)} · <Link href={`/${locale}/providers`}>{m.providerLink}</Link></Fact>}
          </dl>
        </div>
        <div className="ds-call">
          <h2 className="mono">{m.tryIt}</h2>
          <p>{voice ? m.voiceBody : speech ? m.speechBody : m.tryItBody} <Link href={`/${locale}/gateway#sign-in`}>{t.gateway}</Link>{voice && <> · <Link href={`/${locale}/docs/api/audio-speech`}>{t.speechDocs}</Link></>}</p>
          <CodeBlock code={voice ? speechCurl(model.id) : speech ? transcriptionCurl(model.id) : responsesCurl(model.id)} label={voice ? 'curl · POST /audio/speech' : speech ? 'curl · POST /audio/transcriptions' : 'curl · POST /responses'} locale={locale}/>
          {model.reasoning && model.reasoning.efforts.length > 0 && <p className="eff">{t.effort(model.reasoning.efforts.join(', '))} <code className="mono nocase">{`"reasoning": {"effort": "${model.reasoning.defaultEffort ?? model.reasoning.efforts[0]}"}`}</code> {t.effortTail}</p>}
        </div>
        {example && <div className="calc"><span className="mono muted">{m.example}</span><span className="what num">{m.exampleBody}</span><b className="num">{xafLabel(locale, example)}<small className="mono usd">{usdLabel(locale, example)}</small></b></div>}
      </div>
    </article></div>
    {note && <section className="sec" aria-labelledby="best-for"><h2 id="best-for" className="h2">{m.bestFor}</h2><ul className="bar-list">{note.bestFor.map(item => <li key={item}>{item}</li>)}</ul></section>}
    {related.length > 0 && <section className="sec" aria-labelledby="related"><h2 id="related" className="h2">{m.related}</h2><ul className="chips">{related.map(other => <li key={other.id}><Link href={`/${locale}/models/${other.id}`}>{other.name}</Link></li>)}</ul></section>}
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'Product', name: model.name, description: summary(model, locale), sku: model.id, category: kindLabel, brand: {'@type': 'Brand', name: 'Another'}, url: `${siteUrl}/${locale}/models/${model.id}`,
      ...(offers.length > 0 && {offers: offers.map(offer => ({'@type': 'Offer', priceCurrency: 'XAF', price: offer.price, url: `${siteUrl}/${locale}/models/${model.id}`, priceSpecification: {'@type': 'UnitPriceSpecification', priceCurrency: 'XAF', price: offer.price, unitText: offer.unitText}}))})}}/>
  </Shell>;
}
