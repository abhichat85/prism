import { describe, expect, it, vi } from 'vitest';

const { fetchMock, completeMock, failMock } = vi.hoisted(() => ({
  fetchMock: vi.fn(),
  completeMock: vi.fn().mockResolvedValue(undefined),
  failMock: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('./client', () => ({
  createQueueClient: vi.fn(async () => ({
    fetch: fetchMock,
    complete: completeMock,
    fail: failMock,
  })),
}));

vi.mock('./handlers/embed-document', () => ({
  handleEmbedDocument: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('./handlers/pipelines', () => ({
  handleContentPipeline: vi.fn().mockResolvedValue(undefined),
  handleRepurposePipeline: vi.fn().mockResolvedValue(undefined),
  handleTranslatePipeline: vi.fn().mockResolvedValue(undefined),
}));

import { runTick } from './tick';

describe('runTick', () => {
  it('processes available jobs and reports counts', async () => {
    fetchMock.mockImplementation(async (queue: string) => {
      if (queue === 'content-pipeline') return [{ id: 'j1', data: { agentJobId: 'aj1' } }];
      if (queue === 'embed-document')
        return [{ id: 'j2', data: { docId: 'd1', collection: 'posts', tenantId: 't1' } }];
      return [];
    });
    const counts = await runTick({
      payload: {} as never,
      batchSize: 5,
      connectionString: 'postgres://x',
    });
    expect(counts.contentPipeline).toBe(1);
    expect(counts.embedDocument).toBe(1);
    expect(counts.total).toBe(2);
    expect(completeMock).toHaveBeenCalledTimes(2);
  });

  it('marks job failed and continues when handler throws', async () => {
    failMock.mockClear();
    fetchMock.mockImplementation(async (queue: string) => {
      if (queue === 'embed-document')
        return [{ id: 'j-bad', data: { docId: 'd1', collection: 'posts', tenantId: 't1' } }];
      return [];
    });
    const handlers = await import('./handlers/embed-document');
    (handlers.handleEmbedDocument as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new Error('boom'),
    );

    const counts = await runTick({
      payload: {} as never,
      batchSize: 5,
      connectionString: 'postgres://x',
    });
    expect(counts.embedDocument).toBe(0);
    expect(counts.failed).toBe(1);
    expect(failMock).toHaveBeenCalledWith('embed-document', 'j-bad', expect.any(Error));
  });
});
