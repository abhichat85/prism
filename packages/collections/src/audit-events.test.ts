import { describe, expect, it } from 'vitest';
import { AuditEvents } from './audit-events';

describe('AuditEvents collection', () => {
  it('has slug "audit-events"', () => {
    expect(AuditEvents.slug).toBe('audit-events');
  });

  it('is read-only for non-admins (create/update/delete denied)', () => {
    const noUser = { req: { user: null } } as never;
    const viewer = { req: { user: { role: 'viewer' } } } as never;
    expect((AuditEvents.access!.create as Function)(noUser)).toBe(false);
    expect((AuditEvents.access!.update as Function)(viewer)).toBe(false);
    expect((AuditEvents.access!.delete as Function)(viewer)).toBe(false);
  });

  it('allows admin read', () => {
    const admin = { req: { user: { role: 'admin' } } } as never;
    expect((AuditEvents.access!.read as Function)(admin)).toBe(true);
  });

  it('denies non-admin read', () => {
    const editor = { req: { user: { role: 'editor' } } } as never;
    expect((AuditEvents.access!.read as Function)(editor)).toBe(false);
  });

  it('has required fields: actorType, action, collection, docId, timestamp', () => {
    const fields = AuditEvents.fields as Array<{ name: string; required?: boolean }>;
    const requiredFields = ['actorType', 'action', 'collection', 'docId', 'timestamp'];
    for (const name of requiredFields) {
      const field = fields.find((f) => f.name === name);
      expect(field, `${name} should exist`).toBeDefined();
      expect(field!.required, `${name} should be required`).toBe(true);
    }
  });

  it('has no versioning', () => {
    expect(AuditEvents.versions).toBeUndefined();
  });

  it('has indexes on collection, tenantId, and timestamp', () => {
    const fields = AuditEvents.fields as Array<{ name: string; index?: boolean }>;
    expect(fields.find((f) => f.name === 'collection')!.index).toBe(true);
    expect(fields.find((f) => f.name === 'tenantId')!.index).toBe(true);
    expect(fields.find((f) => f.name === 'timestamp')!.index).toBe(true);
  });
});
