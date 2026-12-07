import Link from 'next/link';
import {ui} from '../i18n';
import {resourceSlugs} from '../sections';
import {webAppUrl, type Locale} from '../site';
import {Mark, OpenAppButton} from './ui';

export default function SiteFooter({locale}: {locale: Locale}) {
  const t = ui[locale];
  type FooterLink = {href: string; label: string; external?: boolean};
  const columns: {cls: string; title: string; links: FooterLink[]}[] = [
    {cls: 'a', title: t.footerProduct, links: [{href: webAppUrl, label: t.openApp, external: true}, {href: `/${locale}/download`, label: t.nav.download}, {href: `/${locale}/pricing`, label: t.nav.pricing}, {href: `/${locale}/providers`, label: t.nav.providers}]},
    {cls: 'b', title: t.footerBuild, links: [{href: `/${locale}/gateway`, label: t.nav.gateway}, {href: `/${locale}/models`, label: t.nav.models}, {href: `/${locale}/docs`, label: t.nav.docs}, {href: `/${locale}/integrations`, label: t.nav.integrations}]},
    {cls: 'c', title: t.footerResources, links: resourceSlugs.map(slug => ({href: `/${locale}/resources/${slug}`, label: t.resources[slug]}))},
  ];
  return <footer className="foot"><div className="wrap"><div className="g">
    <div className="f1"><Link className="brand" href={`/${locale}`}><Mark/>Another</Link><p>{t.footerTag}</p><OpenAppButton locale={locale}/></div>
    {columns.map(column => <nav key={column.title} className={`fc ${column.cls}`} aria-label={column.title}><h2>{column.title}</h2>{column.links.map(link => link.external ? <a key={link.href} href={link.href}>{link.label}</a> : <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>)}
    <div className="wordmark" aria-hidden="true">Another</div>
    <div className="base mono"><span>© {new Date().getFullYear()} Another</span><span>another.camer.digital</span></div>
  </div></div></footer>;
}
