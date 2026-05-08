import { describe, expect, it } from 'vitest';
import { Subscribers } from './subscribers';

describe('Subscribers collection', () => {
  it('has slug "subscribers"', () => {
    expect(Subscribers.slug).toBe('subscribers');
  });

  it('has required email field with email type', () => {
    const fields = Subscribers.fields as Array<{ name: string; type: string; required?: boolean }>;
    const email = fields.find((f) => f.name === 'email');
    expect(email).toBeDefined();
    expect(email!.type).toBe('email');
    expect(email!.required).toBe(true);
  });

  it('has status field with 3 options', () => {
    const fields = Subscribers.fields as Array<{ name: string; type: string; options?: unknown[] }>;
    const status = fields.find((f) => f.name === 'status');
    expect(status).toBeDefined();
    expect(status!.type).toBe('select');
    expect(status!.options).toHaveLength(3);
  });

  it('has source field with 4 options', () => {
    const fields = Subscribers.fields as Array<{ name: string; type: string; options?: unknown[] }>;
    const source = fields.find((f) => f.name === 'source');
    expect(source).toBeDefined();
    expect(source!.options).toHaveLength(4);
  });

  it('defaults status to active', () => {
    const fields = Subscribers.fields as Array<{ name: string; defaultValue?: unknown }>;
    const status = fields.find((f) => f.name === 'status');
    expect(status!.defaultValue).toBe('active');
  });

  it('defaults source to manual', () => {
    const fields = Subscribers.fields as Array<{ name: string; defaultValue?: unknown }>;
    const source = fields.find((f) => f.name === 'source');
    expect(source!.defaultValue).toBe('manual');
  });

  it('uses tenant-scoped access controls', () => {
    expect(Subscribers.access?.read).toBeDefined();
    expect(Subscribers.access?.create).toBeDefined();
    expect(Subscribers.access?.update).toBeDefined();
    expect(Subscribers.access?.delete).toBeDefined();
  });

  it('has index on email field for lookup performance', () => {
    // The Payload v3 postgres adapter does not support collection-level
    // `indexes` with MongoDB-style field maps. Uniqueness per tenant is
    // enforced via the `email` field index + the multi-tenant plugin's
    // tenant scoping at the access-control layer.
    const fields = Subscribers.fields as Array<{ name: string; index?: boolean }>;
    const email = fields.find((f) => f.name === 'email');
    expect(email?.index).toBe(true);
    expect((Subscribers as { indexes?: unknown }).indexes).toBeUndefined();
  });

  it('has no versioning (not a content collection)', () => {
    expect(Subscribers.versions).toBeUndefined();
  });
});
