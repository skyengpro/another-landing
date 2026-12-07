import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {StatusTag} from '../../../components/rows';
import Shell from '../../../components/shell';
import {TopicBody} from '../../../components/topic';
import {Breadcrumbs, ButtonLink, ContactButton, JsonLd, OpenAppButton, PageIntro, secondaryButton} from '../../../components/ui';
import {ui} from '../../../i18n';
import {solutionSlugs, solutions, solutionsPage, type SolutionSlug} from '../../../solutions';
import {isLocale, locales, pageMetadata, siteUrl} from '../../../site';

const isSlug = (value: string): value is SolutionSlug => (solutionSlugs as readonly string[]).includes(value);

export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap(locale => solutionSlugs.map(slug => ({locale, slug}))); }

export async function generateMetadata({params}: {params: Promise<{locale: string; slug: string}>}): Promise<Metadata> {
  const {locale, slug} = await params;
  if (!isLocale(locale) || !isSlug(slug)) return {};
  const topic = solutions[locale][slug];
  return pageMetadata(locale, `/solutions/${slug}`, topic.title, topic.description);
}

export default async function Page({params}: {params: Promise<{locale: string; slug: string}>}) {
  const {locale, slug} = await params;
  if (!isLocale(locale) || !isSlug(slug)) notFound();
  const topic = solutions[locale][slug];
  const path = `/solutions/${slug}`;
  return <Shell locale={locale} path={path}>
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.solutions, path: '/solutions'}, {name: topic.short, path}]}/>
    <PageIntro eyebrow={<>{solutionsPage[locale].eyebrow} · <StatusTag locale={locale} status={topic.status}/></>} title={topic.title} lead={topic.lead}>
      <OpenAppButton locale={locale}/>
      <ContactButton locale={locale} secondary/>
      <ButtonLink {...secondaryButton} href={`/${locale}/solutions`}>{solutionsPage[locale].title}</ButtonLink>
    </PageIntro>
    <TopicBody locale={locale} id={slug} sections={topic.sections} reading={topic.reading}/>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'Article', headline: topic.title, description: topic.description, url: `${siteUrl}/${locale}${path}`, inLanguage: locale, publisher: {'@type': 'Organization', name: 'Another', url: siteUrl}}}/>
  </Shell>;
}
