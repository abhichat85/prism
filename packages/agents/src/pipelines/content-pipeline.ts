import type { Payload } from 'payload';
import { getOrCreateAiAuthor } from '../agents/ai-author';
import type { AgentContext } from '../agents/base';
import { brandVoiceAgent } from '../agents/brand-voice';
import { editorAgent } from '../agents/editor';
import { factCheckAgent } from '../agents/fact-check';
import { headlineAgent } from '../agents/headline';
import { imageAgent } from '../agents/image';
import { researchAgent } from '../agents/research';
import { seoAgent } from '../agents/seo';
import { writerAgent } from '../agents/writer';
import { extractTextFromLexical } from '../embeddings/extract-text';
import type { AgentConfigMap } from '../providers/types';
import { runStep } from './step-recorder';

interface RunArgs {
  payload: Payload;
  agentJobId: string;
}

export interface ContentPipelineResult {
  status: 'completed' | 'failed';
  resultId?: string;
  resultCollection?: string;
  error?: string;
}

interface TenantDoc {
  id: string | number;
  slug: string;
  name: string;
  brandVoice: unknown;
  imageStylePrompt?: string;
  autoPublishPolicy: 'review_required' | 'auto_publish';
  agentConfig: AgentConfigMap | null;
}

interface BriefDoc {
  id: string | number;
  title: string;
  topic: string;
  targetCollection: 'posts' | 'newsletters' | 'case-studies' | 'docs';
  keywords: Array<{ keyword: string }>;
  targetAudience: string;
  tone: 'professional' | 'conversational' | 'technical' | 'storytelling';
  outline: unknown;
  tenant: TenantDoc | string | number;
}

async function loadBriefAndTenant(
  payload: Payload,
  briefId: string | number,
): Promise<{ brief: BriefDoc; tenant: TenantDoc }> {
  const brief = (await payload.findByID({
    collection: 'content-briefs',
    id: briefId as string,
    depth: 0,
  })) as BriefDoc;

  const tenantRef = brief.tenant;
  let tenant: TenantDoc;
  if (typeof tenantRef === 'object' && tenantRef !== null) {
    tenant = tenantRef;
  } else {
    tenant = (await payload.findByID({
      collection: 'tenants',
      id: tenantRef as string,
      depth: 0,
    })) as TenantDoc;
  }
  return { brief, tenant };
}

export async function runContentPipeline(args: RunArgs): Promise<ContentPipelineResult> {
  const { payload, agentJobId } = args;

  const job = (await payload.findByID({
    collection: 'agent-jobs',
    id: agentJobId,
    depth: 1,
  })) as {
    id: string | number;
    contentBrief?: { id: string | number } | string | number;
  };

  const briefRef =
    typeof job.contentBrief === 'object' && job.contentBrief !== null
      ? job.contentBrief.id
      : job.contentBrief;
  if (!briefRef) {
    await payload.update({
      collection: 'agent-jobs',
      id: agentJobId,
      data: { status: 'failed', errorMessage: 'AgentJob has no contentBrief' },
    });
    return { status: 'failed', error: 'AgentJob has no contentBrief' };
  }

  const { brief, tenant } = await loadBriefAndTenant(payload, briefRef);

  const startedAt = new Date().toISOString();
  await payload.update({
    collection: 'agent-jobs',
    id: agentJobId,
    data: { status: 'running', startedAt },
  });
  await payload.update({
    collection: 'content-briefs',
    id: brief.id,
    data: { status: 'in_progress', agentJob: agentJobId } as never,
  });

  const ctx: AgentContext = {
    tenantId: String(tenant.id),
    tenantConfig: tenant.agentConfig ?? null,
    payload,
    jobId: String(agentJobId),
  };

  try {
    const briefForAgents = {
      topic: brief.topic,
      targetAudience: brief.targetAudience,
      keywords: brief.keywords.map((k) => k.keyword),
      tone: brief.tone,
      outline: brief.outline,
    };

    // 1. Research
    const research = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'research',
      run: () => researchAgent.run({ brief: briefForAgents }, ctx),
    });

    // 2. Writer
    const writerOut = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'writer',
      run: () => writerAgent.run({ brief: briefForAgents, research: research.output }, ctx),
    });

    let body = writerOut.output.body;
    const excerpt = writerOut.output.excerpt;

    // 3. Editor
    const editorOut = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'editor',
      run: () => editorAgent.run({ body }, ctx),
    });
    body = editorOut.output.body as typeof body;

    // 4. Brand Voice
    const brandOut = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'brandVoice',
      run: () => brandVoiceAgent.run({ body, brandVoice: tenant.brandVoice }, ctx),
    });
    body = brandOut.output.body as typeof body;

    // 5. Fact-Check
    const factOut = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'factCheck',
      run: () => factCheckAgent.run({ body, research: research.output }, ctx),
    });
    body = factOut.output.body as typeof body;

    // 6. SEO
    const seoOut = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'seo',
      run: () => seoAgent.run({ body, keywords: briefForAgents.keywords, topic: brief.topic }, ctx),
    });
    body = seoOut.output.body as typeof body;

    // 7. Headline
    const headlineOut = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'headline',
      run: () => headlineAgent.run({ body, keywords: briefForAgents.keywords }, ctx),
    });

    // 8. Image
    const imageOut = await runStep({
      payload,
      jobId: String(agentJobId),
      agent: 'image',
      run: () =>
        imageAgent.run(
          {
            topic: brief.topic,
            body: extractTextFromLexical(body as never),
            imageStylePrompt: tenant.imageStylePrompt ?? '',
          },
          ctx,
        ),
    });

    // 9. AI Author
    const aiAuthor = await getOrCreateAiAuthor({
      payload,
      tenantId: String(tenant.id),
      tenantSlug: tenant.slug,
      tenantName: tenant.name,
    });

    // 10. Create document
    const isAutoPublish = tenant.autoPublishPolicy === 'auto_publish';
    const reviewStatus = isAutoPublish ? 'approved' : 'in_review';
    const docStatus = isAutoPublish ? 'published' : 'draft';

    const created = await payload.create({
      collection: brief.targetCollection,
      data: {
        title: headlineOut.output.title,
        slug: seoOut.output.slug,
        body,
        excerpt,
        seoTitle: seoOut.output.seoTitle,
        seoDescription: seoOut.output.seoDescription,
        featuredImage: imageOut.output.mediaId,
        author: aiAuthor.id,
        tenant: tenant.id,
        reviewStatus,
        _status: docStatus,
      } as never,
    });

    const completedAt = new Date().toISOString();
    const createdId = String((created as { id: string | number }).id);
    await payload.update({
      collection: 'agent-jobs',
      id: agentJobId,
      data: {
        status: 'completed',
        completedAt,
        resultId: createdId,
        resultCollection: brief.targetCollection,
      },
    });
    await payload.update({
      collection: 'content-briefs',
      id: brief.id,
      data: { status: 'completed' },
    });

    return {
      status: 'completed',
      resultId: createdId,
      resultCollection: brief.targetCollection,
    };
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
    await payload.update({
      collection: 'content-briefs',
      id: brief.id,
      data: { status: 'failed' },
    });
    return { status: 'failed', error: message };
  }
}
