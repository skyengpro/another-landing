import type {Locale} from '../site';
import SiteFooter from './site-footer';
import SiteHeader from './site-header';
import {Skip} from './skip';

/** The frame of an inner page: the header, one `main` inside the 12-column wrap, the footer. A wide child needs `min-w-0` or its own scroll box. */
export default function Shell({locale, path, children}: {locale: Locale; path: string; children: React.ReactNode}) {
  return <>
    <Skip locale={locale}/>
    <SiteHeader locale={locale} path={path}/>
    <main id="main"><div className="wrap">{children}</div></main>
    <SiteFooter locale={locale}/>
  </>;
}
