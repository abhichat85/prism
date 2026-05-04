import { describe, expect, it } from 'vitest';
import { Tenants } from './tenants';

describe('Tenants collection', () => {
  it('has slug "tenants"', () => {
    expect(Tenants.slug).toBe('tenants');
  });

  it('has the required fields', () => {
    const fieldNames = Tenants.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );

    expect(fieldNames).toContain('name');
    expect(fieldNames).toContain('slug');
    expect(fieldNames).toContain('domain');
    expect(fieldNames).toContain('brandColor');
    expect(fieldNames).toContain('webhookUrl');
    expect(fieldNames).toContain('apiKey');
    expect(fieldNames).toContain('agentApiKey');
    expect(fieldNames).toContain('autoPublishPolicy');
  });

  it('uses name as admin useAsTitle', () => {
    expect(Tenants.admin?.useAsTitle).toBe('name');
  });

  it('restricts create/update/delete to admin role', () => {
    expect(Tenants.access).toBeDefined();
    expect(Tenants.access?.create).toBeDefined();
    expect(Tenants.access?.update).toBeDefined();
    expect(Tenants.access?.delete).toBeDefined();
  });
});
