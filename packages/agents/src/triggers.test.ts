import { describe, expect, it, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({
  sendMock: vi.fn().mockResolvedValue('queue-id'),
}));

vi.mock('./queue/client', () => ({
  createQueueClient: vi.fn(async () => ({ send: sendMock })),
}));

import {
  triggerContentPipeline,
  triggerRepurposePipeline,
  triggerTranslatePipeline,
} from './triggers';

function fakePayload(briefStatus = 'approved') {
  const findByID = vi.fn().mockImplementation(async ({ collection }: { collection: string }) => {
    if (collection === 'content-briefs') {
      return { id: 'brief-1', status: briefStatus, tenant: 'ten-1' };
    }
    return { id: 'post-1', tenant: 'ten-1', _status: 'published' };
  });
  const find = vi.fn().mockResolvedValue({
    docs: [{ id: 'post-1', tenant: 'ten-1', _status: 'published' }],
  });
  const create = vi.fn().mockResolvedValue({ id: 'job-1' });
  const update = vi.fn().mockResolvedValue({});
  return {
    payload: { findByID, find, create, update } as never,
    findByID,
    find,
    create,
    update,
  };
}

describe('triggerContentPipeline', () => {
  it('rejects briefs that are not approved', async () => {
    const { payload } = fakePayload('suggested');
    await expect(
      triggerContentPipeline({ payload, briefId: 'brief-1', connectionString: 'postgres://x' }),
    ).rejects.toThrow(/approved/);
  });

  it('creates AgentJob, queues content-pipeline, returns jobId', async () => {
    sendMock.mockClear();
    const { payload, create } = fakePayload('approved');
    const jobId = await triggerContentPipeline({
      payload,
      briefId: 'brief-1',
      connectionString: 'postgres://x',
    });
    expect(jobId).toBe('job-1');
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'agent-jobs',
        data: expect.objectContaining({
          pipeline: 'content',
          status: 'queued',
          contentBrief: 'brief-1',
        }),
      }),
    );
    expect(sendMock).toHaveBeenCalledWith('content-pipeline', { agentJobId: 'job-1' });
  });
});

describe('triggerRepurposePipeline', () => {
  it('creates job and queues repurpose for a published post', async () => {
    sendMock.mockClear();
    const { payload, create } = fakePayload();
    const jobId = await triggerRepurposePipeline({
      payload,
      postId: 'post-1',
      connectionString: 'postgres://x',
    });
    expect(jobId).toBe('job-1');
    expect(create.mock.calls[0]?.[0].data.pipeline).toBe('repurpose');
    expect(sendMock).toHaveBeenCalledWith('repurpose-pipeline', { agentJobId: 'job-1' });
  });
});

describe('triggerTranslatePipeline', () => {
  it('queues translate with optional language override', async () => {
    sendMock.mockClear();
    const { payload } = fakePayload();
    await triggerTranslatePipeline({
      payload,
      postId: 'post-1',
      languages: ['es', 'fr'],
      connectionString: 'postgres://x',
    });
    expect(sendMock).toHaveBeenCalledWith('translate-pipeline', {
      agentJobId: 'job-1',
      languages: ['es', 'fr'],
    });
  });
});
