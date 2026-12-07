import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import ProductCards from '../../components/product-cards';
import Shell from '../../components/shell';
import {Breadcrumbs, ButtonLink, JsonLd, OpenAppButton, PageIntro, secondaryButton} from '../../components/ui';
import {productIds, products, productsPage} from '../../products';
import {isLocale, locales, pageMetadata, siteUrl} from '../../site';

export function generateStaticParams() { return locales.map(locale => ({locale})); }

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(locale, '/products', productsPage[locale].title, productsPage[locale].description);
}

export default async function Page({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const t = productsPage[locale];
  return <Shell locale={locale} path="/products">
    <Breadcrumbs locale={locale} trail={[{name: t.title, path: '/products'}]}/>
    <PageIntro eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
      <OpenAppButton locale={locale}/>
      <ButtonLink {...secondaryButton} href={`/${locale}/solutions`}>{t.solutions}</ButtonLink>
    </PageIntro>
    <div className="sec-body"><ProductCards locale={locale}/></div>
    <JsonLd data={{'@context': 'https://schema.org', '@type': 'CollectionPage', name: t.title, url: `${siteUrl}/${locale}/products`, inLanguage: locale, mainEntity: {
      '@type': 'ItemList', name: t.itemList,
      itemListElement: productIds.map((id, index) => ({'@type': 'ListItem', position: index + 1, name: products[locale][id].name, url: `${siteUrl}/${locale}${products[locale][id].path}`})),
    }}}/>
  </Shell>;
}
