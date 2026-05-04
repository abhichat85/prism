import { describe, expect, it } from 'vitest';
import { mockPost, mockTenant } from './fixtures';
import { createMockPrismClient } from './mock-client';

describe('createMockPrismClient', () => {
  it('returns seeded posts', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    const result = await client.posts.list();
    expect(result.docs).toHaveLength(1);
    expect(result.docs[0]?.slug).toBe(mockPost.slug);
  });

  it('looks up post by slug', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    const post = await client.posts.bySlug(mockPost.slug);
    expect(post).toEqual(mockPost);
  });

  it('returns null when slug not found', async () => {
    const client = createMockPrismClient({ posts: [] });
    expect(await client.posts.bySlug('missing')).toBeNull();
  });

  it('returns seeded tenants', async () => {
    const client = createMockPrismClient({ tenants: [mockTenant] });
    const result = await client.tenants.list();
    expect(result.docs).toHaveLength(1);
  });

  it('counts call invocations', async () => {
    const client = createMockPrismClient({ posts: [mockPost] });
    await client.posts.list();
    await client.posts.list();
    await client.posts.bySlug(mockPost.slug);
    expect(client.__callCount('posts.list')).toBe(2);
    expect(client.__callCount('posts.bySlug')).toBe(1);
  });
});
