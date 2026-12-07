import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import ModelTable from '../../components/model-table';
import {Breadcrumbs, ButtonLink, JsonLd, OpenAppButton, PageIntro, secondaryButton} from '../../components/ui';
import {ui} from '../../i18n';
import type {Meta} from '../../mdx-meta';
import {getModels} from '../../models';
import {isLocale, locales, pageMetadata, siteUrl, type Locale} from '../../site';
import EnBody, {meta as enMeta} from '@/content/gateway/gateway.en.mdx';
import FrBody, {meta as frMeta} from '@/content/gateway/gateway.fr.mdx';

export const revalidate = 3600;

const content: Record<Locale, {Body: typeof EnBody; meta: Meta}> = {en: {Body: EnBody, meta: enMeta}, fr: {Body: FrBody, meta: frMeta}};
const words = {en: {models: 'See the models and prices', home: 'Home'}, fr: {models: 'Voir les modèles et les prix', home: 'Accueil'}};

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  const {meta} = content[locale];
  return pageMetadata(locale, '/gateway', meta.title, meta.description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const {Body, meta} = content[locale];
  const models = await getModels();
  const PriceList = () => <div className="wide"><ModelTable locale={locale} models={models}/></div>;
  return <Shell locale={locale} path="/gateway">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.products, path: '/products'}, {name: ui[locale].nav.gateway, path: '/gateway'}]}/>
    <PageIntro eyebrow={meta.eyebrow} title={meta.title} lead={meta.lead}>
      <OpenAppButton locale={locale}/>
      <ButtonLink {...secondaryButton} href={`/${locale}/models`}>{words[locale].models}</ButtonLink>
    </PageIntro>
    <article className="prose"><Body components={{PriceList}}/></article>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'WebAPI', name: 'Another LLM Gateway', description: meta.description, documentation: `${siteUrl}/${locale}/gateway`, inLanguage: locale, provider: {'@type': 'Organization', name: 'Another', url: siteUrl}}}/>
  </Shell>;
}
