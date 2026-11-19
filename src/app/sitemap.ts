import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/utils';
import { getMaterialCategories } from '@/server/services/materials';
import { getPublishedWorkSlugs } from '@/server/services/works';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, works] = await Promise.all([getMaterialCategories(), getPublishedWorkSlugs()]);
  const page = (path: string, priority: number, lastModified?: Date) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    priority,
  });

  return [
    page('/', 1),
    page('/materiais', 0.9),
    ...categories.map((c) => page(`/materiais/${c.slug}`, 0.8, c.updatedAt)),
    page('/trabalhos', 0.9),
    ...works.map((w) => page(`/trabalhos/${w.slug}`, 0.7, w.updatedAt)),
    page('/sobre', 0.6),
    page('/contato', 0.8),
  ];
}
