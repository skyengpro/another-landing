import Link from 'next/link';
import {ui} from '../i18n';
import type {Locale} from '../site';
import {Mark, OpenAppButton} from './ui';

const linkClass = 'inline-flex min-h-[42px] items-center rounded-full px-3.5 text-[.88rem] font-bold text-[#617062] no-underline transition hover:bg-[#e6ecdf] hover:text-[#172019] dark:text-[#b5c0b2] dark:hover:bg-[#202b20] dark:hover:text-[#f0f4eb]';
const activeClass = 'bg-[#e6ecdf] text-[#172019] dark:bg-[#202b20] dark:text-[#f0f4eb]';

/** `path` is the current page without its locale (`''` for home), so the language link stays on the same page. */
export default function SiteHeader({locale, path}: {locale: Locale; path: string}) {
  const t = ui[locale];
  const other: Locale = locale === 'en' ? 'fr' : 'en';
  const links = [
    {href: '/gateway', label: t.nav.gateway},
    {href: '/models', label: t.nav.models},
    {href: '/integrations', label: t.nav.integrations},
    {href: '#downloads', label: t.nav.download},
  ];
  const href = (target: string) => `/${locale}${target}`;
  const active = (target: string) => !target.startsWith('#') && (path === target || path.startsWith(`${target}/`));
  return <header className="flex min-h-[54px] items-center justify-between gap-3">
    <Link className="inline-flex items-center gap-2.5 text-[1.18rem] font-extrabold tracking-[-.035em] text-[#172019] no-underline dark:text-[#f0f4eb]" href={`/${locale}`} aria-label={t.home}><Mark small/>Another</Link>
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
      {links.map(link => <Link key={link.href} className={`${linkClass} ${active(link.href) ? activeClass : ''}`} href={href(link.href)} aria-current={active(link.href) ? 'page' : undefined}>{link.label}</Link>)}
    </nav>
    <div className="flex items-center gap-1.5">
      <Link className={linkClass} href={`/${other}${path}`} hrefLang={other} lang={other}>{t.language}</Link>
      <OpenAppButton locale={locale} className="hidden min-h-[42px] items-center gap-2 rounded-full bg-[#345f36] px-4 text-[.88rem] font-extrabold text-white no-underline shadow-[0_8px_18px_rgb(52_95_54_/_22%)] transition hover:-translate-y-0.5 motion-reduce:transform-none sm:inline-flex"/>
      <details className="group relative lg:hidden">
        <summary className={`${linkClass} cursor-pointer list-none border border-[#cfdbca] dark:border-[#344436] [&::-webkit-details-marker]:hidden`}>{t.menu}</summary>
        <div className="absolute right-0 z-50 mt-2 grid w-[min(80vw,260px)] gap-1 rounded-2xl border border-[#cfdbca] bg-[#f4f7ef] p-2 shadow-[0_18px_40px_rgb(25_39_27_/_18%)] dark:border-[#344436] dark:bg-[#111710]">
          {links.map(link => <Link key={link.href} className={linkClass} href={href(link.href)}>{link.label}</Link>)}
          <OpenAppButton locale={locale} className="mt-1 inline-flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-[#345f36] px-4 text-[.9rem] font-extrabold text-white no-underline"/>
        </div>
      </details>
    </div>
  </header>;
}
