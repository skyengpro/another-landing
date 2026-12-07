import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import ModelTable from '../../components/model-table';
import {Breadcrumbs, JsonLd, OpenAppButton, PageIntro, card, ink, muted} from '../../components/ui';
import {ui} from '../../i18n';
import {modelNotes} from '../../model-notes';
import {getModels} from '../../models';
import {isLocale, locales, pageMetadata, siteUrl} from '../../site';

export const revalidate = 3600;

const copy = {
  en: {title: 'Models and prices', eyebrow: 'Models', lead: 'Every model the Another gateway serves, with its context window and its price in US dollars. The list is read live from the gateway, so it is never out of date for long.', description: 'The language, speech-to-text and text-to-speech models on the Another LLM gateway, with context windows and prices per million tokens or per hour of audio.', all: 'Every model', gateway: 'About the gateway'},
  fr: {title: 'Modèles et prix', eyebrow: 'Modèles', lead: 'Tous les modèles que sert la passerelle d’Another, avec leur fenêtre de contexte et leur prix en dollars américains. La liste est lue en direct sur la passerelle : elle ne reste jamais longtemps périmée.', description: 'Les modèles de langage, de parole en texte et de synthèse vocale de la passerelle LLM d’Another, avec fenêtres de contexte et prix par million de tokens ou par heure d’audio.', all: 'Tous les modèles', gateway: 'À propos de la passerelle'},
};

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/models', copy[locale].title, copy[locale].description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  const models = await getModels();
  return <Shell locale={locale} path="/models">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.models, path: '/models'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
      <OpenAppButton locale={locale}/>
      <Link className="font-extrabold text-[#345f36] no-underline hover:underline dark:text-[#9fd59c]" href={`/${locale}/gateway`}>{t.gateway} →</Link>
    </PageIntro>
    <section className="mt-10" aria-label={t.title}><ModelTable locale={locale} models={models}/></section>
    <section className="mt-14" aria-labelledby="all-models"><h2 id="all-models" className={`mb-5 mt-0 text-[clamp(1.6rem,3vw,2.1rem)] font-extrabold tracking-[-.045em] ${ink}`}>{t.all}</h2>
      <ul className="m-0 grid list-none grid-cols-1 gap-3.5 p-0 sm:grid-cols-2 lg:grid-cols-3">{models.map(model => <li key={model.id}><Link href={`/${locale}/models/${model.id}`} className={`${card} block h-full p-6 no-underline transition hover:-translate-y-0.5`}><h3 className={`m-0 text-[1.2rem] font-bold tracking-[-.03em] ${ink}`}>{model.name}</h3><p className={`mb-0 mt-2 font-mono text-[.76rem] ${muted}`}>{model.id}</p><p className={`mb-0 mt-3 leading-[1.55] ${muted}`}>{modelNotes[model.id]?.[locale].summary ?? model.description}</p></Link></li>)}</ul>
    </section>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'ItemList', name: t.title, itemListElement: models.map((model, index) => ({'@type': 'ListItem', position: index + 1, name: model.name, url: `${siteUrl}/${locale}/models/${model.id}`}))}}/>
  </Shell>;
}
