import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import ModelTable from '../../components/model-table';
import {Breadcrumbs, ButtonLink, JsonLd, OpenAppButton, PageIntro, secondaryButton} from '../../components/ui';
import {ui} from '../../i18n';
import {modelNotes} from '../../model-notes';
import {getModels} from '../../models';
import {isLocale, locales, pageMetadata, siteUrl} from '../../site';

export const revalidate = 3600;

const copy = {
  en: {title: 'Models and prices', eyebrow: 'Models', lead: 'Every model the Another gateway serves, with its context window and its price in XAF, with USD beside it, and its provider. The list is read live from the gateway, so it is never out of date for long.', description: 'The language, speech-to-text and text-to-speech models on the Another LLM gateway, with context windows and prices per million tokens or per hour of audio.', all: 'Every model', gateway: 'About the gateway'},
  fr: {title: 'Modèles et prix', eyebrow: 'Modèles', lead: 'Tous les modèles que sert la passerelle d’Another, avec leur fenêtre de contexte et leur prix en XAF, avec l’USD à côté, et leur fournisseur. La liste est lue en direct sur la passerelle : elle ne reste jamais longtemps périmée.', description: 'Les modèles de langage, de parole en texte et de synthèse vocale de la passerelle LLM d’Another, avec fenêtres de contexte et prix par million de tokens ou par heure d’audio.', all: 'Tous les modèles', gateway: 'À propos de la passerelle'},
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
      <ButtonLink {...secondaryButton} href={`/${locale}/gateway`}>{t.gateway}</ButtonLink>
    </PageIntro>
    <section className="min-w-0" aria-label={t.title}><ModelTable locale={locale} models={models}/></section>
    <section className="sec" aria-labelledby="all-models"><h2 id="all-models" className="h2">{t.all}</h2>
      <ul className="mlist">{models.map((model, index) => <li key={model.id}><Link href={`/${locale}/models/${model.id}`} className="g mitem"><span className="mono idx muted">{String(index + 1).padStart(2, '0')}</span><span className="mname"><b>{model.name}</b><span className="mono nocase muted">{model.id}</span></span><span className="msum">{modelNotes[model.id]?.[locale].summary ?? model.description}</span></Link></li>)}</ul>
    </section>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'ItemList', name: t.title, itemListElement: models.map((model, index) => ({'@type': 'ListItem', position: index + 1, name: model.name, url: `${siteUrl}/${locale}/models/${model.id}`}))}}/>
  </Shell>;
}
