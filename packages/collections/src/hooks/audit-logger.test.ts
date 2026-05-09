import { describe, expect, it, vi } from 'vitest';
import { createAuditLogger, createAuditDeleteLogger } from './audit-logger';

function mockReq(user?: { id: string; role?: string; isAiAgent?: boolean }) {
  return {
    user,
    payload: { create: vi.fn().mockResolvedValue({ id: 'event-1' }) },
    headers: { get: vi.fn().mockReturnValue(null) },
  };
}

describe('createAuditLogger', () => {
  const hook = createAuditLogger('posts');

  it('logs a create action', async () => {
    const req = mockReq({ id: 'user-1', role: 'editor' });
    await hook({ data: {} as never,
      doc: { id: 'p1', title: 'Hello', tenant: 't1' },
      previousDoc: undefined as never,
      operation: 'create',
      req: req as never,
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(req.payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'audit-events',
        data: expect.objectContaining({
          action: 'create',
          actorType: 'human',
          collection: 'posts',
          docId: 'p1',
        }),
      }),
    );
  });

  it('logs publish when _status transitions', async () => {
    const req = mockReq({ id: 'user-1', role: 'admin' });
    await hook({ data: {} as never,
      doc: { id: 'p1', title: 'Hello', _status: 'published', tenant: 't1' },
      previousDoc: { id: 'p1', title: 'Hello', _status: 'draft', tenant: 't1' },
      operation: 'update',
      req: req as never,
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(req.payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: 'publish' }),
      }),
    );
  });

  it('identifies AI agent actors', async () => {
    const req = mockReq({ id: 'agent-1', role: 'author', isAiAgent: true });
    await hook({ data: {} as never,
      doc: { id: 'p1', title: 'AI Post', tenant: 't1' },
      previousDoc: undefined as never,
      operation: 'create',
      req: req as never,
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(req.payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ actorType: 'agent' }),
      }),
    );
  });

  it('never throws even if create fails', async () => {
    const req = mockReq({ id: 'user-1' });
    (req.payload.create as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('db down'));
    await expect(
      hook({
        data: {} as never,
        doc: { id: 'p1', title: 'X', tenant: 't1' },
        previousDoc: undefined as never,
        operation: 'create',
        req: req as never,
        collection: { slug: 'posts' } as never,
        context: {} as never,
      }),
    ).resolves.toBeUndefined();
  });

  it('extracts tenantId from object tenant field', async () => {
    const req = mockReq({ id: 'user-1' });
    await hook({ data: {} as never,
      doc: { id: 'p1', title: 'X', tenant: { id: 't99' } },
      previousDoc: undefined as never,
      operation: 'create',
      req: req as never,
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(req.payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ tenantId: 't99' }),
      }),
    );
  });
});

describe('createAuditDeleteLogger', () => {
  const hook = createAuditDeleteLogger('posts');

  it('logs a delete action', async () => {
    const req = mockReq({ id: 'user-1', role: 'admin' });
    await hook({
      doc: { id: 'p1', title: 'Removed', tenant: 't1' },
      req: req as never,
      id: 'p1',
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(req.payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'delete',
          docId: 'p1',
        }),
      }),
    );
  });
});
