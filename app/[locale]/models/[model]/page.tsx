import type {Metadata} from 'next';
import Decimal from 'decimal.js';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {CodeBlock, responsesCurl, transcriptionCurl} from '../../../components/code';
import Shell from '../../../components/shell';
import {Breadcrumbs, JsonLd, OpenAppButton, PageIntro, card, ink, muted, secondaryButton} from '../../../components/ui';
import {ui} from '../../../i18n';
import {modelNotes} from '../../../model-notes';
import {getModel, getModels, perHour, perMillion, tokens, type Model} from '../../../models';
import {isLocale, locales, pageMetadata, siteUrl, type Locale} from '../../../site';

export const revalidate = 3600;
export const dynamicParams = true;

const copy = {
  en: {titleSuffix: 'pricing, context and API', speech: 'Speech to text', voice: 'Text to speech', text: 'Language model', perMillion: 'per 1M tokens', perHour: 'per hour of audio', effort: (efforts: string) => `Thinking effort: ${efforts}. Send it as`, effortTail: 'in the request.', gateway: 'How to sign in', yes: 'Yes', no: 'No', hf: 'Model card on Hugging Face', facts: 'Facts', unitIn: '1M input tokens', unitCached: '1M cached input tokens', unitOut: '1M output tokens', unitAudio: 'hour of audio', desc: (name: string, price: string, ctx: string) => `${name} on the Another LLM gateway: ${price}, ${ctx} context. Prices, limits and a ready-to-run example.`, descSpeech: (name: string, price: string) => `${name} on the Another LLM gateway: speech to text at ${price}. Price, limits and a ready-to-run example.`, outputWord: 'output', descVoice: (name: string) => `${name} on the Another LLM gateway: a text-to-speech model, not priced yet. Facts and status of its API.`},
  fr: {titleSuffix: 'prix, contexte et API', speech: 'Parole en texte', voice: 'Synthèse vocale', text: 'Modèle de langage', perMillion: 'par million de tokens', perHour: 'par heure d’audio', effort: (efforts: string) => `Effort de réflexion : ${efforts}. Envoyez-le avec`, effortTail: 'dans la requête.', gateway: 'Comment se connecter', yes: 'Oui', no: 'Non', hf: 'Fiche du modèle sur Hugging Face', facts: 'Les faits', unitIn: '1 M de tokens d’entrée', unitCached: '1 M de tokens d’entrée en cache', unitOut: '1 M de tokens de sortie', unitAudio: 'heure d’audio', desc: (name: string, price: string, ctx: string) => `${name} sur la passerelle LLM d’Another : ${price}, contexte de ${ctx}. Prix, limites et un exemple prêt à lancer.`, descSpeech: (name: string, price: string) => `${name} sur la passerelle LLM d’Another : parole en texte à ${price}. Prix, limites et un exemple prêt à lancer.`, outputWord: 'de sortie', descVoice: (name: string) => `${name} sur la passerelle LLM d’Another : un modèle de synthèse vocale, sans prix pour l’instant. Les faits et l’état de son API.`},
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
  const description = model.kind === 'voice' ? t.descVoice(model.name) : model.kind === 'speech'
    ? t.descSpeech(model.name, model.audioPerMillionSeconds ? `${perHour(locale, model.audioPerMillionSeconds)} ${t.perHour}` : '-')
    : t.desc(model.name, model.pricing ? `${perMillion(locale, model.pricing.output)} ${t.outputWord} ${t.perMillion}` : '-', tokens(locale, model.contextLength));
  return pageMetadata(locale, `/models/${model.id}`, `${model.name} — ${t.titleSuffix}`, description);
}

function Fact({term, children}: {term: string; children: React.ReactNode}) {
  return <div className="grid gap-1 border-b border-[#e6ecdf] px-5 py-3.5 last:border-0 dark:border-[#243024] sm:grid-cols-[200px_1fr] sm:gap-4"><dt className={`text-[.84rem] font-bold ${muted}`}>{term}</dt><dd className={`m-0 font-semibold ${ink}`}>{children}</dd></div>;
}

export default async function Page({params}: {params: Promise<{locale: string; model: string}>}) {
  const {locale, model: id} = await params;
  if (!isLocale(locale)) notFound();
  const models = await getModels();
  const model = models.find(m => m.id === id);
  if (!model) notFound();
  const t = copy[locale];
  const m = ui[locale].model;
  const note = modelNotes[model.id]?.[locale];
  const hosting = note?.hosting;
  const speech = model.kind === 'speech';
  const voice = model.kind === 'voice';
  const kindLabel = voice ? t.voice : speech ? t.speech : t.text;
  const related = models.filter(other => other.id !== model.id && other.kind === model.kind).slice(0, 4);
  const price = (label: string, perToken: string) => <div className="rounded-2xl bg-[#e6ecdf] p-4 dark:bg-[#202b20]"><dt className={`text-[.78rem] font-bold ${muted}`}>{label}</dt><dd className={`m-0 mt-1 text-[1.5rem] font-extrabold tracking-[-.04em] ${ink}`}>{perMillion(locale, perToken)}</dd></div>;
  const million = (perToken: string) => new Decimal(perToken).times(1_000_000).toSignificantDigits(6).toString();
  const offers: {unitText: string; price: string}[] = voice ? [] : speech
    ? model.audioPerMillionSeconds ? [{unitText: t.unitAudio, price: new Decimal(model.audioPerMillionSeconds).times(3600).dividedBy(1_000_000).toSignificantDigits(6).toString()}] : []
    : model.pricing ? [{unitText: t.unitIn, price: million(model.pricing.input)}, {unitText: t.unitCached, price: million(model.pricing.cachedInput)}, {unitText: t.unitOut, price: million(model.pricing.output)}] : [];
  return <Shell locale={locale} path={`/models/${model.id}`}>
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.models, path: '/models'}, {name: model.name, path: `/models/${model.id}`}]}/>
    <PageIntro eyebrow={kindLabel} title={model.name} lead={summary(model, locale)}>
      <OpenAppButton locale={locale}/>
      <Link className={secondaryButton} href={`/${locale}/models`}>{m.back}</Link>
    </PageIntro>
    <div className="mx-auto mt-10 grid max-w-[860px] grid-cols-[minmax(0,1fr)] gap-12">
      <section aria-labelledby="facts"><h2 id="facts" className={`mb-4 mt-0 text-[1.7rem] font-extrabold tracking-[-.045em] ${ink}`}>{t.facts}</h2>
        <dl className={`${card} m-0 overflow-hidden`}>
          <Fact term={m.id}><code className="font-mono text-[.92em]">{model.id}</code></Fact>
          {!speech && !voice && <Fact term={m.context}>{tokens(locale, model.contextLength)}</Fact>}
          {!speech && !voice && model.maxOutputTokens > 0 && <Fact term={m.maxOutput}>{tokens(locale, model.maxOutputTokens)}</Fact>}
          {model.inputModalities.length > 0 && <Fact term={m.inputs}>{model.inputModalities.map(x => ui[locale].modalities[x] ?? x).join(', ')}</Fact>}
          {voice && model.outputModalities.length > 0 && <Fact term={m.outputs}>{model.outputModalities.map(x => ui[locale].modalities[x] ?? x).join(', ')}</Fact>}
          {!speech && !voice && <Fact term={m.reasoning}>{model.reasoning ? (model.reasoning.mandatory ? m.reasoningAlways : `${m.reasoningOptional}: ${model.reasoning.efforts.join(', ')}`) : m.reasoningNone}</Fact>}
          {model.parameters.length > 0 && <Fact term={m.parameters}>{model.parameters.join(', ')}</Fact>}
          <Fact term={m.license}>{model.openWeight ? m.openWeight : m.closedWeight}{model.huggingFaceId && <> · <a className="text-[#345f36] underline dark:text-[#9fd59c]" href={`https://huggingface.co/${model.huggingFaceId}`} rel="noopener">{t.hf}</a></>}</Fact>
          {hosting && <Fact term={m.hosting}>{hosting === 'partner' ? m.partner : m.another}</Fact>}
        </dl>
      </section>
      <section aria-labelledby="pricing"><h2 id="pricing" className={`mb-4 mt-0 text-[1.7rem] font-extrabold tracking-[-.045em] ${ink}`}>{m.pricing}</h2>
        {voice ? <p className={muted}>{ui[locale].table.noPrice}</p> : speech
          ? model.audioPerMillionSeconds ? <dl className="m-0 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-[#e6ecdf] p-4 dark:bg-[#202b20]"><dt className={`text-[.78rem] font-bold ${muted}`}>{ui[locale].table.audio} · {t.perHour}</dt><dd className={`m-0 mt-1 text-[1.5rem] font-extrabold tracking-[-.04em] ${ink}`}>{perHour(locale, model.audioPerMillionSeconds)}</dd></div></dl> : <p className={muted}>{ui[locale].table.noPrice}</p>
          : model.pricing ? <dl className="m-0 grid gap-3 sm:grid-cols-3">{price(`${ui[locale].table.input} · ${t.perMillion}`, model.pricing.input)}{price(`${ui[locale].table.cached} · ${t.perMillion}`, model.pricing.cachedInput)}{price(`${ui[locale].table.output} · ${t.perMillion}`, model.pricing.output)}</dl> : <p className={muted}>{ui[locale].table.noPrice}</p>}
        {!voice && <p className={`mb-0 mt-3 text-[.84rem] ${muted}`}>{ui[locale].updated}</p>}
      </section>
      {note && <section aria-labelledby="best-for"><h2 id="best-for" className={`mb-4 mt-0 text-[1.7rem] font-extrabold tracking-[-.045em] ${ink}`}>{m.bestFor}</h2><ul className={`m-0 grid list-disc gap-2 pl-6 leading-[1.6] ${muted}`}>{note.bestFor.map(item => <li key={item}>{item}</li>)}</ul></section>}
      <section aria-labelledby="call-it"><h2 id="call-it" className={`mb-3 mt-0 text-[1.7rem] font-extrabold tracking-[-.045em] ${ink}`}>{m.tryIt}</h2>
        <p className={`mt-0 leading-[1.6] ${muted}`}>{voice ? m.voiceBody : speech ? m.speechBody : m.tryItBody} {!voice && <Link className="font-bold text-[#345f36] underline dark:text-[#9fd59c]" href={`/${locale}/gateway#sign-in`}>{t.gateway}</Link>}</p>
        {!voice && <CodeBlock code={speech ? transcriptionCurl(model.id) : responsesCurl(model.id)} label={speech ? 'POST /audio/transcriptions' : 'POST /responses'}/>}
        {model.reasoning && model.reasoning.efforts.length > 0 && <p className={`leading-[1.6] ${muted}`}>{t.effort(model.reasoning.efforts.join(', '))} <code className="rounded-md bg-[#e6ecdf] px-1.5 py-0.5 font-mono text-[.88em] dark:bg-[#202b20]">{`"reasoning": {"effort": "${model.reasoning.defaultEffort ?? model.reasoning.efforts[0]}"}`}</code> {t.effortTail}</p>}
        <div className="mt-6"><OpenAppButton locale={locale}/></div>
      </section>
      {related.length > 0 && <section aria-labelledby="related"><h2 id="related" className={`mb-4 mt-0 text-[1.7rem] font-extrabold tracking-[-.045em] ${ink}`}>{m.related}</h2><ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">{related.map(other => <li key={other.id}><Link className={`${card} inline-block px-4 py-2.5 font-bold no-underline hover:underline ${ink}`} href={`/${locale}/models/${other.id}`}>{other.name}</Link></li>)}</ul></section>}
    </div>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'Product', name: model.name, description: summary(model, locale), sku: model.id, category: kindLabel, brand: {'@type': 'Brand', name: 'Another'}, url: `${siteUrl}/${locale}/models/${model.id}`,
      ...(offers.length > 0 && {offers: offers.map(offer => ({'@type': 'Offer', priceCurrency: 'USD', price: offer.price, url: `${siteUrl}/${locale}/models/${model.id}`, priceSpecification: {'@type': 'UnitPriceSpecification', priceCurrency: 'USD', price: offer.price, unitText: offer.unitText}}))})}}/>
  </Shell>;
}
