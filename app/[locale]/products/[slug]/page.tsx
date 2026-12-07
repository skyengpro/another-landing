import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {StatusTag} from '../../../components/rows';
import {TopicBody} from '../../../components/topic';
import Shell from '../../../components/shell';
import {Breadcrumbs, ButtonLink, ContactButton, JsonLd, OpenAppButton, PageIntro, secondaryButton} from '../../../components/ui';
import {ui} from '../../../i18n';
import {productSlugs, products, productsPage, type ProductSlug} from '../../../products';
import {isLocale, locales, pageMetadata, siteUrl, webAppUrl} from '../../../site';

const isSlug = (value: string): value is ProductSlug => (productSlugs as readonly string[]).includes(value);

export function generateStaticParams() { return locales.flatMap(locale => productSlugs.map(slug => ({locale, slug}))); }
export const dynamicParams = false;

export async function generateMetadata({params}: {params: Promise<{locale: string; slug: string}>}): Promise<Metadata> {
  const {locale, slug} = await params;
  if (!isLocale(locale) || !isSlug(slug)) return {};
  const product = products[locale][slug];
  return pageMetadata(locale, `/products/${slug}`, product.name, product.description);
}

export default async function Page({params}: {params: Promise<{locale: string; slug: string}>}) {
  const {locale, slug} = await params;
  if (!isLocale(locale) || !isSlug(slug)) notFound();
  const product = products[locale][slug];
  const t = productsPage[locale];
  const url = `${siteUrl}/${locale}${product.path}`;
  const data = slug === 'another-app'
    ? {'@type': 'SoftwareApplication', applicationCategory: 'ProductivityApplication', operatingSystem: 'Windows, macOS, Linux, Android, iOS, Web', url: webAppUrl}
    : {'@type': 'Service', serviceType: product.tag, url};
  return <Shell locale={locale} path={product.path}>
    <Breadcrumbs locale={locale} trail={[{name: ui[locale].nav.products, path: '/products'}, {name: product.name, path: product.path}]}/>
    <PageIntro eyebrow={<>{product.tag} · <StatusTag locale={locale} status={product.status}/></>} title={product.name} lead={product.lead}>
      <OpenAppButton locale={locale}/>
      <ContactButton locale={locale} secondary/>
      {product.more && <ButtonLink {...secondaryButton} href={`/${locale}${product.more.href}`}>{product.more.label}</ButtonLink>}
      <ButtonLink {...secondaryButton} href={`/${locale}/products`}>{t.openProduct}</ButtonLink>
    </PageIntro>
    <TopicBody locale={locale} id={slug} sections={product.sections} reading={product.reading}/>
    <JsonLd data={{'@context': 'https://schema.org', ...data, name: product.name, description: product.description, inLanguage: locale, provider: {'@type': 'Organization', name: 'Another', url: siteUrl}}}/>
  </Shell>;
}
