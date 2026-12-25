import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import DownloadPicker from '../../download-picker';
import Shell from '../../components/shell';
import {Breadcrumbs, JsonLd, OpenAppButton, PageIntro} from '../../components/ui';
import {extensionUi, storeUrl} from '../../extension';
import {ui} from '../../i18n';
import {isLocale, locales, pageMetadata, siteUrl, webAppUrl} from '../../site';

const copy = {
  en: {title: 'Download Another', eyebrow: 'Download', lead: 'One familiar place on every device you use: Windows, macOS, Linux, Android and iPhone. Or open the web app, with nothing to install.', description: 'Download Another for Windows, macOS and Linux, or get the mobile apps. Desktop links follow the latest verified release.', mobile: 'Mobile', desktop: 'Desktop', note: 'Desktop links follow the latest verified release. Mobile downloads are coming soon.', platforms: 'Windows · macOS · Linux · Android · iOS'},
  fr: {title: 'Télécharger Another', eyebrow: 'Télécharger', lead: 'Un seul endroit familier sur tous vos appareils : Windows, macOS, Linux, Android et iPhone. Ou ouvrez l’app web, sans rien installer.', description: 'Téléchargez Another pour Windows, macOS et Linux, ou obtenez les apps mobiles. Les liens pour ordinateur suivent la dernière version vérifiée.', mobile: 'Mobile', desktop: 'Ordinateur', note: 'Les liens pour ordinateur suivent la dernière version vérifiée. Les téléchargements mobiles arrivent bientôt.', platforms: 'Windows · macOS · Linux · Android · iOS'},
} as const;

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/download', copy[locale].title, copy[locale].description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  return <Shell locale={locale} path="/download">
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.download, path: '/download'}]}/>
    <PageIntro eyebrow={`${t.eyebrow} · ${ui[locale].alpha}`} title={t.title} lead={t.lead}>
      <OpenAppButton locale={locale}/>
      <span className="mono note">{t.platforms}</span>
    </PageIntro>
    <section className="sec-body" aria-label={t.title}><DownloadPicker locale={locale} labels={{mobile: t.mobile, desktop: t.desktop, note: t.note}}/></section>
    {storeUrl && <section className="prose"><h2>{extensionUi[locale].link}</h2><p>{extensionUi[locale].linkBody} <Link href={`/${locale}/extension`}>{extensionUi[locale].install}</Link></p></section>}
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Another', applicationCategory: 'ProductivityApplication', operatingSystem: 'Windows, macOS, Linux, Android, iOS, Web', url: webAppUrl, downloadUrl: `${siteUrl}/${locale}/download`, inLanguage: locale}}/>
  </Shell>;
}
