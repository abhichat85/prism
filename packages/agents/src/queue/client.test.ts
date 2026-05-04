import { describe, expect, it, vi, beforeEach } from 'vitest';

const startMock = vi.fn().mockResolvedValue(undefined);
const stopMock = vi.fn().mockResolvedValue(undefined);

vi.mock('pg-boss', () => {
  return {
    default: vi.fn().mockImplementation((opts: unknown) => ({
      start: startMock,
      stop: stopMock,
      _opts: opts,
    })),
  };
});

import { createQueueClient, _resetClientForTests } from './client';

describe('createQueueClient', () => {
  beforeEach(() => {
    startMock.mockClear();
    stopMock.mockClear();
    _resetClientForTests();
  });

  it('creates a pg-boss instance with the given connection string', async () => {
    const client = await createQueueClient({ connectionString: 'postgres://x' });
    expect(client).toBeDefined();
    expect(startMock).toHaveBeenCalledTimes(1);
  });

  it('reuses the singleton when called twice', async () => {
    const a = await createQueueClient({ connectionString: 'postgres://x' });
    const b = await createQueueClient({ connectionString: 'postgres://x' });
    expect(a).toBe(b);
    expect(startMock).toHaveBeenCalledTimes(1);
  });
});
