import type {MetadataRoute} from 'next';
import {getModels} from './models';
import {locales, siteUrl} from './site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const models = await getModels();
  const pages: {path: string; changeFrequency: 'weekly' | 'daily' | 'monthly'; priority: number}[] = [
    {path: '', changeFrequency: 'weekly', priority: 1},
    {path: '/gateway', changeFrequency: 'weekly', priority: 0.9},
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
