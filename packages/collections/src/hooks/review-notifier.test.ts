import { describe, expect, it, vi } from 'vitest';
import { createReviewNotifier } from './review-notifier';

const hook = createReviewNotifier();

function mockReq(overrides: Record<string, unknown> = {}) {
  return {
    user: { name: 'John', email: 'john@prism.dev' },
    payload: {
      findByID: vi.fn().mockResolvedValue({ resendApiKey: 'key', domain: 'prism.dev', name: 'PRISM' }),
      find: vi.fn().mockResolvedValue({ docs: [{ email: 'editor@prism.dev' }] }),
    },
    ...overrides,
  };
}

describe('createReviewNotifier', () => {
  it('does nothing if reviewStatus is not in_review', async () => {
    const req = mockReq();
    const result = await hook({
      data: { reviewStatus: 'draft', tenant: 't1' },
      originalDoc: {},
      req: req as never,
      operation: 'update',
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(result.reviewStatus).toBe('draft');
    expect(req.payload.findByID).not.toHaveBeenCalled();
  });

  it('does nothing if already in_review (no transition)', async () => {
    const req = mockReq();
    const result = await hook({
      data: { reviewStatus: 'in_review', tenant: 't1' },
      originalDoc: { reviewStatus: 'in_review' },
      req: req as never,
      operation: 'update',
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(req.payload.findByID).not.toHaveBeenCalled();
    expect(result).toBeDefined();
  });

  it('looks up editors on transition to in_review', async () => {
    const req = mockReq();
    await hook({
      data: { reviewStatus: 'in_review', tenant: 't1', title: 'My Post' },
      originalDoc: { reviewStatus: 'draft' },
      req: req as never,
      operation: 'update',
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(req.payload.findByID).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'tenants', id: 't1' }),
    );
    expect(req.payload.find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'authors' }),
    );
  });

  it('returns data even if notification fails', async () => {
    const req = mockReq({
      payload: {
        findByID: vi.fn().mockRejectedValue(new Error('db error')),
        find: vi.fn(),
      },
    });
    const result = await hook({
      data: { reviewStatus: 'in_review', tenant: 't1', title: 'Post' },
      originalDoc: { reviewStatus: 'draft' },
      req: req as never,
      operation: 'update',
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(result).toEqual({ reviewStatus: 'in_review', tenant: 't1', title: 'Post' });
  });

  it('skips if tenant has no resendApiKey', async () => {
    const req = mockReq({
      payload: {
        findByID: vi.fn().mockResolvedValue({ resendApiKey: null }),
        find: vi.fn(),
      },
    });
    const result = await hook({
      data: { reviewStatus: 'in_review', tenant: 't1' },
      originalDoc: { reviewStatus: 'draft' },
      req: req as never,
      operation: 'update',
      collection: { slug: 'posts' } as never,
      context: {} as never,
    });
    expect(req.payload.find).not.toHaveBeenCalled();
    expect(result).toBeDefined();
  });
});
