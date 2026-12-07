import {statusLabels, type Item, type Section as SectionData, type Status} from '../products';
import type {Locale} from '../site';

/** The state of a product or a part: Live, Alpha, In development or Planned. The word is always on the page, never only a colour. */
export function StatusTag({locale, status}: {locale: Locale; status: Status}) {
  return <span className={`mono status ${status}`}>{statusLabels[locale][status]}</span>;
}

/** A numbered section of the 12-column grid, as on the home page: an index, a label, a heading, a note, then the rows. */
export function Section({locale, index, id, data}: {locale: Locale; index: number; id: string; data: SectionData}) {
  return <section className="sec" aria-labelledby={id}>
    <div className="g sec-head"><span className="mono ix">0{index}</span><span className="mono lb">{data.label}</span><h2 id={id}>{data.title}</h2><p className="nt">{data.note}</p></div>
    <div className="sec-body"><Rows locale={locale} items={data.items}/></div>
  </section>;
}

export function Rows({locale, items}: {locale: Locale; items: readonly Item[]}) {
  return <ul className="rows">{items.map(item => <li key={item.title} className="g row">
    <span className="st">{item.status && <StatusTag locale={locale} status={item.status}/>}</span>
    <h3>{item.title}</h3>
    <p>{item.body}</p>
  </li>)}</ul>;
}
