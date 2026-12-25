import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {AssetsList} from '../../../components/resources/assets-list';
import {ButtonAnatomy, ClearSpace, ColourRoles, DoDont, LogoShowcase, TypeSpecimen} from '../../../components/resources/brand';
import Shell from '../../../components/shell';
import {Breadcrumbs, ButtonLink, JsonLd, PageIntro, secondaryButton} from '../../../components/ui';
import {privacyUpdated, reportUrl, resourcesUi} from '../../../resources-i18n';
import {resourceSlugs, type ResourceSlug} from '../../../sections';
import {isLocale, locales, pageMetadata, siteUrl, type Locale} from '../../../site';
import {privacyApproved} from '../../../extension';
import {entries} from '../entries';
import ExtensionPrivacyEn from '@/content/shared/extension-privacy.en.mdx';
import ExtensionPrivacyFr from '@/content/shared/extension-privacy.fr.mdx';

const extensionPrivacy = {en: ExtensionPrivacyEn, fr: ExtensionPrivacyFr};

export const dynamicParams = false;

function isSlug(value: string): value is ResourceSlug {
  return (resourceSlugs as readonly string[]).includes(value);
}

export function generateStaticParams() {
  return locales.flatMap(locale => resourceSlugs.map(slug => ({locale, slug})));
}

export async function generateMetadata({params}: {params: Promise<{locale: string; slug: string}>}): Promise<Metadata> {
  const {locale, slug} = await params;
  if (!isLocale(locale) || !isSlug(slug)) return {};
  const {meta} = entries[slug][locale];
  const metadata = pageMetadata(locale, `/resources/${slug}`, meta.title, meta.description);
  // The privacy page is a draft with placeholders: keep it out of search until the owner fills them in.
  // TODO(owner): remove this noindex (and add the page back to app/sitemap.ts) once every placeholder is filled in.
  return slug === 'privacy' ? {...metadata, robots: {index: false, follow: true}} : metadata;
}

/** The notice at the top of the privacy page: it is a draft, and when it was last edited. */
function DraftNotice({locale}: {locale: Locale}) {
  const t = resourcesUi[locale];
  return <aside className="res-notice" aria-label={t.draft}>
    <p><strong>{t.draft}</strong></p>
    <p>{t.draftBody}</p>
    <p className="mono">{t.updatedLabel}: <time dateTime={privacyUpdated}>{t.updated}</time></p>
  </aside>;
}

export default async function Page({params}: {params: Promise<{locale: string; slug: string}>}) {
  const {locale, slug} = await params;
  if (!isLocale(locale) || !isSlug(slug)) notFound();
  const t = resourcesUi[locale];
  const {Body, meta} = entries[slug][locale];
  const ExtensionPrivacy = privacyApproved ? extensionPrivacy[locale] : () => null;
  const parts = {
    ExtensionPrivacy,
    LogoShowcase: () => <LogoShowcase locale={locale}/>, ClearSpace: () => <ClearSpace locale={locale}/>, DoDont: () => <DoDont locale={locale}/>,
    ColourRoles: () => <ColourRoles locale={locale}/>, TypeSpecimen: () => <TypeSpecimen locale={locale}/>, ButtonAnatomy: () => <ButtonAnatomy locale={locale}/>,
    AssetsList: () => <AssetsList locale={locale}/>,
    ReportLink: () => <a href={reportUrl} rel="noopener">{t.reportLink}</a>,
  };
  const others = resourceSlugs.filter(s => s !== slug);
  return <Shell locale={locale} path={`/resources/${slug}`}>
    <Breadcrumbs locale={locale} trail={[{name: t.title, path: '/resources'}, {name: meta.title, path: `/resources/${slug}`}]}/>
    <PageIntro eyebrow={meta.eyebrow} title={meta.title} lead={meta.lead}>
      <ButtonLink {...secondaryButton} href={`/${locale}/resources`}>{t.all}</ButtonLink>
    </PageIntro>
    {slug === 'privacy' && <DraftNotice locale={locale}/>}
    <article className="prose"><Body components={parts}/></article>
    <nav className="res-more" aria-label={t.more}>
      <span className="mono muted">{t.more}</span>
      <ul>{others.map(s => <li key={s}><Link href={`/${locale}/resources/${s}`}>{entries[s][locale].meta.title}</Link></li>)}</ul>
    </nav>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'WebPage', name: meta.title, description: meta.description, inLanguage: locale, url: `${siteUrl}/${locale}/resources/${slug}`, ...(slug === 'privacy' ? {dateModified: privacyUpdated} : {}), isPartOf: {'@type': 'WebSite', name: 'Another', url: siteUrl}, publisher: {'@type': 'Organization', name: 'Another', url: siteUrl}}}/>
  </Shell>;
}
