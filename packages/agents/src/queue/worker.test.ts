import { describe, expect, it, vi } from 'vitest';

const { workMock, stopMock, scheduleMock } = vi.hoisted(() => ({
  workMock: vi.fn().mockResolvedValue('worker-id'),
  stopMock: vi.fn().mockResolvedValue(undefined),
  scheduleMock: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('./client', () => ({
  createQueueClient: vi.fn(async () => ({
    work: workMock,
    stop: stopMock,
    schedule: scheduleMock,
  })),
  _resetClientForTests: vi.fn(),
}));

vi.mock('./handlers/embed-document', () => ({ handleEmbedDocument: vi.fn() }));
vi.mock('./handlers/pipelines', () => ({
  handleContentPipeline: vi.fn(),
  handleRepurposePipeline: vi.fn(),
  handleTranslatePipeline: vi.fn(),
}));

import { startWorker } from './worker';

describe('startWorker', () => {
  it('registers handlers for all 5 job types', async () => {
    const payload = { find: vi.fn().mockResolvedValue({ docs: [] }) } as never;
    workMock.mockClear();
    await startWorker(payload, { connectionString: 'postgres://x' });
    const queueNames = workMock.mock.calls.map((c) => c[0]);
    expect(queueNames).toContain('content-pipeline');
    expect(queueNames).toContain('repurpose-pipeline');
    expect(queueNames).toContain('translate-pipeline');
    expect(queueNames).toContain('embed-document');
    expect(queueNames).toContain('strategy-scan');
  });
});
