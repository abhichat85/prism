import type { Payload } from 'payload';
import type { AgentContext } from '../agents/base';
import { repurposerAgent } from '../agents/repurposer';
import type { AgentConfigMap } from '../providers/types';
import { runStep } from './step-recorder';

interface RunArgs {
  payload: Payload;
  agentJobId: string;
}

export interface RepurposePipelineResult {
  status: 'completed' | 'failed';
  resultId?: string;
  error?: string;
}

interface TenantRef {
  id: string | number;
  agentConfig: AgentConfigMap | null;
}

interface PostDoc {
  id: string | number;
  title: string;
  body: unknown;
  tenant: TenantRef | string | number;
}

export async function runRepurposePipeline(args: RunArgs): Promise<RepurposePipelineResult> {
  const { payload, agentJobId } = args;

  const job = (await payload.findByID({
    collection: 'agent-jobs',
    id: agentJobId,
    depth: 0,
  })) as { id: string | number; sourcePost?: string | number };

  if (!job.sourcePost) {
    await payload.update({
      collection: 'agent-jobs',
      id: agentJobId,
      data: { status: 'failed', errorMessage: 'AgentJob has no sourcePost' },
    });
    return { status: 'failed', error: 'AgentJob has no sourcePost' };
  }

  const post = (await payload.findByID({
    collection: 'posts',
    id: job.sourcePost,
    depth: 1,
  })) as PostDoc;

  let tenant: TenantRef;
  if (typeof post.tenant === 'object' && post.tenant !== null) {
    tenant = post.tenant;
  } else {
    tenant = (await payload.findByID({
      collection: 'tenants',
      id: post.tenant as string,
      depth: 0,
    })) as TenantRef;
  }

  const startedAt = new Date().toISOString();
  await payload.update({
    collection: 'agent-jobs',
    id: agentJobId,
    data: { status: 'running', startedAt },
  });

  const ctx: AgentContext = {
    tenantId: String(tenant.id),
    tenantConfig: tenant.agentConfig ?? null,
    payload,
    jobId: String(agentJobId),
  };

  try {
    const out = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'repurposer',
      run: () => repurposerAgent.run({ post: { title: post.title, body: post.body } }, ctx),
    });

    const slugBase = post.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);

    const created = await payload.create({
      collection: 'newsletters',
      data: {
        subject: out.output.newsletterDraft.subject,
        slug: `${slugBase}-newsletter`,
        preheader: out.output.newsletterDraft.preheader,
        body: out.output.newsletterDraft.body,
        tenant: tenant.id,
        reviewStatus: 'draft',
        _status: 'draft',
      } as never,
    });

    const newsletterId = (created as { id: string | number }).id;

    // Persist LinkedIn + Twitter outputs as a JSON-encoded recap step.
    // Use a distinct step key so it doesn't collide with the primary
    // repurposer step in the timeline.
    await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'repurposer-recap',
      run: async () => ({
        output: {
          linkedinPost: out.output.linkedinPost,
          twitterThread: out.output.twitterThread,
          newsletterId,
        },
        preview: `LinkedIn (${out.output.linkedinPost.length}) | ${out.output.twitterThread.length} tweets | newsletter=${newsletterId}`,
        tokensIn: 0,
        tokensOut: 0,
        model: 'recap',
      }),
    });

    await payload.update({
      collection: 'agent-jobs',
      id: agentJobId,
      data: {
        status: 'completed',
        completedAt: new Date().toISOString(),
        resultId: String(newsletterId),
        resultCollection: 'newsletters',
      },
    });
    return { status: 'completed', resultId: String(newsletterId) };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await payload.update({
      collection: 'agent-jobs',
      id: agentJobId,
      data: {
        status: 'failed',
        completedAt: new Date().toISOString(),
        errorMessage: message,
      },
    });
    return { status: 'failed', error: message };
  }
}
