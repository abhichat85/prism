import type { Payload } from 'payload';
import { createQueueClient } from './queue/client';
import { JOB_TYPES } from './queue/jobs';

interface TriggerContentArgs {
  payload: Payload;
  briefId: string;
  connectionString?: string;
}

export async function triggerContentPipeline(args: TriggerContentArgs): Promise<string> {
  const { payload, briefId } = args;

  const brief = (await payload.findByID({
    collection: 'content-briefs',
    id: briefId,
    depth: 0,
  })) as { id: string | number; status: string; tenant: string | number };

  if (brief.status !== 'approved') {
    throw new Error(
      `triggerContentPipeline: brief ${briefId} is not approved (status=${brief.status})`,
    );
  }

  const job = await payload.create({
    collection: 'agent-jobs',
    data: {
      contentBrief: briefId,
      pipeline: 'content',
      status: 'queued',
      tenant: brief.tenant,
    } as never,
  });

  const jobId = String((job as { id: string | number }).id);
  const cs = args.connectionString ?? process.env.DATABASE_URI;
  if (!cs) throw new Error('triggerContentPipeline: connection string missing');
  const boss = await createQueueClient({ connectionString: cs });
  await boss.send(JOB_TYPES.CONTENT_PIPELINE, { agentJobId: jobId });
  await payload.update({
    collection: 'content-briefs',
    id: briefId,
    data: { agentJob: jobId } as never,
  });
  return jobId;
}

interface TriggerRepurposeArgs {
  payload: Payload;
  postId: string;
  connectionString?: string;
}

export async function triggerRepurposePipeline(args: TriggerRepurposeArgs): Promise<string> {
  const { payload, postId } = args;
  const post = (await payload.findByID({
    collection: 'posts',
    id: postId,
    depth: 0,
  })) as { id: string | number; tenant: string | number; _status?: string };
  if (post._status !== 'published') {
    throw new Error(`triggerRepurposePipeline: post ${postId} is not published`);
  }

  const job = await payload.create({
    collection: 'agent-jobs',
    data: {
      sourcePost: postId,
      pipeline: 'repurpose',
      status: 'queued',
      tenant: post.tenant,
    } as never,
  });
  const jobId = String((job as { id: string | number }).id);
  const cs = args.connectionString ?? process.env.DATABASE_URI;
  if (!cs) throw new Error('triggerRepurposePipeline: connection string missing');
  const boss = await createQueueClient({ connectionString: cs });
  await boss.send(JOB_TYPES.REPURPOSE_PIPELINE, { agentJobId: jobId });
  return jobId;
}

interface TriggerTranslateArgs {
  payload: Payload;
  postId: string;
  languages?: string[];
  connectionString?: string;
}

export async function triggerTranslatePipeline(args: TriggerTranslateArgs): Promise<string> {
  const { payload, postId, languages } = args;
  const post = (await payload.findByID({
    collection: 'posts',
    id: postId,
    depth: 0,
  })) as { id: string | number; tenant: string | number; _status?: string };
  if (post._status !== 'published') {
    throw new Error(`triggerTranslatePipeline: post ${postId} is not published`);
  }

  const job = await payload.create({
    collection: 'agent-jobs',
    data: {
      sourcePost: postId,
      pipeline: 'translate',
      status: 'queued',
      tenant: post.tenant,
    } as never,
  });
  const jobId = String((job as { id: string | number }).id);
  const cs = args.connectionString ?? process.env.DATABASE_URI;
  if (!cs) throw new Error('triggerTranslatePipeline: connection string missing');
  const boss = await createQueueClient({ connectionString: cs });
  await boss.send(JOB_TYPES.TRANSLATE_PIPELINE, { agentJobId: jobId, languages });
  return jobId;
}
