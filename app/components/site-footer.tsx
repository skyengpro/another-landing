import Link from 'next/link';
import {ui} from '../i18n';
import {docPaths, productIds, products} from '../products';
import {solutionSlugs, solutions} from '../solutions';
import {webAppUrl, type Locale} from '../site';
import {Mark, OpenAppButton} from './ui';

const docLabels = {en: {'authentication': 'Authentication', 'api/responses': 'Responses API', 'api/messages': 'Messages API', 'streaming': 'Streaming'}, fr: {'authentication': 'Authentification', 'api/responses': 'API Responses', 'api/messages': 'API Messages', 'streaming': 'Flux'}} as const;

export default function SiteFooter({locale}: {locale: Locale}) {
  const t = ui[locale];
  const l = (path: string) => `/${locale}${path}`;
  const columns = [
    {cls: 'a', title: t.footerProduct, links: [{href: l('/products'), label: t.nav.products}, ...productIds.map(id => ({href: l(products[locale][id].path), label: products[locale][id].name})), {href: webAppUrl, label: t.openApp, external: true}, {href: l('#downloads'), label: t.nav.download}]},
    {cls: 'b', title: t.nav.solutions, links: [{href: l('/solutions'), label: t.nav.solutions}, ...solutionSlugs.map(slug => ({href: l(`/solutions/${slug}`), label: solutions[locale][slug].short}))]},
    {cls: 'c', title: t.footerBuild, links: [{href: l('/docs'), label: t.nav.docs}, ...docPaths.map(path => ({href: l(`/docs/${path}`), label: docLabels[locale][path]})), {href: l('/models'), label: t.nav.pricing}, {href: l('/integrations'), label: t.nav.integrations}]},
  ];
  return <footer className="foot"><div className="wrap"><div className="g">
    <div className="f1"><Link className="brand" href={l('')}><Mark/>Another</Link><p>{t.footerTag}</p><OpenAppButton locale={locale}/></div>
    {columns.map(column => <nav key={column.title} className={`fc ${column.cls}`} aria-label={column.title}><h2>{column.title}</h2>{column.links.map(link => 'external' in link ? <a key={link.href} href={link.href}>{link.label}</a> : <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>)}
    <div className="wordmark" aria-hidden="true">Another</div>
    <div className="base mono"><span>© {new Date().getFullYear()} Another</span><span>another.camer.digital</span></div>
  </div></div></footer>;
}
