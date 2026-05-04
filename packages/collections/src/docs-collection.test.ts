import { describe, expect, it } from 'vitest';
import { DocsCollection } from './docs-collection';

describe('DocsCollection', () => {
  it('has slug "docs"', () => {
    expect(DocsCollection.slug).toBe('docs');
  });

  it('has required content fields', () => {
    const fieldNames = DocsCollection.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('body');
    expect(fieldNames).toContain('section');
    expect(fieldNames).toContain('order');
    expect(fieldNames).toContain('versionTag');
  });

  it('has publishedAt but NOT reviewStatus', () => {
    const fieldNames = DocsCollection.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('publishedAt');
    expect(fieldNames).not.toContain('reviewStatus');
  });

  it('has the correct default columns', () => {
    expect(DocsCollection.admin?.defaultColumns).toEqual([
      'title', 'section', 'order', 'versionTag', '_status',
    ]);
  });
});
