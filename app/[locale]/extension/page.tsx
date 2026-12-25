import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Shell from '../../components/shell';
import {Breadcrumbs, ButtonLink, JsonLd, PageIntro, secondaryButton} from '../../components/ui';
import {extensionUi, storeUrl} from '../../extension';
import type {Meta} from '../../mdx-meta';
import {isLocale, locales, pageMetadata, siteUrl, type Locale} from '../../site';
import BodyEn, {meta as metaEn} from '@/content/extension/extension.en.mdx';
import BodyFr, {meta as metaFr} from '@/content/extension/extension.fr.mdx';

const pages: Record<Locale, {Body: typeof BodyEn; meta: Meta}> = {en: {Body: BodyEn, meta: metaEn}, fr: {Body: BodyFr, meta: metaFr}};

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale) || !storeUrl) return {};
  return pageMetadata(locale, '/extension', pages[locale].meta.title, pages[locale].meta.description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale) || !storeUrl) notFound();
  const {Body, meta} = pages[locale];
  const t = extensionUi[locale];
  return <Shell locale={locale} path="/extension">
    <Breadcrumbs locale={locale} trail={[{name: meta.title, path: '/extension'}]}/>
    <PageIntro eyebrow={meta.eyebrow} title={meta.title} lead={meta.lead}>
      <ButtonLink href={storeUrl} data-cta="extension">{t.install}</ButtonLink>
      <ButtonLink {...secondaryButton} href={`/${locale}/download`}>{t.app}</ButtonLink>
    </PageIntro>
    <article className="prose"><Body/></article>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'SoftwareApplication', name: meta.title, applicationCategory: 'BrowserApplication', operatingSystem: 'Windows, macOS, Linux', url: `${siteUrl}/${locale}/extension`, installUrl: storeUrl, inLanguage: locale}}/>
  </Shell>;
}
