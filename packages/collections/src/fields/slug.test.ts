import { describe, expect, it } from 'vitest';
import { slugField } from './slug';

describe('slugField', () => {
  const field = slugField();

  it('returns a text field named "slug"', () => {
    expect(field.name).toBe('slug');
    expect(field.type).toBe('text');
  });

  it('is required, unique, and indexed', () => {
    expect(field.required).toBe(true);
    expect(field.unique).toBe(true);
    expect(field.index).toBe(true);
  });

  it('has a validate function', () => {
    expect(field.validate).toBeTypeOf('function');
  });

  it('rejects slugs with uppercase or special chars', () => {
    const validate = field.validate as (val: string) => string | true;
    expect(validate('hello-world')).toBe(true);
    expect(validate('hello-world-123')).toBe(true);
    expect(typeof validate('Hello')).toBe('string');
    expect(typeof validate('hello world')).toBe('string');
    expect(typeof validate('hello_world')).toBe('string');
  });

  it('allows forward slashes when pathStyle is true', () => {
    const pathField = slugField({ pathStyle: true });
    const validate = pathField.validate as (val: string) => string | true;
    expect(validate('pricing/enterprise')).toBe(true);
    expect(validate('about')).toBe(true);
  });
});
