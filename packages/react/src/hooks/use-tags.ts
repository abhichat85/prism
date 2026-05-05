import useSWR from 'swr';
import { usePrismContext } from '../context';

export function useTags(options?: { limit?: number }) {
  const { client } = usePrismContext();
  const key = ['prism', 'tags', 'list', JSON.stringify(options ?? {})];

  const { data, error, isLoading } = useSWR(key, async () => {
    return client.tags.list(options ?? {});
  });

  return {
    tags: data?.docs ?? [],
    totalDocs: data?.totalDocs ?? 0,
    isLoading,
    error,
  };
}
