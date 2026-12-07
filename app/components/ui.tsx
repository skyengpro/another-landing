import Link from 'next/link';
import {ui} from '../i18n';
import {siteUrl, webAppUrl, type Locale} from '../site';

export function Mark({small = false}: {small?: boolean}) {
  return <span className={`grid shrink-0 bg-[#111710] shadow-[inset_0_0_0_1px_rgba(255,255,255,.04)] ${small ? 'h-7 w-7 gap-1 rounded-[10px] px-[5px] py-[7px]' : 'h-11 w-11 gap-[7px] rounded-[15px] px-[7px] py-[10px]'}`} aria-hidden="true"><i className="block rounded-full bg-[#f4f7ef]"/><i className="ml-auto block rounded-full bg-[#a9e2e5]"/></span>;
}

export function Eyebrow({children, cyan = false}: {children: React.ReactNode; cyan?: boolean}) {
  return <p className={`m-0 flex items-center gap-2 text-[.72rem] font-extrabold uppercase tracking-[.13em] ${cyan ? 'text-[#a9e2e5]' : 'text-[#345f36] dark:text-[#9fd59c]'}`}>{children}</p>;
}

export const primaryButton = 'inline-flex min-h-[48px] items-center gap-3 rounded-full bg-[#345f36] px-6 text-[.95rem] font-extrabold text-white no-underline shadow-[0_12px_24px_rgb(52_95_54_/_20%)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgb(52_95_54_/_30%)] motion-reduce:transform-none';
export const secondaryButton = 'inline-flex min-h-[48px] items-center gap-3 rounded-full border border-[#cfdbca] px-6 text-[.95rem] font-extrabold text-[#172019] no-underline transition hover:bg-[#e6ecdf] dark:border-[#344436] dark:text-[#f0f4eb] dark:hover:bg-[#202b20]';
export const muted = 'text-[#617062] dark:text-[#b5c0b2]';
export const ink = 'text-[#172019] dark:text-[#f0f4eb]';
export const card = 'rounded-3xl border border-[#cfdbca] bg-white dark:border-[#344436] dark:bg-[#171f17]';

/** The leading call to action: the web app, in a new context but the same tab, so "back" returns here. */
export function OpenAppButton({locale, className = primaryButton}: {locale: Locale; className?: string}) {
  return <a className={className} href={webAppUrl} data-cta="web-app">{ui[locale].openApp}<span className="grid h-[24px] w-[24px] place-items-center rounded-full bg-white/15" aria-hidden="true">→</span></a>;
}

export function JsonLd({data}: {data: object}) {
  // JSON-LD is data, not script: `<` is escaped so a value can never close the element.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}/>;
}

export function Breadcrumbs({locale, trail}: {locale: Locale; trail: {name: string; path: string}[]}) {
  const items = [{name: 'Another', path: ''}, ...trail];
  return <>
    <nav aria-label={ui[locale].breadcrumb} className={`mb-6 text-[.84rem] font-bold ${muted}`}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">{items.map((item, index) => <li key={item.path} className="flex items-center gap-1.5">{index > 0 && <span aria-hidden="true">/</span>}{index === items.length - 1 ? <span aria-current="page" className={ink}>{item.name}</span> : <Link className="no-underline hover:underline" href={`/${locale}${item.path}`}>{item.name}</Link>}</li>)}</ol>
    </nav>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((item, index) => ({'@type': 'ListItem', position: index + 1, name: item.name, item: `${siteUrl}/${locale}${item.path}`}))}}/>
  </>;
}

/** The head of an inner page: an eyebrow, the one `h1`, and a lead paragraph. */
export function PageIntro({eyebrow, title, lead, children}: {eyebrow: React.ReactNode; title: string; lead: string; children?: React.ReactNode}) {
  return <section className="relative isolate overflow-hidden rounded-[30px] border border-[#cfdbca]/80 bg-[#e6ecdf] px-[22px] py-[38px] dark:border-[#344436] dark:bg-[#202b20] sm:p-[clamp(40px,5vw,68px)]">
    <div className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(rgb(52_95_54_/_7%)_1px,transparent_1px),linear-gradient(90deg,rgb(52_95_54_/_7%)_1px,transparent_1px)] [background-size:36px_36px] [mask-image:linear-gradient(90deg,#000,transparent_72%)]"/>
    <Eyebrow>{eyebrow}</Eyebrow>
    <h1 className={`mb-0 mt-[.3em] max-w-[820px] text-[clamp(2.6rem,5.6vw,4.9rem)] font-extrabold leading-[.92] tracking-[-.065em] ${ink}`}>{title}</h1>
    <p className={`mb-0 mt-5 max-w-[640px] text-[1.1rem] leading-[1.6] ${muted}`}>{lead}</p>
    {children && <div className="mt-8 flex flex-col items-start gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>}
  </section>;
}

export function AlphaBadge({locale}: {locale: Locale}) {
  return <span className="rounded-full bg-[#c4f192] px-2 py-0.5 text-[.66rem] font-extrabold uppercase tracking-[.08em] text-[#1d441c]">{ui[locale].alpha}</span>;
}
