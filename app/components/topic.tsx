import Link from 'next/link';
import {productsPage, type Reading, type Section as SectionData} from '../products';
import type {Locale} from '../site';
import {Section} from './rows';

const arrow = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M4 12L12 4M5 4h7v7"/></svg>;

/** The address of a link inside the site: `/#downloads` is the home page's downloads. */
export const siteHref = (locale: Locale, href: string) => `/${locale}${href.replace(/^\/#/, '#')}`;

/** Cards that lead to a deeper page. */
export function ReadingCards({locale, items, label, title, note, index}: {locale: Locale; items: readonly Reading[]; label: string; title: string; note: string; index: number}) {
  return <section className="sec" aria-labelledby="reading-title">
    <div className="g sec-head"><span className="mono ix">0{index}</span><span className="mono lb">{label}</span><h2 id="reading-title">{title}</h2><p className="nt">{note}</p></div>
    <div className="sec-body"><div className="g cards four">{items.map((item, i) => <Link key={item.href} className="card" href={siteHref(locale, item.href)}>
      <span className="mono muted">0{i + 1}</span><h3>{item.title}</h3><p>{item.body}</p><span className="push"/>
      <span className="split"><span>{productsPage[locale].read}</span><span className="btn-cell" aria-hidden="true">{arrow}</span></span>
    </Link>)}</div></div>
  </section>;
}

/** The body of a long page: its sections, then the cards of further reading. */
export function TopicBody({locale, id, sections, reading}: {locale: Locale; id: string; sections: SectionData[]; reading: readonly Reading[]}) {
  return <>
    {sections.map((section, index) => <Section key={section.title} locale={locale} index={index + 1} id={`${id}-${index}`} data={section}/>)}
    <ReadingCards locale={locale} items={reading} label={productsPage[locale].reading} title={productsPage[locale].reading} note={productsPage[locale].readingNote} index={sections.length + 1}/>
  </>;
}
