interface SeedData {
  posts?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  newsletters?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  caseStudies?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  docs?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  snippets?: Array<{ id: string; slug: string; [k: string]: unknown }>;
  pages?: Array<{ id: string; slug: string; [k: string]: unknown }>;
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

function buildSlugCollection<T extends { id: string; slug: string }>(
  items: T[],
  prefix: string,
  incrementCount: (key: string) => void,
) {
  return {
    list: async () => {
      incrementCount(`${prefix}.list`);
      return buildList(items);
    },
    bySlug: async (slug: string) => {
      incrementCount(`${prefix}.bySlug`);
      return items.find((p) => p.slug === slug) ?? null;
    },
    byId: async (id: string) => {
      incrementCount(`${prefix}.byId`);
      const found = items.find((p) => p.id === id);
      if (!found) throw new Error(`Mock: ${prefix} id ${id} not found`);
      return found;
    },
  };
}

export const createMockPrismClient = (seed: SeedData = {}) => {
  const callCounts = new Map<string, number>();
  const incrementCount = (key: string) => {
    callCounts.set(key, (callCounts.get(key) ?? 0) + 1);
  };

  return {
    posts: buildSlugCollection(seed.posts ?? [], 'posts', incrementCount),
    newsletters: buildSlugCollection(seed.newsletters ?? [], 'newsletters', incrementCount),
    caseStudies: buildSlugCollection(seed.caseStudies ?? [], 'caseStudies', incrementCount),
    docs: buildSlugCollection(seed.docs ?? [], 'docs', incrementCount),
    snippets: buildSlugCollection(seed.snippets ?? [], 'snippets', incrementCount),
    pages: buildSlugCollection(seed.pages ?? [], 'pages', incrementCount),
    tags: {
      list: async () => {
        incrementCount('tags.list');
        return buildList(seed.tags ?? []);
      },
    },
    media: {
      list: async () => {
        incrementCount('media.list');
        return buildList(seed.media ?? []);
      },
    },
    tenants: {
      list: async () => {
        incrementCount('tenants.list');
        return buildList(seed.tenants ?? []);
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
