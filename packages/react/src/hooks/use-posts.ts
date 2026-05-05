import useSWR from 'swr';
import { usePrismContext } from '../context';

export interface UsePostsOptions {
  limit?: number;
  page?: number;
  sort?: string;
  where?: Record<string, unknown>;
}

export interface UsePostsResult {
  posts: unknown[];
  totalDocs: number;
  totalPages: number;
  isLoading: boolean;
  error: Error | undefined;
  mutate: () => void;
}

export interface UsePostResult {
  post: unknown | null;
  isLoading: boolean;
  error: Error | undefined;
}

export function usePosts(options?: UsePostsOptions): UsePostsResult {
  const { client } = usePrismContext();
  const key = ['prism', 'posts', 'list', JSON.stringify(options ?? {})];

  const { data, error, isLoading, mutate } = useSWR(key, async () => {
    return client.posts.list(options ?? {});
  });

  return {
    posts: data?.docs ?? [],
    totalDocs: data?.totalDocs ?? 0,
    totalPages: data?.totalPages ?? 0,
    isLoading,
    error,
    mutate,
  };
}

export function usePost(slugOrId: string): UsePostResult {
  const { client } = usePrismContext();
  const key = slugOrId ? ['prism', 'posts', 'get', slugOrId] : null;

  const { data, error, isLoading } = useSWR(key, async () => {
    return client.posts.bySlug(slugOrId);
  });

  return {
    post: data ?? null,
    isLoading,
    error,
  };
}
