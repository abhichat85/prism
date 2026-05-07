import { createPrismClient } from '@prism/core';

export interface StaticParamsOptions {
  baseUrl: string;
  apiKey: string;
  collection?: string;
  limit?: number;
}

/**
 * Generate static params for all published content slugs.
 * Designed for Next.js App Router `generateStaticParams()`.
 */
export async function generateStaticParams(
  options: StaticParamsOptions,
): Promise<Array<{ slug: string }>> {
  const { baseUrl, apiKey, collection = 'posts', limit = 1000 } = options;

  const client = createPrismClient({ baseUrl, apiKey });
  const slugs: Array<{ slug: string }> = [];
  let page = 1;
  let hasMore = true;

  // biome-ignore lint/complexity/noBannedTypes: Function is the right type here for a generic .list() call
  type ListAccessor = { list: (q: { page: number; limit: number; depth: number }) => Promise<{ docs: Array<{ slug?: string }>; hasNextPage?: boolean; totalPages: number }> };
  const accessors = client as unknown as Record<string, ListAccessor>;

  while (hasMore && slugs.length < limit) {
    const accessor = accessors[collectionAccessor(collection)];
    if (!accessor) {
      throw new Error(`Unknown collection: ${collection}`);
    }
    const result = await accessor.list({
      page,
      limit: 100,
      depth: 0,
    });

    for (const doc of result.docs) {
      if ((doc as { slug?: string }).slug) {
        slugs.push({ slug: (doc as { slug: string }).slug });
      }
    }

    hasMore = result.hasNextPage ?? page < result.totalPages;
    page++;
  }

  return slugs;
}

function collectionAccessor(slug: string): string {
  const map: Record<string, string> = {
    posts: 'posts',
    newsletters: 'newsletters',
    'case-studies': 'caseStudies',
    docs: 'docs',
    snippets: 'snippets',
    pages: 'pages',
  };
  return map[slug] ?? slug;
}
