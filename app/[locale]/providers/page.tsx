import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import {Breadcrumbs, ButtonLink, JsonLd, OpenAppButton, PageIntro, secondaryButton} from '../../components/ui';
import {ui} from '../../i18n';
import {modelNotes} from '../../model-notes';
import {getModels} from '../../models';
import {providerOrder, providers} from '../../providers';
import {isLocale, locales, pageMetadata, siteUrl} from '../../site';

export const revalidate = 3600;

const copy = {
  en: {
    title: 'Our upstream providers', eyebrow: 'Providers',
    lead: 'The gateway does not run every model itself. It forwards each request to the provider that serves the model you pick. This page names them, says what each serves and what we can say about your data.',
    description: 'The providers behind the Another LLM gateway: DeepInfra and Another’s own llama.cpp and whisper.cpp servers, with the models each one serves.',
    models: 'See the models', pricing: 'See the pricing',
    serves: 'Serves', runs: 'Where it runs', data: 'Your request data', source: 'Source', read: 'read', none: 'No model today.',
    how: 'How a request travels', howBody: 'You call the gateway with the model id. The gateway signs you in, meters the call, then sends the request to the provider of that model and returns its answer. You never hold a provider key.',
    caveat: 'Facts about a third party are marked verified with the date they were read and the page they come from. What we cannot source, we leave out.',
  },
  fr: {
    title: 'Nos fournisseurs en amont', eyebrow: 'Fournisseurs',
    lead: 'La passerelle ne fait pas tourner tous les modèles elle-même. Elle transmet chaque requête au fournisseur du modèle que vous choisissez. Cette page les nomme, dit ce que chacun sert et ce que nous pouvons dire de vos données.',
    description: 'Les fournisseurs derrière la passerelle LLM d’Another : DeepInfra et les serveurs llama.cpp et whisper.cpp d’Another, avec les modèles de chacun.',
    models: 'Voir les modèles', pricing: 'Voir les tarifs',
    serves: 'Sert', runs: 'Où il tourne', data: 'Vos données de requête', source: 'Source', read: 'lu le', none: 'Aucun modèle aujourd’hui.',
    how: 'Le trajet d’une requête', howBody: 'Vous appelez la passerelle avec l’identifiant du modèle. La passerelle vous authentifie, mesure l’appel, puis envoie la requête au fournisseur de ce modèle et vous rend sa réponse. Vous ne détenez jamais de clé de fournisseur.',
    caveat: 'Les faits sur un tiers sont marqués vérifiés, avec la date de lecture et la page d’origine. Ce que nous ne pouvons pas sourcer, nous l’omettons.',
  },
} as const;

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/providers', copy[locale].title, copy[locale].description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  const models = await getModels();
  return <Shell locale={locale} path="/providers">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.providers, path: '/providers'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
      <OpenAppButton locale={locale}/>
      <ButtonLink {...secondaryButton} href={`/${locale}/models`}>{t.models}</ButtonLink>
      <ButtonLink {...secondaryButton} href={`/${locale}/pricing`}>{t.pricing}</ButtonLink>
    </PageIntro>
    <article className="prose">
      <h2 id="how">{t.how}</h2>
      <p>{t.howBody}</p>
      <p>{t.caveat}</p>
      {providerOrder.map(id => {
        const p = providers[id][locale];
        const served = models.filter(model => modelNotes[model.id]?.[locale].provider === id);
        return <section key={id} aria-labelledby={`p-${id}`}>
          <h2 id={`p-${id}`}>{p.name}</h2>
          <dl className="pfacts">
            <dt className="mono">{t.serves}</dt>
            <dd>{served.length > 0 ? <ul className="chips">{served.map(model => <li key={model.id}><Link href={`/${locale}/models/${model.id}`}>{model.name}</Link></li>)}</ul> : t.none}</dd>
            <dt className="mono">{t.runs}</dt>
            <dd>{p.runs}</dd>
            <dt className="mono">{t.data}</dt>
            <dd><ul>{p.data.map(line => <li key={line}>{line}</li>)}</ul>
              {p.source && <p className="mt-note"><em>{locale === 'fr' ? 'Vérifié' : 'Verified'}</em> ({p.source.read}, {t.source}: <a href={p.source.url} rel="noopener">{p.source.url}</a>)</p>}
              {p.note && <p className="mt-note">{p.note}</p>}</dd>
          </dl>
        </section>;
      })}
    </article>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'ItemList', name: t.title, itemListElement: providerOrder.map((id, index) => ({'@type': 'ListItem', position: index + 1, name: providers[id][locale].name, url: `${siteUrl}/${locale}/providers#p-${id}`}))}}/>
  </Shell>;
}
