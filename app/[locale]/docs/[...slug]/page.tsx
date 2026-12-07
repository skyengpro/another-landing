import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Shell from '../../../components/shell';
import {Breadcrumbs, JsonLd, OpenAppButton, PageIntro} from '../../../components/ui';
import {ui} from '../../../i18n';
import type {Meta} from '../../../mdx-meta';
import {docPaths, docsPage} from '../../../products';
import {isLocale, locales, pageMetadata, siteUrl, type Locale} from '../../../site';
import AuthEn, {meta as authEnMeta} from '@/content/docs/authentication.en.mdx';
import AuthFr, {meta as authFrMeta} from '@/content/docs/authentication.fr.mdx';
import ResponsesEn, {meta as responsesEnMeta} from '@/content/docs/responses.en.mdx';
import ResponsesFr, {meta as responsesFrMeta} from '@/content/docs/responses.fr.mdx';
import MessagesEn, {meta as messagesEnMeta} from '@/content/docs/messages.en.mdx';
import MessagesFr, {meta as messagesFrMeta} from '@/content/docs/messages.fr.mdx';
import StreamingEn, {meta as streamingEnMeta} from '@/content/docs/streaming.en.mdx';
import StreamingFr, {meta as streamingFrMeta} from '@/content/docs/streaming.fr.mdx';

type Doc = {Body: typeof AuthEn; meta: Meta};
/** The doc pages, by path under `/docs`. `docPaths` in app/products.ts lists them for the sitemap and the footer. */
const docs: Record<(typeof docPaths)[number], Record<Locale, Doc>> = {
  authentication: {en: {Body: AuthEn, meta: authEnMeta}, fr: {Body: AuthFr, meta: authFrMeta}},
  'api/responses': {en: {Body: ResponsesEn, meta: responsesEnMeta}, fr: {Body: ResponsesFr, meta: responsesFrMeta}},
  'api/messages': {en: {Body: MessagesEn, meta: messagesEnMeta}, fr: {Body: MessagesFr, meta: messagesFrMeta}},
  streaming: {en: {Body: StreamingEn, meta: streamingEnMeta}, fr: {Body: StreamingFr, meta: streamingFrMeta}},
};
const find = (slug: string[]) => docs[slug.join('/') as keyof typeof docs] as Record<Locale, Doc> | undefined;

export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap(locale => docPaths.map(path => ({locale, slug: path.split('/')}))); }

export async function generateMetadata({params}: {params: Promise<{locale: string; slug: string[]}>}): Promise<Metadata> {
  const {locale, slug} = await params;
  const doc = isLocale(locale) ? find(slug) : undefined;
  if (!isLocale(locale) || !doc) return {};
  return pageMetadata(locale, `/docs/${slug.join('/')}`, doc[locale].meta.title, doc[locale].meta.description);
}

export default async function Page({params}: {params: Promise<{locale: string; slug: string[]}>}) {
  const {locale, slug} = await params;
  const doc = isLocale(locale) ? find(slug) : undefined;
  if (!isLocale(locale) || !doc) notFound();
  const {Body, meta} = doc[locale];
  const path = `/docs/${slug.join('/')}`;
  return <Shell locale={locale} path={path}>
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.docs, path: '/docs'}, {name: meta.title, path}]}/>
    <PageIntro eyebrow={meta.eyebrow} title={meta.title} lead={meta.lead}><OpenAppButton locale={locale}/></PageIntro>
    <article className="prose"><Body/></article>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'TechArticle', headline: meta.title, description: meta.description, url: `${siteUrl}/${locale}${path}`, inLanguage: locale, isPartOf: {'@type': 'CollectionPage', name: docsPage[locale].title, url: `${siteUrl}/${locale}/docs`}, publisher: {'@type': 'Organization', name: 'Another', url: siteUrl}}}/>
  </Shell>;
}
