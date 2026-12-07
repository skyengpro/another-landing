import type {Locale} from '../site';
import SiteFooter from './site-footer';
import SiteHeader from './site-header';

/** The frame of an inner page: the header, one `main`, the footer. */
export default function Shell({locale, path, children}: {locale: Locale; path: string; children: React.ReactNode}) {
  return <div className="mx-auto max-w-[1240px] overflow-hidden px-4 pt-[18px] sm:px-7 sm:pt-[26px]">
    <SiteHeader locale={locale} path={path}/>
    <main className="mt-3 sm:mt-[22px]">{children}</main>
    <SiteFooter locale={locale}/>
  </div>;
}
