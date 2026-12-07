import Link from 'next/link';
import {ui} from '../i18n';
import {webAppUrl, type Locale} from '../site';
import {Mark, muted} from './ui';

export default function SiteFooter({locale}: {locale: Locale}) {
  const t = ui[locale];
  const columns = [
    {title: t.footerProduct, links: [{href: webAppUrl, label: t.openApp, external: true}, {href: `/${locale}#downloads`, label: t.nav.download}]},
    {title: t.footerBuild, links: [{href: `/${locale}/gateway`, label: t.nav.gateway}, {href: `/${locale}/models`, label: t.nav.models}, {href: `/${locale}/integrations`, label: t.nav.integrations}]},
  ];
  return <footer className={`mt-[90px] grid grid-cols-1 gap-8 border-t border-[#cfdbca] px-1 py-10 text-[.88rem] dark:border-[#344436] sm:grid-cols-[1.4fr_1fr_1fr] sm:px-[7px] ${muted}`}>
    <div><Link className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-[-.035em] text-[#172019] no-underline dark:text-[#f0f4eb]" href={`/${locale}`}><Mark small/>Another</Link><p className="mb-0 mt-3">{t.footerTag}</p></div>
    {columns.map(column => <div key={column.title}><p className="m-0 text-[.72rem] font-extrabold uppercase tracking-[.12em] text-[#345f36] dark:text-[#9fd59c]">{column.title}</p><ul className="mt-3 grid list-none gap-2 p-0">{column.links.map(link => <li key={link.href}>{'external' in link ? <a className="font-bold no-underline hover:underline" href={link.href}>{link.label}</a> : <Link className="font-bold no-underline hover:underline" href={link.href}>{link.label}</Link>}</li>)}</ul></div>)}
  </footer>;
}
