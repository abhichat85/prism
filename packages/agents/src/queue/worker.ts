import type { Payload } from 'payload';
import { createQueueClient } from './client';
import { handleEmbedDocument } from './handlers/embed-document';
import {
  handleContentPipeline,
  handleRepurposePipeline,
  handleTranslatePipeline,
} from './handlers/pipelines';
import { handleAgentRun } from '../handlers/agent-run';
import { JOB_TYPES, PAYLOAD_SCHEMAS } from './jobs';

export interface StartWorkerOptions {
  connectionString?: string;
  pipelineConcurrency?: number;
  embedConcurrency?: number;
}

export async function startWorker(payload: Payload, opts: StartWorkerOptions = {}): Promise<void> {
  const connectionString = opts.connectionString ?? process.env.DATABASE_URI;
  if (!connectionString) {
    throw new Error('startWorker: connection string missing (set DATABASE_URI)');
  }

  const boss = await createQueueClient({ connectionString });
  const pipelineConcurrency =
    opts.pipelineConcurrency ?? Number(process.env.AGENT_PIPELINE_CONCURRENCY ?? '2');
  const embedConcurrency =
    opts.embedConcurrency ?? Number(process.env.AGENT_EMBED_CONCURRENCY ?? '5');

  // pg-boss typings vary across versions; treat work() as a flexible registration
  // surface. Handlers may receive a single job or a batch — coerce to array.
  const work = (
    boss as never as {
      work: (
        name: string,
        options:
          | { teamSize?: number; teamConcurrency?: number }
          | ((job: unknown) => Promise<void>),
        handler?: (job: unknown) => Promise<void>,
      ) => Promise<string>;
    }
  ).work.bind(boss);

  const toJobs = (job: unknown): Array<{ id: string; data: unknown }> =>
    Array.isArray(job)
      ? (job as Array<{ id: string; data: unknown }>)
      : [job as { id: string; data: unknown }];

  // 1. Content pipeline
  await work(
    JOB_TYPES.CONTENT_PIPELINE,
    { teamSize: pipelineConcurrency, teamConcurrency: pipelineConcurrency },
    async (job) => {
      for (const j of toJobs(job)) {
        const data = PAYLOAD_SCHEMAS[JOB_TYPES.CONTENT_PIPELINE].parse(j.data);
        await handleContentPipeline({ payload, data });
      }
    },
  );

  // 2. Repurpose
  await work(
    JOB_TYPES.REPURPOSE_PIPELINE,
    { teamSize: pipelineConcurrency, teamConcurrency: pipelineConcurrency },
    async (job) => {
      for (const j of toJobs(job)) {
        const data = PAYLOAD_SCHEMAS[JOB_TYPES.REPURPOSE_PIPELINE].parse(j.data);
        await handleRepurposePipeline({ payload, data });
      }
    },
  );

  // 3. Translate
  await work(
    JOB_TYPES.TRANSLATE_PIPELINE,
    { teamSize: pipelineConcurrency, teamConcurrency: pipelineConcurrency },
    async (job) => {
      for (const j of toJobs(job)) {
        const data = PAYLOAD_SCHEMAS[JOB_TYPES.TRANSLATE_PIPELINE].parse(j.data);
        await handleTranslatePipeline({ payload, data: data as never });
      }
    },
  );

  // 4. Embed
  await work(
    JOB_TYPES.EMBED_DOCUMENT,
    { teamSize: embedConcurrency, teamConcurrency: embedConcurrency },
    async (job) => {
      for (const j of toJobs(job)) {
        const data = PAYLOAD_SCHEMAS[JOB_TYPES.EMBED_DOCUMENT].parse(j.data);
        await handleEmbedDocument({ payload, data });
      }
    },
  );

  // 5. Strategy scan
  await work(JOB_TYPES.STRATEGY_SCAN, async (job) => {
    const { runStrategyScan } = await import('../strategy/strategy-agent');
    for (const j of toJobs(job)) {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.STRATEGY_SCAN].parse(j.data);
      await runStrategyScan({ payload, tenantId: data.tenantId });
    }
  });

  // 6. Generic agent run (operator-shell triggered)
  const agentRunConcurrency = Number(process.env.AGENT_RUN_CONCURRENCY ?? '2');
  await work(
    JOB_TYPES.AGENT_RUN,
    { teamSize: agentRunConcurrency, teamConcurrency: agentRunConcurrency },
    async (job) => {
      for (const j of toJobs(job)) {
        const data = PAYLOAD_SCHEMAS[JOB_TYPES.AGENT_RUN].parse(j.data);
        await handleAgentRun({ payload, data });
      }
    },
  );

  // Register per-tenant schedules
  await import('./schedules').then(({ registerSchedules }) =>
    registerSchedules({ payload, connectionString }),
  );
}
