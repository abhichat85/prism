import { describe, expect, it } from 'vitest';
import { Media } from './media';

describe('Media collection', () => {
  it('has slug "media"', () => {
    expect(Media.slug).toBe('media');
  });

  it('configures upload', () => {
    expect(Media.upload).toBeDefined();
  });

  it('has required fields', () => {
    const fieldNames = Media.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('altText');
    expect(fieldNames).toContain('aiGenerated');
    expect(fieldNames).toContain('prompt');
    expect(fieldNames).toContain('model');
  });

  it('requires altText for accessibility', () => {
    const altField = Media.fields.find(
      (f) => 'name' in f && f.name === 'altText',
    ) as { required?: boolean } | undefined;
    expect(altField?.required).toBe(true);
  });
});
