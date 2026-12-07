import Link from 'next/link';
import {docsUi} from '../../docs-i18n';
import {docSlugs, type DocSlug} from '../../sections';
import type {Locale} from '../../site';

export const groups = [
  {id: 'start', slugs: ['quickstart', 'authentication']},
  {id: 'concepts', slugs: ['errors', 'rate-limits', 'streaming']},
  {id: 'api', slugs: docSlugs.filter(slug => slug.startsWith('api/'))},
] as const satisfies readonly {id: 'start' | 'concepts' | 'api'; slugs: readonly DocSlug[]}[];

export type Titles = Record<DocSlug, string>;

function List({locale, titles, current}: {locale: Locale; titles: Titles; current?: DocSlug}) {
  const t = docsUi[locale];
  return <ul className="dnav-list">
    <li><Link href={`/${locale}/docs`} aria-current={current ? undefined : 'page'}>{t.overview}</Link></li>
    {groups.map(group => <li key={group.id} className="dnav-group">
      <span className="mono muted">{t.groups[group.id]}</span>
      <ul>{group.slugs.map(slug => <li key={slug}><Link href={`/${locale}/docs/${slug}`} aria-current={slug === current ? 'page' : undefined}>{titles[slug]}</Link></li>)}</ul>
    </li>)}
  </ul>;
}

/** The sidebar. Below 900px it is a `details` (no JavaScript); from 900px it is a plain `nav` that stays in view. */
export function Sidebar({locale, titles, current}: {locale: Locale; titles: Titles; current?: DocSlug}) {
  const t = docsUi[locale];
  return <>
    <details className="dnav-m">
      <summary><span className="mono">{t.menu}</span></summary>
      <nav aria-label={t.menu}><List locale={locale} titles={titles} current={current}/></nav>
    </details>
    <nav className="dnav-d" aria-label={t.menu}><List locale={locale} titles={titles} current={current}/></nav>
  </>;
}

/** "On this page": the second-level headings of the page, as anchors. */
export function Toc({locale, items}: {locale: Locale; items: {id: string; title: string}[]}) {
  if (items.length === 0) return null;
  return <nav className="dtoc" aria-label={docsUi[locale].onThisPage}>
    <span className="mono muted">{docsUi[locale].onThisPage}</span>
    <ul>{items.map(item => <li key={item.id}><a href={`#${item.id}`}>{item.title}</a></li>)}</ul>
  </nav>;
}

/** Previous and next page, in the order of the sidebar. */
export function Pager({locale, current, titles}: {locale: Locale; current: DocSlug; titles: Titles}) {
  const t = docsUi[locale];
  const index = docSlugs.indexOf(current);
  const prev = docSlugs[index - 1];
  const next = docSlugs[index + 1];
  return <nav className="dpager" aria-label="Pager">
    {prev ? <Link href={`/${locale}/docs/${prev}`} rel="prev"><span className="mono muted">{t.prev}</span><b>{titles[prev]}</b></Link> : <span/>}
    {next ? <Link href={`/${locale}/docs/${next}`} rel="next" className="r"><span className="mono muted">{t.next}</span><b>{titles[next]}</b></Link> : <span/>}
  </nav>;
}
