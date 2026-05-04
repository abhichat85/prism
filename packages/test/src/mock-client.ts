interface SeedData {
  posts?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  tags?: Array<{ id: string; [k: string]: unknown }>;
  media?: Array<{ id: string; [k: string]: unknown }>;
  tenants?: Array<{ id: string; [k: string]: unknown }>;
}

const buildList = <T>(docs: T[]) => ({
  docs,
  totalDocs: docs.length,
  page: 1,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
});

export const createMockPrismClient = (seed: SeedData = {}) => {
  const callCounts = new Map<string, number>();
  const incrementCount = (key: string) => {
    callCounts.set(key, (callCounts.get(key) ?? 0) + 1);
  };

  const posts = seed.posts ?? [];
  const tags = seed.tags ?? [];
  const media = seed.media ?? [];
  const tenants = seed.tenants ?? [];

  return {
    posts: {
      list: async () => {
        incrementCount('posts.list');
        return buildList(posts);
      },
      bySlug: async (slug: string) => {
        incrementCount('posts.bySlug');
        return posts.find((p) => p.slug === slug) ?? null;
      },
      byId: async (id: string) => {
        incrementCount('posts.byId');
        const found = posts.find((p) => p.id === id);
        if (!found) throw new Error(`Mock: post id ${id} not found`);
        return found;
      },
    },
    tags: {
      list: async () => {
        incrementCount('tags.list');
        return buildList(tags);
      },
    },
    media: {
      list: async () => {
        incrementCount('media.list');
        return buildList(media);
      },
    },
    tenants: {
      list: async () => {
        incrementCount('tenants.list');
        return buildList(tenants);
      },
    },
    raw: async <T>() => {
      incrementCount('raw');
      return {} as T;
    },
    __callCount: (key: string) => callCounts.get(key) ?? 0,
    __resetCounts: () => callCounts.clear(),
  };
};

export type MockPrismClient = ReturnType<typeof createMockPrismClient>;
