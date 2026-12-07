import Link from 'next/link';
import {ui} from '../i18n';
import {productIds, products} from '../products';
import {docSlugs, resourceSlugs} from '../sections';
import {solutionSlugs, solutions} from '../solutions';
import {webAppUrl, type Locale} from '../site';
import {Mark, OpenAppButton} from './ui';

export default function SiteFooter({locale}: {locale: Locale}) {
  const t = ui[locale];
  const l = (path: string) => `/${locale}${path}`;
  type FooterLink = {href: string; label: string; external?: boolean};
  const columns: {cls: string; title: string; links: FooterLink[]}[] = [
    {cls: 'a', title: t.nav.products, links: [{href: l('/products'), label: t.nav.products}, ...productIds.map(id => ({href: l(products[locale][id].path), label: products[locale][id].name})), {href: webAppUrl, label: t.openApp, external: true}, {href: l('/download'), label: t.nav.download}, {href: l('/pricing'), label: t.nav.pricing}, {href: l('/providers'), label: t.nav.providers}]},
    {cls: 'b', title: t.nav.solutions, links: [{href: l('/solutions'), label: t.nav.solutions}, ...solutionSlugs.map(slug => ({href: l(`/solutions/${slug}`), label: solutions[locale][slug].short}))]},
    {cls: 'c', title: t.footerBuild, links: [{href: l('/docs'), label: t.nav.docs}, {href: l('/docs/quickstart'), label: t.docs.quickstart}, {href: l('/docs/authentication'), label: t.docs.authentication}, {href: l('/docs/api/responses'), label: t.docs.responses}, {href: l('/docs/streaming'), label: t.docs.streaming}, {href: l('/models'), label: t.nav.models}, {href: l('/integrations'), label: t.nav.integrations}]},
    {cls: 'd', title: t.footerResources, links: [...resourceSlugs.map(slug => ({href: l(`/resources/${slug}`), label: t.resources[slug]})), {href: l('/contact'), label: t.nav.contact}]},
  ];
  return <footer className="foot"><div className="wrap"><div className="g">
    <div className="f1"><Link className="brand" href={l('')}><Mark/>Another</Link><p>{t.footerTag}</p><OpenAppButton locale={locale}/></div>
    {columns.map(column => <nav key={column.title} className={`fc ${column.cls}`} aria-label={column.title}><h2>{column.title}</h2>{column.links.map(link => link.external ? <a key={link.href} href={link.href}>{link.label}</a> : <Link key={link.href} href={link.href}>{link.label}</Link>)}</nav>)}
    <div className="wordmark" aria-hidden="true">Another</div>
    <div className="base mono"><span>© {new Date().getFullYear()} Another</span><span>another.camer.digital</span></div>
  </div></div></footer>;
}
