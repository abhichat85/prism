import { describe, expect, it } from 'vitest';
import { Snippets } from './snippets';

describe('Snippets collection', () => {
  it('has slug "snippets"', () => {
    expect(Snippets.slug).toBe('snippets');
  });

  it('has required content fields', () => {
    const fieldNames = Snippets.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('title');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('language');
    expect(fieldNames).toContain('code');
    expect(fieldNames).toContain('description');
    expect(fieldNames).toContain('tags');
  });

  it('language field has correct options', () => {
    const langField = Snippets.fields.find(
      (f) => 'name' in f && f.name === 'language',
    );
    expect(langField).toBeDefined();
    if (langField && 'options' in langField && Array.isArray(langField.options)) {
      const values = langField.options.map((o: any) =>
        typeof o === 'string' ? o : o.value,
      );
      expect(values).toContain('typescript');
      expect(values).toContain('python');
      expect(values).toContain('bash');
    }
  });

  it('code field has type "code"', () => {
    const codeField = Snippets.fields.find(
      (f) => 'name' in f && f.name === 'code',
    );
    expect(codeField).toBeDefined();
    if (codeField && 'type' in codeField) {
      expect(codeField.type).toBe('code');
    }
  });

  it('has publishing fields', () => {
    const fieldNames = Snippets.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fieldNames).toContain('reviewStatus');
    expect(fieldNames).toContain('publishedAt');
  });
});
