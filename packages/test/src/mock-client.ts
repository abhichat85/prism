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
  contentBriefs?: Array<{ id: string; [k: string]: unknown }>;
  agentJobs?: Array<{ id: string; [k: string]: unknown }>;
  contentPerformance?: Array<{ id: string; [k: string]: unknown }>;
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
    contentBriefs: {
      list: async () => {
        incrementCount('contentBriefs.list');
        return buildList(seed.contentBriefs ?? []);
      },
      bySlug: async (_slug: string) => {
        incrementCount('contentBriefs.bySlug');
        return null;
      },
      byId: async (id: string) => {
        incrementCount('contentBriefs.byId');
        const found = (seed.contentBriefs ?? []).find((b) => b.id === id);
        if (!found) throw new Error(`Mock: contentBriefs id ${id} not found`);
        return found;
      },
    },

    agents: {
      triggerContent: async (briefId: string) => {
        incrementCount('agents.triggerContent');
        return { jobId: `mock-job-content-${briefId}` };
      },
      triggerRepurpose: async (postId: string) => {
        incrementCount('agents.triggerRepurpose');
        return { jobId: `mock-job-repurpose-${postId}` };
      },
      triggerTranslate: async (postId: string, _languages?: string[]) => {
        incrementCount('agents.triggerTranslate');
        return { jobId: `mock-job-translate-${postId}` };
      },
      job: async (id: string) => {
        incrementCount('agents.job');
        const found = (seed.agentJobs ?? []).find((j) => j.id === id);
        if (!found) throw new Error(`Mock: agentJob id ${id} not found`);
        return found;
      },
      triggerStrategy: async (tenantId?: string) => {
        incrementCount('agents.triggerStrategy');
        return { jobId: `mock-job-strategy-${tenantId ?? 'default'}` };
      },
    },

    contentPerformance: {
      list: async () => {
        incrementCount('contentPerformance.list');
        return buildList(seed.contentPerformance ?? []);
      },
      sendWebhook: async (_data: unknown) => {
        incrementCount('contentPerformance.sendWebhook');
        return { ok: true } as const;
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
