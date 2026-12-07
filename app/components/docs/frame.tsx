import Shell from '../shell';
import {Breadcrumbs, PageIntro} from '../ui';
import {docsUi} from '../../docs-i18n';
import type {DocSlug} from '../../sections';
import type {Locale} from '../../site';
import {Pager, Sidebar, Toc, type Titles} from './nav';

/**
 * The frame of every documentation page: header, breadcrumbs, intro, then the sidebar, the page and "On this page".
 * `current` is the page (none for the index); `path` has no locale, as `Shell` wants it.
 */
export default function DocsFrame({locale, path, current, titles, title, eyebrow, lead, toc, children}: {
  locale: Locale; path: string; current?: DocSlug; titles: Titles; title: string; eyebrow: string; lead: string;
  toc: {id: string; title: string}[]; children: React.ReactNode;
}) {
  const t = docsUi[locale];
  const trail = [{name: t.eyebrow, path: '/docs'}, ...(current ? [{name: title, path: `/docs/${current}`}] : [])];
  return <Shell locale={locale} path={path}>
    <Breadcrumbs locale={locale} trail={trail}/>
    <PageIntro eyebrow={eyebrow} title={title} lead={lead}/>
    <div className="docs">
      <aside className="docs-nav"><Sidebar locale={locale} titles={titles} current={current}/></aside>
      <div className="docs-main">{children}{current && <Pager locale={locale} current={current} titles={titles}/>}</div>
      <aside className="docs-toc"><Toc locale={locale} items={toc}/></aside>
    </div>
  </Shell>;
}
