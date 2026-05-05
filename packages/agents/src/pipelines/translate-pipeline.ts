import type { Payload } from 'payload';
import type { AgentContext } from '../agents/base';
import { translatorAgent } from '../agents/translator';
import type { AgentConfigMap } from '../providers/types';
import { runStep } from './step-recorder';

interface RunArgs {
  payload: Payload;
  agentJobId: string;
  languages?: string[];
}

export interface TranslatePipelineResult {
  status: 'completed' | 'failed';
  resultId?: string;
  error?: string;
}

interface TenantDoc {
  id: string | number;
  agentConfig: AgentConfigMap | null;
  translationLanguages?: Array<{ language: string }>;
}

interface PostDoc {
  id: string | number;
  title: string;
  slug: string;
  body: unknown;
  excerpt: string;
  seoTitle: string;
  seoDescription: string;
  tenant: TenantDoc | string | number;
}

export async function runTranslatePipeline(args: RunArgs): Promise<TranslatePipelineResult> {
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

  let tenant: TenantDoc;
  if (typeof post.tenant === 'object' && post.tenant !== null) {
    tenant = post.tenant as TenantDoc;
  } else {
    tenant = (await payload.findByID({
      collection: 'tenants',
      id: post.tenant as string,
      depth: 0,
    })) as TenantDoc;
  }

  const languages = args.languages ?? tenant.translationLanguages?.map((t) => t.language) ?? [];

  if (languages.length === 0) {
    await payload.update({
      collection: 'agent-jobs',
      id: agentJobId,
      data: { status: 'failed', errorMessage: 'No translation languages configured' },
    });
    return { status: 'failed', error: 'No translation languages configured' };
  }

  await payload.update({
    collection: 'agent-jobs',
    id: agentJobId,
    data: { status: 'running', startedAt: new Date().toISOString() },
  });

  const ctx: AgentContext = {
    tenantId: String(tenant.id),
    tenantConfig: tenant.agentConfig ?? null,
    payload,
    jobId: String(agentJobId),
  };

  const createdIds: string[] = [];

  try {
    for (const lang of languages) {
      const out = await runStep({
        payload,
        jobId: String(agentJobId),
        agent: 'translator',
        run: () =>
          translatorAgent.run(
            {
              post: {
                title: post.title,
                body: post.body,
                excerpt: post.excerpt,
                seoTitle: post.seoTitle,
                seoDescription: post.seoDescription,
              },
              targetLanguage: lang,
            },
            ctx,
          ),
      });

      const created = await payload.create({
        collection: 'posts',
        data: {
          title: out.output.translated.title,
          slug: `${post.slug}-${lang}`,
          body: out.output.translated.body,
          excerpt: out.output.translated.excerpt,
          seoTitle: out.output.translated.seoTitle,
          seoDescription: out.output.translated.seoDescription,
          tenant: tenant.id,
          // NOTE: cross-reference back to source post deferred to Phase 4
          // (proper localization / `translatedFrom` field on Posts).
          reviewStatus: 'in_review',
          _status: 'draft',
        } as never,
      });

      createdIds.push(String((created as { id: string | number }).id));
    }

    await payload.update({
      collection: 'agent-jobs',
      id: agentJobId,
      data: {
        status: 'completed',
        completedAt: new Date().toISOString(),
        resultId: createdIds.join(','),
        resultCollection: 'posts',
      },
    });
    return { status: 'completed', resultId: createdIds.join(',') };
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
