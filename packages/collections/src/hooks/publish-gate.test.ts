import { describe, expect, it, vi } from 'vitest';
import { createPublishGate } from './publish-gate';

const makeMockReq = (tenantPolicy: string = 'review_required') => ({
  payload: {
    findByID: vi.fn().mockResolvedValue({
      autoPublishPolicy: tenantPolicy,
    }),
  },
});

describe('createPublishGate', () => {
  const publishGate = createPublishGate();

  it('blocks publish when reviewStatus is not approved', async () => {
    const data = { _status: 'published', reviewStatus: 'draft', tenant: 't1' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: makeMockReq(),
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result._status).toBe('draft');
  });

  it('allows publish when reviewStatus is approved', async () => {
    const data = { _status: 'published', reviewStatus: 'approved', tenant: 't1' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: makeMockReq(),
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result._status).toBe('published');
  });

  it('auto-publishes when tenant has auto_publish policy', async () => {
    const data = { _status: 'published', reviewStatus: 'draft', tenant: 't1' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: makeMockReq('auto_publish'),
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result._status).toBe('published');
    expect(result.reviewStatus).toBe('approved');
  });

  it('does not interfere when _status is draft', async () => {
    const data = { _status: 'draft', reviewStatus: 'in_review', tenant: 't1' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: makeMockReq(),
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result._status).toBe('draft');
    expect(result.reviewStatus).toBe('in_review');
  });

  it('handles missing tenant gracefully (no auto-publish bypass)', async () => {
    const data = { _status: 'published', reviewStatus: 'draft' };
    const result = await publishGate({
      data,
      originalDoc: { _status: 'draft' },
      req: { payload: { findByID: vi.fn().mockResolvedValue(null) } },
      operation: 'update',
      collection: { slug: 'posts' },
    } as any);
    expect(result._status).toBe('draft');
  });
});
