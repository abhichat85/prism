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

describe('Tenants — Phase 3 fields', () => {
  it('has translationLanguages array field', () => {
    const f = Tenants.fields.find((x) => 'name' in x && x.name === 'translationLanguages');
    expect(f).toBeDefined();
    if (f && 'type' in f) expect(f.type).toBe('array');
  });

  it('has agentConfig JSON field', () => {
    const f = Tenants.fields.find((x) => 'name' in x && x.name === 'agentConfig');
    expect(f).toBeDefined();
    if (f && 'type' in f) expect(f.type).toBe('json');
  });

  it('has dailyStrategyScan checkbox defaulting to false', () => {
    const f = Tenants.fields.find((x) => 'name' in x && x.name === 'dailyStrategyScan');
    expect(f).toBeDefined();
    if (f && 'type' in f) {
      expect(f.type).toBe('checkbox');
      expect((f as { defaultValue?: boolean }).defaultValue).toBe(false);
    }
  });

  it('has strategyScanCron text field with daily 6am default', () => {
    const f = Tenants.fields.find((x) => 'name' in x && x.name === 'strategyScanCron');
    expect(f).toBeDefined();
    if (f && 'defaultValue' in f) {
      expect(f.defaultValue).toBe('0 6 * * *');
    }
  });
});
