import useSWR from 'swr';
import { usePrismContext } from '../context';

export function useNewsletter(slugOrId: string) {
  const { client } = usePrismContext();
  const key = slugOrId ? ['prism', 'newsletters', 'get', slugOrId] : null;

  const { data, error, isLoading } = useSWR(key, async () => {
    return client.newsletters.bySlug(slugOrId);
  });

  return {
    newsletter: data ?? null,
    isLoading,
    error,
  };
}
