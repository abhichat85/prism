import { describe, expect, it } from 'vitest';
import { Newsletters } from './newsletters';

describe('Newsletters collection', () => {
  it('has slug "newsletters"', () => {
    expect(Newsletters.slug).toBe('newsletters');
  });

  it('has required content fields', () => {
    const fieldNames = Newsletters.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('subject');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('preheader');
    expect(fieldNames).toContain('body');
    expect(fieldNames).toContain('author');
    expect(fieldNames).toContain('tags');
    expect(fieldNames).toContain('sentAt');
    expect(fieldNames).toContain('recipientCount');
  });

  it('has publishing fields', () => {
    const fieldNames = Newsletters.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
  });

  it('uses subject as admin title', () => {
    expect(Newsletters.admin?.useAsTitle).toBe('subject');
  });
});
