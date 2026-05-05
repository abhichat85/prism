import type { Payload } from 'payload';
import type { AgentResult } from '../agents/base';
import type { AgentName } from '../providers/types';

export interface AgentJobStep {
  agent: string;
  status: 'pending' | 'running' | 'done' | 'failed' | 'skipped';
  startedAt?: string;
  completedAt?: string;
  outputPreview?: string;
  error?: string;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
}

interface RecordArgs {
  payload: Payload;
  jobId: string;
  step: AgentJobStep;
  replace?: boolean;
}

export async function recordStep(args: RecordArgs): Promise<void> {
  const job = (await args.payload.findByID({
    collection: 'agent-jobs',
    id: args.jobId,
    depth: 0,
  })) as { id: string | number; steps?: AgentJobStep[] };

  const existing = Array.isArray(job.steps) ? job.steps : [];
  let newSteps: AgentJobStep[];

  if (args.replace) {
    // Match on (agent, startedAt) so the same agent re-running multiple times
    // updates its own running record rather than overwriting an earlier one.
    const idx = existing.findIndex(
      (s) =>
        s.agent === args.step.agent &&
        (args.step.startedAt ? s.startedAt === args.step.startedAt : true),
    );
    if (idx >= 0) {
      newSteps = [...existing];
      const current = existing[idx];
      newSteps[idx] = {
        ...(current ?? { agent: args.step.agent, status: args.step.status }),
        ...args.step,
      };
    } else {
      newSteps = [...existing, args.step];
    }
  } else {
    newSteps = [...existing, args.step];
  }

  await args.payload.update({
    collection: 'agent-jobs',
    id: args.jobId,
    data: { steps: newSteps },
  });
}

interface RunStepArgs<O> {
  payload: Payload;
  jobId: string;
  // Accepts canonical AgentName or a custom step key (e.g. 'repurposer-recap')
  agent: AgentName | (string & {});
  run: () => Promise<AgentResult<O>>;
}

export async function runStep<O>(args: RunStepArgs<O>): Promise<AgentResult<O>> {
  const startedAt = new Date().toISOString();
  await recordStep({
    payload: args.payload,
    jobId: args.jobId,
    step: { agent: args.agent, status: 'running', startedAt },
  });

  try {
    const result = await args.run();
    await recordStep({
      payload: args.payload,
      jobId: args.jobId,
      step: {
        agent: args.agent,
        status: 'done',
        startedAt,
        completedAt: new Date().toISOString(),
        outputPreview: result.preview,
        model: result.model,
        tokensIn: result.tokensIn,
        tokensOut: result.tokensOut,
      },
      replace: true,
    });
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await recordStep({
      payload: args.payload,
      jobId: args.jobId,
      step: {
        agent: args.agent,
        status: 'failed',
        startedAt,
        completedAt: new Date().toISOString(),
        error: message,
      },
      replace: true,
    });
    throw err;
  }
}
