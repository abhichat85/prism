import { describe, expect, it, vi } from 'vitest';
import { recordStep, runStep } from './step-recorder';

function fakePayload(currentSteps: unknown[] = []) {
  const findByID = vi.fn().mockResolvedValue({ id: 'job-1', steps: currentSteps });
  const update = vi.fn().mockResolvedValue({ id: 'job-1' });
  return { payload: { findByID, update } as never, findByID, update };
}

describe('recordStep', () => {
  it('appends a new step to the AgentJob.steps array', async () => {
    const { payload, update } = fakePayload([{ agent: 'research', status: 'done' }]);
    await recordStep({
      payload,
      jobId: 'job-1',
      step: {
        agent: 'writer',
        status: 'running',
        startedAt: new Date('2026-05-05T12:00:00Z').toISOString(),
      },
    });
    const firstCall = update.mock.calls.at(0);
    if (!firstCall) throw new Error('expected update to be called');
    const arg = firstCall[0];
    expect(arg.collection).toBe('agent-jobs');
    expect(arg.id).toBe('job-1');
    expect(arg.data.steps).toHaveLength(2);
    expect(arg.data.steps[1].agent).toBe('writer');
    expect(arg.data.steps[1].status).toBe('running');
  });

  it('updates an existing step in place when agent matches', async () => {
    const { payload, update } = fakePayload([
      { agent: 'writer', status: 'running', startedAt: '2026-05-05T12:00:00Z' },
    ]);
    await recordStep({
      payload,
      jobId: 'job-1',
      step: {
        agent: 'writer',
        status: 'done',
        completedAt: '2026-05-05T12:05:00Z',
        tokensIn: 100,
        tokensOut: 800,
      },
      replace: true,
    });
    const firstCall = update.mock.calls.at(0);
    if (!firstCall) throw new Error('expected update to be called');
    const arg = firstCall[0];
    expect(arg.data.steps).toHaveLength(1);
    expect(arg.data.steps[0].status).toBe('done');
    expect(arg.data.steps[0].tokensOut).toBe(800);
    expect(arg.data.steps[0].startedAt).toBe('2026-05-05T12:00:00Z');
  });
});

describe('runStep', () => {
  it('records pending → running → done lifecycle on success', async () => {
    const { payload, update } = fakePayload([]);
    const result = await runStep({
      payload,
      jobId: 'job-1',
      agent: 'writer',
      run: async () => ({
        output: { x: 1 },
        preview: 'ok',
        tokensIn: 10,
        tokensOut: 20,
        model: 'm/v',
      }),
    });
    expect(result.output).toEqual({ x: 1 });
    // running + done = 2 update calls
    expect(update).toHaveBeenCalledTimes(2);
    const lastCall = update.mock.calls.at(-1);
    if (!lastCall) throw new Error('expected update to be called');
    expect(lastCall[0].data.steps[0].status).toBe('done');
    expect(lastCall[0].data.steps[0].outputPreview).toBe('ok');
    expect(lastCall[0].data.steps[0].tokensOut).toBe(20);
  });

  it('handles same-agent multi-run via startedAt disambiguation', async () => {
    // Simulate a steps[] that grows across runs, like the real Payload would.
    let currentSteps: unknown[] = [];
    const findByID = vi.fn().mockImplementation(async () => ({
      id: 'job-1',
      steps: currentSteps,
    }));
    const update = vi.fn().mockImplementation(async ({ data }: { data: { steps: unknown[] } }) => {
      currentSteps = data.steps;
      return { id: 'job-1' };
    });
    const payload = { findByID, update } as never;

    // First runStep
    await runStep({
      payload,
      jobId: 'job-1',
      agent: 'repurposer',
      run: async () => ({
        output: { a: 1 },
        preview: 'first',
        tokensIn: 1,
        tokensOut: 1,
        model: 'm1',
      }),
    });

    // Tiny delay to ensure distinct startedAt
    await new Promise((r) => setTimeout(r, 5));

    // Second runStep with same agent
    await runStep({
      payload,
      jobId: 'job-1',
      agent: 'repurposer',
      run: async () => ({
        output: { a: 2 },
        preview: 'second',
        tokensIn: 2,
        tokensOut: 2,
        model: 'm2',
      }),
    });

    const finalSteps = currentSteps as Array<{
      agent: string;
      status: string;
      startedAt?: string;
    }>;
    expect(finalSteps).toHaveLength(2);
    expect(finalSteps[0]?.status).toBe('done');
    expect(finalSteps[1]?.status).toBe('done');
    expect(finalSteps[0]?.startedAt).not.toBe(finalSteps[1]?.startedAt);
  });

  it('records running → failed lifecycle on error', async () => {
    const { payload, update } = fakePayload([]);
    await expect(
      runStep({
        payload,
        jobId: 'job-1',
        agent: 'writer',
        run: async () => {
          throw new Error('agent down');
        },
      }),
    ).rejects.toThrow('agent down');
    const lastCall = update.mock.calls.at(-1);
    if (!lastCall) throw new Error('expected update to be called');
    expect(lastCall[0].data.steps[0].status).toBe('failed');
    expect(lastCall[0].data.steps[0].error).toContain('agent down');
  });
});
