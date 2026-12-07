import {productIds, products, productsPage} from '../products';
import type {Locale} from '../site';
import {StatusTag} from './rows';

/** The four products as cards, for the home page and the products page. Each card is one link. */
export default function ProductCards({locale}: {locale: Locale}) {
  return <div className="g cards four" role="list">{productIds.map((id, index) => {
    const product = products[locale][id];
    return <a key={id} role="listitem" className="card" href={`/${locale}${product.path}`}>
      <span className="mono muted">0{index + 1} · {product.tag}</span>
      <h3>{product.name}</h3>
      <p>{product.card}</p>
      <span className="push"/>
      <StatusTag locale={locale} status={product.status}/>
      <span className="split"><span>{productsPage[locale].read}</span><span className="btn-cell" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square"><path d="M4 12L12 4M5 4h7v7"/></svg></span></span>
    </a>;
  })}</div>;
}
