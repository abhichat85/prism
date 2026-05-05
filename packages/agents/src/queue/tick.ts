import type { Payload } from 'payload';
import { createQueueClient } from './client';
import { handleEmbedDocument } from './handlers/embed-document';
import {
  handleContentPipeline,
  handleRepurposePipeline,
  handleTranslatePipeline,
} from './handlers/pipelines';
import { JOB_TYPES, PAYLOAD_SCHEMAS } from './jobs';

export interface TickResult {
  contentPipeline: number;
  repurposePipeline: number;
  translatePipeline: number;
  embedDocument: number;
  strategyScan: number;
  failed: number;
  total: number;
}

interface TickArgs {
  payload: Payload;
  batchSize?: number;
  connectionString?: string;
}

interface BossJob<T = unknown> {
  id: string;
  data: T;
}

export async function runTick(args: TickArgs): Promise<TickResult> {
  const connectionString = args.connectionString ?? process.env.DATABASE_URI;
  if (!connectionString) throw new Error('runTick: connection string missing');

  const boss = await createQueueClient({ connectionString });
  const batchSize = args.batchSize ?? Number(process.env.AGENT_TICK_BATCH_SIZE ?? '5');

  const counts: TickResult = {
    contentPipeline: 0,
    repurposePipeline: 0,
    translatePipeline: 0,
    embedDocument: 0,
    strategyScan: 0,
    failed: 0,
    total: 0,
  };

  const fetchOne = async (queue: string, n: number): Promise<BossJob[]> =>
    ((await (boss as never as { fetch: (q: string, n: number) => Promise<BossJob[]> }).fetch(
      queue,
      n,
    )) ?? []) as BossJob[];

  const completeOne = (queue: string, id: string) =>
    (boss as never as { complete: (q: string, id: string) => Promise<void> }).complete(queue, id);

  const failOne = (queue: string, id: string, err: unknown) =>
    (boss as never as { fail: (q: string, id: string, err: unknown) => Promise<void> }).fail(
      queue,
      id,
      err,
    );

  // 1. Content pipeline
  for (const job of await fetchOne(JOB_TYPES.CONTENT_PIPELINE, batchSize)) {
    try {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.CONTENT_PIPELINE].parse(job.data);
      await handleContentPipeline({ payload: args.payload, data });
      await completeOne(JOB_TYPES.CONTENT_PIPELINE, job.id);
      counts.contentPipeline++;
    } catch (err) {
      await failOne(JOB_TYPES.CONTENT_PIPELINE, job.id, err);
      counts.failed++;
    }
  }

  // 2. Repurpose
  for (const job of await fetchOne(JOB_TYPES.REPURPOSE_PIPELINE, batchSize)) {
    try {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.REPURPOSE_PIPELINE].parse(job.data);
      await handleRepurposePipeline({ payload: args.payload, data });
      await completeOne(JOB_TYPES.REPURPOSE_PIPELINE, job.id);
      counts.repurposePipeline++;
    } catch (err) {
      await failOne(JOB_TYPES.REPURPOSE_PIPELINE, job.id, err);
      counts.failed++;
    }
  }

  // 3. Translate
  for (const job of await fetchOne(JOB_TYPES.TRANSLATE_PIPELINE, batchSize)) {
    try {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.TRANSLATE_PIPELINE].parse(job.data);
      await handleTranslatePipeline({ payload: args.payload, data: data as never });
      await completeOne(JOB_TYPES.TRANSLATE_PIPELINE, job.id);
      counts.translatePipeline++;
    } catch (err) {
      await failOne(JOB_TYPES.TRANSLATE_PIPELINE, job.id, err);
      counts.failed++;
    }
  }

  // 4. Embed
  for (const job of await fetchOne(JOB_TYPES.EMBED_DOCUMENT, batchSize)) {
    try {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.EMBED_DOCUMENT].parse(job.data);
      await handleEmbedDocument({ payload: args.payload, data });
      await completeOne(JOB_TYPES.EMBED_DOCUMENT, job.id);
      counts.embedDocument++;
    } catch (err) {
      await failOne(JOB_TYPES.EMBED_DOCUMENT, job.id, err);
      counts.failed++;
    }
  }

  // 5. Strategy scan
  for (const job of await fetchOne(JOB_TYPES.STRATEGY_SCAN, batchSize)) {
    try {
      const { runStrategyScan } = await import('../strategy/strategy-agent');
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.STRATEGY_SCAN].parse(job.data);
      await runStrategyScan({ payload: args.payload, tenantId: data.tenantId });
      await completeOne(JOB_TYPES.STRATEGY_SCAN, job.id);
      counts.strategyScan++;
    } catch (err) {
      await failOne(JOB_TYPES.STRATEGY_SCAN, job.id, err);
      counts.failed++;
    }
  }

  counts.total =
    counts.contentPipeline +
    counts.repurposePipeline +
    counts.translatePipeline +
    counts.embedDocument +
    counts.strategyScan;

  return counts;
}
