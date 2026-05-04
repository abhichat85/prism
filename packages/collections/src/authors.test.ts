import { describe, expect, it } from 'vitest';
import { Authors } from './authors';

describe('Authors collection', () => {
  it('has slug "authors"', () => {
    expect(Authors.slug).toBe('authors');
  });

  it('is configured for auth', () => {
    expect(Authors.auth).toBeDefined();
    expect(typeof Authors.auth).toBe('object');
  });

  it('has the required fields', () => {
    const fieldNames = Authors.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );

    expect(fieldNames).toContain('name');
    expect(fieldNames).toContain('role');
    expect(fieldNames).toContain('tenants');
    expect(fieldNames).toContain('isAiAgent');
    expect(fieldNames).toContain('socialLinks');
  });

  it('uses email as admin title', () => {
    expect(Authors.admin?.useAsTitle).toBe('email');
  });

  it('exposes role enum with all 4 values', () => {
    const roleField = Authors.fields.find(
      (f) => 'name' in f && f.name === 'role',
    ) as { options: Array<{ value: string }> } | undefined;
    expect(roleField?.options.map((o) => o.value).sort()).toEqual([
      'admin',
      'author',
      'editor',
      'viewer',
    ]);
  });
});
