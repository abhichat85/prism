import { describe, expect, it } from 'vitest';
import { Distributions } from './distributions';

describe('Distributions collection', () => {
  it('has slug "distributions"', () => {
    expect(Distributions.slug).toBe('distributions');
  });

  it('has required sourcePost relationship to posts', () => {
    const fields = Distributions.fields as Array<{ name: string; type: string; relationTo?: string; required?: boolean }>;
    const sourcePost = fields.find((f) => f.name === 'sourcePost');
    expect(sourcePost).toBeDefined();
    expect(sourcePost!.type).toBe('relationship');
    expect(sourcePost!.relationTo).toBe('posts');
    expect(sourcePost!.required).toBe(true);
  });

  it('has platform select with 4 options', () => {
    const fields = Distributions.fields as Array<{ name: string; type: string; options?: unknown[] }>;
    const platform = fields.find((f) => f.name === 'platform');
    expect(platform).toBeDefined();
    expect(platform!.type).toBe('select');
    expect(platform!.options).toHaveLength(4);
  });

  it('has status field defaulting to draft', () => {
    const fields = Distributions.fields as Array<{ name: string; defaultValue?: unknown }>;
    const status = fields.find((f) => f.name === 'status');
    expect(status!.defaultValue).toBe('draft');
  });

  it('has required content textarea', () => {
    const fields = Distributions.fields as Array<{ name: string; type: string; required?: boolean }>;
    const content = fields.find((f) => f.name === 'content');
    expect(content!.type).toBe('textarea');
    expect(content!.required).toBe(true);
  });

  it('has read-only externalId and externalUrl fields', () => {
    const fields = Distributions.fields as Array<{ name: string; admin?: { readOnly?: boolean } }>;
    expect(fields.find((f) => f.name === 'externalId')!.admin!.readOnly).toBe(true);
    expect(fields.find((f) => f.name === 'externalUrl')!.admin!.readOnly).toBe(true);
  });

  it('uses tenant-scoped access', () => {
    expect(Distributions.access?.read).toBeDefined();
    expect(Distributions.access?.create).toBeDefined();
  });

  it('has no versioning', () => {
    expect(Distributions.versions).toBeUndefined();
  });
});
