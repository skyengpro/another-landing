import Link from 'next/link';
import {ui} from '../i18n';
import {webAppUrl, type Locale} from '../site';
import {Mark, OpenAppButton} from './ui';

export default function SiteFooter({locale}: {locale: Locale}) {
  const t = ui[locale];
  const columns = [
    {cls: 'a', title: t.footerProduct, links: [{href: webAppUrl, label: t.openApp, external: true}, {href: `/${locale}#downloads`, label: t.nav.download}]},
    {cls: 'b', title: t.footerBuild, links: [{href: `/${locale}/gateway`, label: t.nav.gateway}, {href: `/${locale}/models`, label: t.nav.models}, {href: `/${locale}/integrations`, label: t.nav.integrations}]},
  ];
  return <footer className="foot"><div className="wrap"><div className="g">
    <div className="f1"><Link className="brand" href={`/${locale}`}><Mark/>Another</Link><p>{t.footerTag}</p><OpenAppButton locale={locale}/></div>
    {columns.map(column => <nav key={column.title} className={`fc ${column.cls}`} aria-label={column.title}><h2>{column.title}</h2>{column.links.map(link => 'external' in link ? <a key={link.href} href={link.href}>{link.label}</a> : <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>)}
    <div className="wordmark" aria-hidden="true">Another</div>
    <div className="base mono"><span>© {new Date().getFullYear()} Another</span><span>another.camer.digital</span></div>
  </div></div></footer>;
}
