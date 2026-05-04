import { describe, expect, it } from 'vitest';
import { seoFields } from './seo';

describe('seoFields', () => {
  it('returns a single collapsible group named seo', () => {
    const fields = seoFields();
    expect(fields).toHaveLength(1);
    const group = fields[0];
    expect(group).toBeDefined();
    if (group && 'type' in group) {
      expect(group.type).toBe('collapsible');
    }
  });

  it('contains seoTitle, seoDescription, canonicalUrl, ogImage inside the group', () => {
    const fields = seoFields();
    const group = fields[0];
    if (group && 'fields' in group) {
      const names = group.fields.flatMap((f: { name?: string }) =>
        f.name ? [f.name] : [],
      );
      expect(names).toContain('seoTitle');
      expect(names).toContain('seoDescription');
      expect(names).toContain('canonicalUrl');
      expect(names).toContain('ogImage');
    }
  });

  it('seoTitle has maxLength 70', () => {
    const fields = seoFields();
    const group = fields[0];
    if (group && 'fields' in group) {
      const seoTitle = group.fields.find(
        (f: { name?: string }) => f.name === 'seoTitle',
      );
      expect(seoTitle).toBeDefined();
      if (seoTitle && 'maxLength' in seoTitle) {
        expect(seoTitle.maxLength).toBe(70);
      }
    }
  });

  it('seoDescription has maxLength 160', () => {
    const fields = seoFields();
    const group = fields[0];
    if (group && 'fields' in group) {
      const seoDescription = group.fields.find(
        (f: { name?: string }) => f.name === 'seoDescription',
      );
      expect(seoDescription).toBeDefined();
      if (seoDescription && 'maxLength' in seoDescription) {
        expect(seoDescription.maxLength).toBe(160);
      }
    }
  });
});
