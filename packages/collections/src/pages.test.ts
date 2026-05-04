import { describe, expect, it } from 'vitest';
import { Pages } from './pages';

describe('Pages collection', () => {
  it('has slug "pages"', () => {
    expect(Pages.slug).toBe('pages');
  });

  it('has required content fields', () => {
    const fieldNames = Pages.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('layout');
  });

  it('has SEO fields', () => {
    const hasCollapsible = Pages.fields.some(
      (f) => 'type' in f && f.type === 'collapsible',
    );
    expect(hasCollapsible).toBe(true);
  });

  it('layout field has type "blocks" with 5 block types', () => {
    const layout = Pages.fields.find(
      (f) => 'name' in f && f.name === 'layout',
    );
    expect(layout).toBeDefined();
    if (layout && 'type' in layout) {
      expect(layout.type).toBe('blocks');
    }
    if (layout && 'blocks' in layout && Array.isArray(layout.blocks)) {
      const slugs = layout.blocks.map((b: any) => b.slug);
      expect(slugs).toContain('hero');
      expect(slugs).toContain('contentSection');
      expect(slugs).toContain('cta');
      expect(slugs).toContain('features');
      expect(slugs).toContain('faq');
      expect(slugs).toHaveLength(5);
    }
  });

  it('has publishing fields', () => {
    const fieldNames = Pages.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
  });
});
