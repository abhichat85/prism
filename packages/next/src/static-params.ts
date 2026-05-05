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

  while (hasMore && slugs.length < limit) {
    const result = await (client as Record<string, { list: Function }>)[collectionAccessor(collection)].list({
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
