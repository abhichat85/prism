import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';

interface AuditUser {
  id: string;
  role?: string;
  isAiAgent?: boolean;
}

function getActorType(user: AuditUser | null | undefined): 'human' | 'agent' | 'system' {
  if (!user) return 'system';
  if (user.isAiAgent) return 'agent';
  return 'human';
}

function diffFields(
  prev: Record<string, unknown> | null | undefined,
  next: Record<string, unknown>,
): { oldValue: Record<string, unknown>; newValue: Record<string, unknown> } | null {
  if (!prev) return null;
  const oldValue: Record<string, unknown> = {};
  const newValue: Record<string, unknown> = {};
  const skipKeys = new Set(['updatedAt', 'createdAt', '_verificationToken', 'salt', 'hash']);

  for (const key of Object.keys(next)) {
    if (skipKeys.has(key)) continue;
    const prevVal = prev[key];
    const nextVal = next[key];
    if (JSON.stringify(prevVal) !== JSON.stringify(nextVal)) {
      oldValue[key] = prevVal;
      newValue[key] = nextVal;
    }
  }
  if (Object.keys(newValue).length === 0) return null;
  return { oldValue, newValue };
}

export function createAuditLogger(collectionSlug: string): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, operation, req }) => {
    try {
      const user = req.user as AuditUser | undefined;
      const isPublish =
        doc._status === 'published' && previousDoc?._status !== 'published';
      const action = isPublish ? 'publish' : operation === 'create' ? 'create' : 'update';

      const diff = diffFields(previousDoc, doc);
      const tenantId =
        typeof doc.tenant === 'object' && doc.tenant !== null
          ? (doc.tenant as { id: string }).id
          : doc.tenant;

      await req.payload.create({
        collection: 'audit-events',
        data: {
          actor: user?.id ?? null,
          actorType: getActorType(user),
          action,
          collection: collectionSlug,
          docId: String(doc.id),
          docTitle: doc.title ?? doc.subject ?? doc.name ?? doc.email ?? String(doc.id),
          tenantId: tenantId ? String(tenantId) : null,
          oldValue: diff?.oldValue ?? null,
          newValue: diff?.newValue ?? null,
          ipAddress: req.headers?.get?.('x-forwarded-for') ?? req.headers?.get?.('x-real-ip') ?? null,
          userAgent: req.headers?.get?.('user-agent') ?? null,
          timestamp: new Date().toISOString(),
        },
      });
    } catch {
      // Audit logging must never block the operation
    }
  };
}

export function createAuditDeleteLogger(collectionSlug: string): CollectionAfterDeleteHook {
  return async ({ doc, req }) => {
    try {
      const user = req.user as AuditUser | undefined;
      const tenantId =
        typeof doc.tenant === 'object' && doc.tenant !== null
          ? (doc.tenant as { id: string }).id
          : doc.tenant;

      await req.payload.create({
        collection: 'audit-events',
        data: {
          actor: user?.id ?? null,
          actorType: getActorType(user),
          action: 'delete',
          collection: collectionSlug,
          docId: String(doc.id),
          docTitle: doc.title ?? doc.subject ?? doc.name ?? String(doc.id),
          tenantId: tenantId ? String(tenantId) : null,
          oldValue: doc,
          newValue: null,
          ipAddress: req.headers?.get?.('x-forwarded-for') ?? null,
          userAgent: req.headers?.get?.('user-agent') ?? null,
          timestamp: new Date().toISOString(),
        },
      });
    } catch {
      // Audit logging must never block
    }
  };
}
