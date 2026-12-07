import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {CodeBlock, openCodeConfig} from '../../../components/code';
import Shell from '../../../components/shell';
import {Breadcrumbs, JsonLd, OpenAppButton, PageIntro, secondaryButton} from '../../../components/ui';
import {ui} from '../../../i18n';
import type {Meta} from '../../../mdx-meta';
import {getModels} from '../../../models';
import {isLocale, locales, pageMetadata, siteUrl, type Locale} from '../../../site';
import McpEn, {meta as mcpEn} from '@/content/integrations/mcp.en.mdx';
import McpFr, {meta as mcpFr} from '@/content/integrations/mcp.fr.mdx';
import OpenCodeEn, {meta as openCodeEn} from '@/content/integrations/opencode.en.mdx';
import OpenCodeFr, {meta as openCodeFr} from '@/content/integrations/opencode.fr.mdx';

export const revalidate = 3600;
export const dynamicParams = false;

type Entry = {Body: typeof McpEn; meta: Meta};
const pages: Record<string, Record<Locale, Entry>> = {
  opencode: {en: {Body: OpenCodeEn, meta: openCodeEn}, fr: {Body: OpenCodeFr, meta: openCodeFr}},
  mcp: {en: {Body: McpEn, meta: mcpEn}, fr: {Body: McpFr, meta: mcpFr}},
};
const more = {en: 'All integrations', fr: 'Toutes les intégrations'};

export function generateStaticParams() {
  return locales.flatMap(locale => Object.keys(pages).map(slug => ({locale, slug})));
}

export async function generateMetadata({params}: {params: Promise<{locale: string; slug: string}>}): Promise<Metadata> {
  const {locale, slug} = await params;
  if (!isLocale(locale) || !pages[slug]) return {};
  const {meta} = pages[slug][locale];
  return pageMetadata(locale, `/integrations/${slug}`, meta.title, meta.description);
}

export default async function Page({params}: {params: Promise<{locale: string; slug: string}>}) {
  const {locale, slug} = await params;
  if (!isLocale(locale) || !pages[slug]) notFound();
  const {Body, meta} = pages[slug][locale];
  const models = await getModels();
  const OpenCodeConfig = () => <CodeBlock code={openCodeConfig(models)} label="opencode.json"/>;
  return <Shell locale={locale} path={`/integrations/${slug}`}>
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.integrations, path: '/integrations'}, {name: meta.title, path: `/integrations/${slug}`}]}/>
    <PageIntro eyebrow={meta.eyebrow} title={meta.title} lead={meta.lead}>
      <OpenAppButton locale={locale}/>
      <Link className={secondaryButton} href={`/${locale}/integrations`}>{more[locale]}</Link>
    </PageIntro>
    <article className="mx-auto mt-10 max-w-[860px]"><Body components={{OpenCodeConfig}}/></article>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'TechArticle', headline: meta.title, description: meta.description, inLanguage: locale, url: `${siteUrl}/${locale}/integrations/${slug}`, publisher: {'@type': 'Organization', name: 'Another', url: siteUrl}}}/>
  </Shell>;
}
