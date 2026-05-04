import { describe, expect, it } from 'vitest';
import { Posts } from './posts';

describe('Posts collection', () => {
  it('has slug "posts"', () => {
    expect(Posts.slug).toBe('posts');
  });

  it('uses title as admin useAsTitle', () => {
    expect(Posts.admin?.useAsTitle).toBe('title');
  });

  it('has required content fields', () => {
    const fieldNames = Posts.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('body');
    expect(fieldNames).toContain('excerpt');
    expect(fieldNames).toContain('author');
    expect(fieldNames).toContain('tags');
    expect(fieldNames).toContain('featuredImage');
    expect(fieldNames).toContain('readingTime');
  });

  it('has publishing fields', () => {
    const fieldNames = Posts.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
  });

  it('has SEO fields (collapsible group)', () => {
    const hasCollapsible = Posts.fields.some(
      (f) => 'type' in f && f.type === 'collapsible',
    );
    expect(hasCollapsible).toBe(true);
  });

  it('enables versioning with drafts', () => {
    expect(Posts.versions).toBeDefined();
    if (typeof Posts.versions === 'object' && Posts.versions !== null) {
      expect(Posts.versions.drafts).toBe(true);
    }
  });

  it('has beforeChange and afterChange hooks', () => {
    expect(Posts.hooks?.beforeChange?.length).toBeGreaterThanOrEqual(2);
    expect(Posts.hooks?.afterChange?.length).toBeGreaterThanOrEqual(1);
  });
});
