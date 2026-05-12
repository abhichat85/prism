import { generateText } from 'ai';
import type { Payload } from 'payload';
import { getModelForAgent } from '../providers';
import { AGENT_NAMES, type AgentName } from '../providers/types';
import type { AgentRunPayload } from '../queue/jobs';

const MAX_OUTPUT_CHARS = 5_000;
const MAX_PREVIEW_CHARS = 200;
const DEFAULT_MAX_TOKENS = 2_000;
const MAX_BRIEFS = 5;
const MAX_POSTS = 3;
const MAX_BRAND_LEN = 500;

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] };

function lexicalToText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const n = node as LexicalNode;
  if (n.type === 'text' && typeof n.text === 'string') return n.text;
  if (!Array.isArray(n.children)) return '';
  return n.children.map(lexicalToText).join(' ');
}

/**
 * Maps a dashboard agent type to a known provider AgentName.
 * Dashboard exposes: brief-writer, research, analytics, distribution.
 * Provider knows: research, writer, editor, factCheck, brandVoice, seo,
 * headline, image, repurposer, translator.
 *
 * Unknown types fall through to 'writer'.
 */
function resolveAgentName(type: string | undefined): AgentName {
  if (!type) return 'writer';
  if ((AGENT_NAMES as readonly string[]).includes(type)) return type as AgentName;
  if (type === 'brief-writer') return 'writer';
  if (type === 'analytics') return 'research';
  if (type === 'distribution') return 'writer';
  return 'writer';
}

/**
 * Builds a compact context string from strategy + recent briefs + recent posts.
 * Grounds the agent without specialised per-type prompting (that's a later spec).
 */
async function buildAgentContext(
  cms: Payload,
  tenantId: number | string,
): Promise<string> {
  const [strategyResult, briefsResult, postsResult] = await Promise.all([
    cms
      .find({
        collection: 'strategy',
        where: { tenant: { equals: tenantId } },
        limit: 1,
        overrideAccess: true,
      })
      .catch(() => ({ docs: [] as unknown[] })),
    cms
      .find({
        collection: 'content-briefs',
        where: { tenant: { equals: tenantId } },
        sort: '-createdAt',
        limit: MAX_BRIEFS,
        overrideAccess: true,
      })
      .catch(() => ({ docs: [] as unknown[] })),
    cms
      .find({
        collection: 'posts',
        where: {
          tenant: { equals: tenantId },
          _status: { equals: 'published' },
        },
        sort: '-publishedAt',
        limit: MAX_POSTS,
        overrideAccess: true,
      })
      .catch(() => ({ docs: [] as unknown[] })),
  ]);

  const strategy = strategyResult.docs[0] as
    | {
        brandStatement?: { root?: unknown };
        pillars?: { name: string; weight: number; description?: string | null }[];
        voiceTraits?: { trait: string }[];
      }
    | undefined;

  const lines: string[] = [];

  if (strategy) {
    lines.push('# Brand strategy');
    if (strategy.brandStatement?.root) {
      const brandText = lexicalToText(strategy.brandStatement.root)
        .trim()
        .slice(0, MAX_BRAND_LEN);
      if (brandText) lines.push(`Brand statement: "${brandText}"`);
    }
    if (strategy.pillars?.length) {
      lines.push('Content pillars:');
      for (const p of strategy.pillars) {
        const desc = p.description ? `: ${p.description}` : '';
        lines.push(`- ${p.name} (${p.weight}%)${desc}`);
      }
    }
    if (strategy.voiceTraits?.length) {
      lines.push(
        `Voice traits: ${strategy.voiceTraits.map((t) => t.trait).join(', ')}`,
      );
    }
  }

  const briefs = briefsResult.docs as { title?: string; status?: string }[];
  if (briefs.length > 0) {
    lines.push('', '# Recent briefs');
    for (const b of briefs) {
      lines.push(`- [${b.status ?? '—'}] ${b.title ?? 'Untitled'}`);
    }
  }

  const posts = postsResult.docs as { title?: string }[];
  if (posts.length > 0) {
    lines.push('', '# Recently published posts');
    for (const p of posts) {
      lines.push(`- ${p.title ?? 'Untitled'}`);
    }
  }

  if (lines.length === 0) {
    return 'No prior context available. Generate output using only your system prompt.';
  }

  return lines.join('\n');
}

type TenantWithAgentConfig = {
  agentConfig?: Record<string, unknown> | null;
};

/**
 * Generic agent-run job handler.
 *
 * Loads the agent config, builds grounding context from the tenant's
 * strategy/briefs/posts, calls the AI SDK with the configured prompt +
 * model, and writes the result back to agent-jobs + agents-config.
 */
export async function handleAgentRun(args: {
  payload: Payload;
  data: AgentRunPayload;
}): Promise<void> {
  const { payload, data } = args;
  const startedAt = new Date();

  const agent = (await payload.findByID({
    collection: 'agents-config',
    id: data.agentConfigId as number,
    overrideAccess: true,
  })) as {
    id: number;
    name?: string;
    type?: string;
    prompt?: string | null;
    metrics?: Record<string, unknown> | null;
  } | null;

  if (!agent) {
    throw new Error(`agent not found: ${data.agentConfigId}`);
  }

  // Mark agent-job + step running
  await payload.update({
    collection: 'agent-jobs',
    id: data.agentJobId,
    data: {
      status: 'running',
      startedAt: startedAt.toISOString(),
      steps: [
        {
          agent: agent.name ?? agent.type ?? 'agent-run',
          status: 'running',
          startedAt: startedAt.toISOString(),
        },
      ],
    },
    overrideAccess: true,
  });

  try {
    const context = await buildAgentContext(payload, data.tenantId);

    const tenant = (await payload.findByID({
      collection: 'tenants',
      id: data.tenantId as number,
      overrideAccess: true,
    })) as TenantWithAgentConfig | null;

    const agentName = resolveAgentName(agent.type);
    const model = getModelForAgent(agentName, tenant?.agentConfig as never);

    const result = await generateText({
      model,
      system: agent.prompt ?? `You are the ${agent.name ?? 'PRISM'} agent.`,
      prompt: context,
      maxTokens: DEFAULT_MAX_TOKENS,
    });

    const finishedAt = new Date();
    const duration = finishedAt.getTime() - startedAt.getTime();
    const outputTruncated = result.text.slice(0, MAX_OUTPUT_CHARS);

    await payload.update({
      collection: 'agent-jobs',
      id: data.agentJobId,
      data: {
        status: 'completed',
        completedAt: finishedAt.toISOString(),
        steps: [
          {
            agent: agent.name ?? agent.type ?? 'agent-run',
            status: 'done',
            startedAt: startedAt.toISOString(),
            completedAt: finishedAt.toISOString(),
            outputPreview: outputTruncated,
            tokensIn: result.usage?.promptTokens,
            tokensOut: result.usage?.completionTokens,
            model: agentName,
          },
        ],
      },
      overrideAccess: true,
    });

    const prevMetrics = (agent.metrics as Record<string, unknown>) ?? {};
    const prevRuns = typeof prevMetrics.runs === 'number' ? prevMetrics.runs : 0;
    await payload.update({
      collection: 'agents-config',
      id: agent.id,
      data: {
        status: 'idle',
        lastRunAt: finishedAt.toISOString(),
        metrics: {
          ...prevMetrics,
          runs: prevRuns + 1,
          lastOutputPreview: result.text.slice(0, MAX_PREVIEW_CHARS),
          lastDurationMs: duration,
        },
      },
      overrideAccess: true,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await payload.update({
      collection: 'agent-jobs',
      id: data.agentJobId,
      data: {
        status: 'failed',
        completedAt: new Date().toISOString(),
        errorMessage: message,
        steps: [
          {
            agent: agent.name ?? agent.type ?? 'agent-run',
            status: 'failed',
            startedAt: startedAt.toISOString(),
            completedAt: new Date().toISOString(),
            error: message,
          },
        ],
      },
      overrideAccess: true,
    });
    await payload.update({
      collection: 'agents-config',
      id: agent.id,
      data: { status: 'idle' },
      overrideAccess: true,
    });
    throw err;
  }
}
