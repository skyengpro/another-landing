import type {MetadataRoute} from 'next';
import {storeUrl} from './extension';
import {getModels} from './models';
import {productSlugs} from './products';
import {docSlugs, resourceSlugs} from './sections';
import {solutionSlugs} from './solutions';
import {locales, siteUrl} from './site';

export const revalidate = 3600;

const draftPaths = new Set(['/resources/privacy']);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const models = await getModels();
  const pages: {path: string; changeFrequency: 'weekly' | 'daily' | 'monthly'; priority: number}[] = [
    {path: '', changeFrequency: 'weekly', priority: 1},
    {path: '/products', changeFrequency: 'weekly', priority: 0.9},
    ...productSlugs.map(slug => ({path: `/products/${slug}`, changeFrequency: 'weekly' as const, priority: 0.8})),
    {path: '/gateway', changeFrequency: 'weekly', priority: 0.9},
    {path: '/solutions', changeFrequency: 'monthly', priority: 0.8},
    ...solutionSlugs.map(slug => ({path: `/solutions/${slug}`, changeFrequency: 'monthly' as const, priority: 0.7})),
    {path: '/models', changeFrequency: 'daily', priority: 0.9},
    ...models.map(model => ({path: `/models/${model.slug}`, changeFrequency: 'weekly' as const, priority: 0.7})),
    {path: '/pricing', changeFrequency: 'weekly', priority: 0.9},
    {path: '/download', changeFrequency: 'weekly', priority: 0.8},
    ...(storeUrl ? [{path: '/extension', changeFrequency: 'monthly' as const, priority: 0.6}] : []),
    {path: '/docs', changeFrequency: 'weekly', priority: 0.8},
    ...docSlugs.map(slug => ({path: `/docs/${slug}`, changeFrequency: 'monthly' as const, priority: 0.7})),
    {path: '/resources', changeFrequency: 'monthly', priority: 0.5},
    ...resourceSlugs.map(slug => ({path: `/resources/${slug}`, changeFrequency: 'monthly' as const, priority: 0.5})),
    {path: '/contact', changeFrequency: 'monthly', priority: 0.5},
    {path: '/integrations', changeFrequency: 'monthly', priority: 0.7},
    {path: '/integrations/opencode', changeFrequency: 'monthly', priority: 0.6},
    {path: '/integrations/mcp', changeFrequency: 'monthly', priority: 0.6},
  ];
  const lastModified = new Date();
  // The privacy page is noindex while it is a draft: keep it out of the sitemap. Remove this line when the owner fills in its placeholders.
  const listed = pages.filter(page => !draftPaths.has(page.path));
  return listed.flatMap(page => locales.map(locale => ({
    url: `${siteUrl}/${locale}${page.path}`,
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
    alternates: {languages: Object.fromEntries(locales.map(l => [l, `${siteUrl}/${l}${page.path}`]))},
  })));
}
