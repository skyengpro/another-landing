import Link from 'next/link';
import {ui} from '../i18n';
import type {Locale} from '../site';
import {Mark, OpenAppButton} from './ui';

/** `path` is the current page without its locale (`''` for home), so the language link stays on the same page.
 * Below 1100px the links move into a `details` menu, which opens and closes with no JavaScript. */
export default function SiteHeader({locale, path}: {locale: Locale; path: string}) {
  const t = ui[locale];
  const other: Locale = locale === 'en' ? 'fr' : 'en';
  const links = [
    {href: '/gateway', label: t.nav.gateway},
    {href: '/models', label: t.nav.models},
    {href: '/pricing', label: t.nav.pricing},
    {href: '/docs', label: t.nav.docs},
    {href: '/integrations', label: t.nav.integrations},
    {href: '/download', label: t.nav.download},
  ];
  const href = (target: string) => `/${locale}${target}`;
  const active = (target: string) => (path === target || path.startsWith(`${target}/`));
  return <header className="hdr"><div className="wrap">
    <Link className="brand" href={`/${locale}`} aria-label={t.home}><Mark/>Another</Link>
    <nav className="nav" aria-label="Primary navigation">
      {links.map(link => <Link key={link.href} href={href(link.href)} aria-current={active(link.href) ? 'page' : undefined}>{link.label}</Link>)}
    </nav>
    <div className="hdr-cta">
      <Link className="lang" href={`/${other}${path}`} hrefLang={other} lang={other}>{t.language}</Link>
      <span className="hdr-app"><OpenAppButton locale={locale} size="sm"/></span>
      <details className="menu">
        <summary><span className="sr">{t.menu}</span>
          <svg className="bars" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true"><path d="M2 4.5h12M2 11.5h12"/></svg>
          <svg className="x" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>
        </summary>
        <div className="menu-panel"><div className="wrap">
          {links.map(link => <Link key={link.href} href={href(link.href)} aria-current={active(link.href) ? 'page' : undefined}>{link.label}</Link>)}
          <span className="menu-app"><OpenAppButton locale={locale}/></span>
          <Link className="alt" href={`/${other}${path}`} hrefLang={other} lang={other}>{t.language}</Link>
        </div></div>
      </details>
    </div>
  </div></header>;
}
