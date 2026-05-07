import type { MetadataRoute } from 'next';
import { prism } from '@/lib/prism-client';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://prism.praxiomai.xyz';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`,                lastModified: new Date(), priority: 1.0 },
    { url: `${BASE_URL}/features`,        lastModified: new Date(), priority: 0.9 },
    { url: `${BASE_URL}/pricing`,         lastModified: new Date(), priority: 0.9 },
    { url: `${BASE_URL}/blog`,            lastModified: new Date(), priority: 0.8 },
    { url: `${BASE_URL}/case-studies`,    lastModified: new Date(), priority: 0.8 },
    { url: `${BASE_URL}/about`,           lastModified: new Date(), priority: 0.5 },
    { url: `${BASE_URL}/contact`,         lastModified: new Date(), priority: 0.5 },
    { url: `${BASE_URL}/legal/privacy`,   lastModified: new Date(), priority: 0.3 },
    { url: `${BASE_URL}/legal/terms`,     lastModified: new Date(), priority: 0.3 },
  ];

  const [posts, cases] = await Promise.all([
    prism.posts.list({ limit: 200, sort: '-publishedAt' }).catch(() => ({ docs: [] })),
    prism.caseStudies.list({ limit: 200, sort: '-publishedAt' }).catch(() => ({ docs: [] })),
  ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...posts.docs.map((p) => ({
      url: `${BASE_URL}/blog/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      priority: 0.7,
    })),
    ...cases.docs.map((c) => ({
      url: `${BASE_URL}/case-studies/${c.slug}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : new Date(),
      priority: 0.7,
    })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
