import { describe, expect, it } from 'vitest';
import { defineContentCollection } from './content-collection';

describe('defineContentCollection', () => {
  const collection = defineContentCollection({
    slug: 'test-content',
    fields: [
      { name: 'title', type: 'text', required: true },
      { name: 'body', type: 'richText' },
    ],
    admin: { useAsTitle: 'title' },
  });

  it('sets the slug', () => {
    expect(collection.slug).toBe('test-content');
  });

  it('enables versions with drafts', () => {
    expect(collection.versions).toBeDefined();
    if (typeof collection.versions === 'object' && collection.versions !== null) {
      expect(collection.versions.drafts).toBe(true);
      expect(collection.versions.maxPerDoc).toBe(25);
    }
  });

  it('sets tenant-scoped access control', () => {
    expect(collection.access?.read).toBeDefined();
    expect(collection.access?.create).toBeDefined();
    expect(collection.access?.update).toBeDefined();
    expect(collection.access?.delete).toBeDefined();
  });

  it('injects publishing fields (reviewStatus + publishedAt) by default', () => {
    const allFieldNames = collection.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(allFieldNames).toContain('reviewStatus');
    expect(allFieldNames).toContain('publishedAt');
  });

  it('includes the user-provided fields', () => {
    const allFieldNames = collection.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(allFieldNames).toContain('title');
    expect(allFieldNames).toContain('body');
  });

  it('omits reviewStatus when includeReviewStatus is false', () => {
    const noReview = defineContentCollection({
      slug: 'docs',
      fields: [{ name: 'title', type: 'text' }],
      includeReviewStatus: false,
    });
    const allFieldNames = noReview.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(allFieldNames).not.toContain('reviewStatus');
    expect(allFieldNames).toContain('publishedAt');
  });

  it('includes SEO fields when includeSeoFields is true', () => {
    const withSeo = defineContentCollection({
      slug: 'posts',
      fields: [{ name: 'title', type: 'text' }],
      includeSeoFields: true,
    });
    const hasCollapsible = withSeo.fields.some(
      (f) => 'type' in f && f.type === 'collapsible',
    );
    expect(hasCollapsible).toBe(true);
  });

  it('has beforeChange and afterChange hooks', () => {
    expect(collection.hooks?.beforeChange).toBeDefined();
    expect(collection.hooks?.beforeChange?.length).toBeGreaterThanOrEqual(2);
    expect(collection.hooks?.afterChange).toBeDefined();
    expect(collection.hooks?.afterChange?.length).toBeGreaterThanOrEqual(1);
  });

  it('allows overriding versions config', () => {
    const custom = defineContentCollection({
      slug: 'custom',
      fields: [],
      versions: { drafts: true, maxPerDoc: 10 },
    });
    if (typeof custom.versions === 'object' && custom.versions !== null) {
      expect(custom.versions.maxPerDoc).toBe(10);
    }
  });

  it('passes admin config through', () => {
    expect(collection.admin?.useAsTitle).toBe('title');
  });
});
