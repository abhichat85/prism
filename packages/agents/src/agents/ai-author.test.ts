import { describe, expect, it, vi } from 'vitest';
import { getOrCreateAiAuthor } from './ai-author';

function fakePayload(found: unknown[] = []) {
  const find = vi.fn().mockResolvedValue({ docs: found });
  const create = vi.fn().mockResolvedValue({ id: 'author-new', email: 'created' });
  return {
    payload: { find, create } as never,
    find,
    create,
  };
}

describe('getOrCreateAiAuthor', () => {
  it('returns the existing author when one is found', async () => {
    const { payload, find, create } = fakePayload([
      { id: 'a1', email: 'ai-agent-einstein-labs@prism.local' },
    ]);
    const author = await getOrCreateAiAuthor({
      payload,
      tenantId: 't1',
      tenantSlug: 'einstein-labs',
      tenantName: 'Einstein Labs',
    });
    expect(author.id).toBe('a1');
    expect(create).not.toHaveBeenCalled();
    expect(find).toHaveBeenCalledTimes(1);
  });

  it('creates a new author when none exists', async () => {
    const { payload, create } = fakePayload([]);
    await getOrCreateAiAuthor({
      payload,
      tenantId: 't1',
      tenantSlug: 'einstein-labs',
      tenantName: 'Einstein Labs',
    });
    expect(create).toHaveBeenCalledTimes(1);
    const call = create.mock.calls[0];
    if (!call) throw new Error('create not called');
    const arg = call[0] as {
      collection: string;
      data: { email: string; name: string; isAiAgent: boolean; role: string };
    };
    expect(arg.collection).toBe('authors');
    expect(arg.data.email).toBe('ai-agent-einstein-labs@prism.local');
    expect(arg.data.name).toBe('Einstein Labs AI Agent');
    expect(arg.data.isAiAgent).toBe(true);
    expect(arg.data.role).toBe('author');
  });
});
