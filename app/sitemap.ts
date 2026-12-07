import type {MetadataRoute} from 'next';
import {getModels} from './models';
import {docPaths, productSlugs} from './products';
import {solutionSlugs} from './solutions';
import {locales, siteUrl} from './site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const models = await getModels();
  const pages: {path: string; changeFrequency: 'weekly' | 'daily' | 'monthly'; priority: number}[] = [
    {path: '', changeFrequency: 'weekly', priority: 1},
    {path: '/products', changeFrequency: 'weekly', priority: 0.9},
    ...productSlugs.map(slug => ({path: `/products/${slug}`, changeFrequency: 'weekly' as const, priority: 0.8})),
    {path: '/gateway', changeFrequency: 'weekly', priority: 0.9},
    {path: '/solutions', changeFrequency: 'monthly', priority: 0.8},
    ...solutionSlugs.map(slug => ({path: `/solutions/${slug}`, changeFrequency: 'monthly' as const, priority: 0.7})),
    {path: '/docs', changeFrequency: 'weekly', priority: 0.8},
    ...docPaths.map(path => ({path: `/docs/${path}`, changeFrequency: 'weekly' as const, priority: 0.7})),
    {path: '/models', changeFrequency: 'daily', priority: 0.9},
    ...models.map(model => ({path: `/models/${model.id}`, changeFrequency: 'weekly' as const, priority: 0.7})),
    {path: '/integrations', changeFrequency: 'monthly', priority: 0.7},
    {path: '/integrations/opencode', changeFrequency: 'monthly', priority: 0.6},
    {path: '/integrations/mcp', changeFrequency: 'monthly', priority: 0.6},
  ];
  const lastModified = new Date();
  return pages.flatMap(page => locales.map(locale => ({
    url: `${siteUrl}/${locale}${page.path}`,
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
    alternates: {languages: Object.fromEntries(locales.map(l => [l, `${siteUrl}/${l}${page.path}`]))},
  })));
}
