import useSWR from 'swr';

export interface SearchResult {
  docId: string;
  collection: string;
  score: number;
  content: string;
  doc: { title: string | null; slug: string | null; publishedAt: string | null } | null;
}

export interface UseSemanticSearchOptions {
  baseUrl: string;
  apiKey: string;
  limit?: number;
  collection?: string;
}

export function useSemanticSearch(query: string, options: UseSemanticSearchOptions) {
  const { baseUrl, apiKey, limit = 10, collection } = options;
  const key = query.trim()
    ? ['prism', 'search', query, limit, collection]
    : null;

  const { data, error, isLoading } = useSWR(key, async () => {
    const url = new URL('/api/search', baseUrl);
    url.searchParams.set('q', query.trim());
    url.searchParams.set('limit', String(limit));
    if (collection) url.searchParams.set('collection', collection);

    const res = await fetch(url.toString(), {
      headers: { 'x-prism-api-key': apiKey },
    });
    if (!res.ok) throw new Error(`Search failed: ${res.status}`);
    const json = await res.json();
    return json as { results: SearchResult[]; total: number };
  });

  return {
    results: data?.results ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
  };
}
