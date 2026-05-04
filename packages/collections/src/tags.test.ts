import { describe, expect, it } from 'vitest';
import { Tags } from './tags';

describe('Tags collection', () => {
  it('has slug "tags"', () => {
    expect(Tags.slug).toBe('tags');
  });

  it('has required fields', () => {
    const fieldNames = Tags.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('label');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('color');
    expect(fieldNames).toContain('description');
  });

  it('allows public read access', () => {
    expect(Tags.access?.read).toBeDefined();
  });
});
