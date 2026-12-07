import Link from 'next/link';
import {ui} from '../i18n';
import type {Locale} from '../site';
import {Mark, OpenAppButton} from './ui';

/** `path` is the current page without its locale (`''` for home), so the language link stays on the same page.
 * Below 1100px the links move into a `details` menu, which opens and closes with no JavaScript. */
export default function SiteHeader({locale, path}: {locale: Locale; path: string}) {
  const t = ui[locale];
  const other: Locale = locale === 'en' ? 'fr' : 'en';
  // Products also owns the gateway page, which is one of its products. The models page is the pricing page.
  const links = [
    {href: '/products', label: t.nav.products, owns: ['/products', '/gateway']},
    {href: '/solutions', label: t.nav.solutions, owns: ['/solutions']},
    {href: '/docs', label: t.nav.docs, owns: ['/docs', '/integrations']},
    {href: '/models', label: t.nav.pricing, owns: ['/models']},
    {href: '/#downloads', label: t.nav.download, owns: []},
  ];
  const href = (target: string) => `/${locale}${target.replace(/^\/#/, '#')}`;
  const active = (owns: string[]) => owns.some(target => path === target || path.startsWith(`${target}/`));
  return <header className="hdr"><div className="wrap">
    <Link className="brand" href={`/${locale}`} aria-label={t.home}><Mark/>Another</Link>
    <nav className="nav" aria-label="Primary navigation">
      {links.map(link => <Link key={link.href} href={href(link.href)} aria-current={active(link.owns) ? 'page' : undefined}>{link.label}</Link>)}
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
          {links.map(link => <Link key={link.href} href={href(link.href)} aria-current={active(link.owns) ? 'page' : undefined}>{link.label}</Link>)}
          <span className="menu-app"><OpenAppButton locale={locale}/></span>
          <Link className="alt" href={`/${other}${path}`} hrefLang={other} lang={other}>{t.language}</Link>
        </div></div>
      </details>
    </div>
  </div></header>;
}
