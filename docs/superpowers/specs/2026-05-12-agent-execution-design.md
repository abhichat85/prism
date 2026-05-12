# Real Agent Execution — Design

**Date:** 2026-05-12
**Status:** Approved
**Owner:** Operator dashboard + `@prism/agents`

## Goal

When an operator clicks "Run now" on an agent card in `/dashboard/agents`, actually queue an agent run via pg-boss, execute it using the AI SDK with the agent's configured `prompt` + `model`, write the result to the `agent-jobs` collection, and surface the most recent status + output preview back to the dashboard.

Also: scheduled agents (`trigger: 'cron'` with a valid `cronSchedule`) should fire automatically on the worker side.

## Non-goals

- Specialized brief-writer / research / analytics handlers — Q3=C chose the generic path
- Multi-step pipeline composition (the existing `content-pipeline` covers that)
- Real-time streaming UI — operator sees status after the job completes; revalidation refreshes the card
- Multi-tenant operator UI — same "first tenant" lookup used elsewhere
- Adding a `tenant` field to `agents-config` — out of scope, tracked separately

## Architecture

Generic `agent-run` job type. One job per "Run now" click (or per cron tick). The job is dumb: it feeds the agent's prompt to its configured model with a small context block (recent strategy, briefs, posts). Specialized agent behaviors come later by enriching the prompt per agent type — explicitly not in this spec.

```
Operator clicks "Run now"
  → server action: runAgentAction(id)
    → requireOperator()  [Design 1]
    → triggerAgentRun(agentConfigId, tenantId, 'manual')
      → create agent-job (status='queued', step queued)
      → enqueue pg-boss { agentConfigId, tenantId, triggeredBy, agentJobId }
      → set agents-config.status='running'
    → revalidatePath('/dashboard/agents')

worker (pg-boss) picks up
  → runAgentRunJob({ agentConfigId, tenantId, agentJobId, triggeredBy })
    → load agents-config doc
    → mark agent-job step running
    → build agent context (strategy + briefs + posts)
    → resolve provider + model
    → AI SDK generateText({ system: prompt, prompt: context })
    → write agent-job step completed (output, tokens, duration)
    → update agents-config (status='idle', lastRunAt, metrics)
```

## New job handler

### `packages/agents/src/jobs/agent-run.ts`

```ts
import { generateText } from 'ai';
import { resolveAgentConfig, getModelForAgent } from '../providers';
import { buildAgentContext } from './build-context';

export type AgentRunJobPayload = {
  agentConfigId: number;
  tenantId: number;
  triggeredBy: 'manual' | 'cron';
  agentJobId: number;
};

const MAX_OUTPUT_CHARS = 5_000;
const MAX_PREVIEW_CHARS = 200;
const DEFAULT_MAX_TOKENS = 2000;

export async function runAgentRunJob(
  data: AgentRunJobPayload,
  ctx: { getPayloadClient: () => Promise<Payload> },
): Promise<void> {
  const cms = await ctx.getPayloadClient();
  const startedAt = new Date();

  const agent = await cms.findByID({
    collection: 'agents-config', id: data.agentConfigId, overrideAccess: true,
  });
  if (!agent) throw new Error(`agent not found: ${data.agentConfigId}`);

  await cms.update({
    collection: 'agent-jobs', id: data.agentJobId,
    data: {
      status: 'running',
      steps: [{ name: 'agent-run', status: 'running', startedAt: startedAt.toISOString() }],
    },
    overrideAccess: true,
  });

  try {
    const context = await buildAgentContext(cms, data.tenantId);
    const tenant = await cms.findByID({
      collection: 'tenants', id: data.tenantId, overrideAccess: true,
    });

    const providerConfig = resolveAgentConfig(tenant, agent.type ?? 'generic');
    const model = getModelForAgent(providerConfig, agent.model ?? 'claude-sonnet');

    const result = await generateText({
      model,
      system: agent.prompt ?? `You are the ${agent.name} agent.`,
      prompt: context,
      maxTokens: DEFAULT_MAX_TOKENS,
    });

    const finishedAt = new Date();
    const duration = finishedAt.getTime() - startedAt.getTime();
    const outputTruncated = result.text.slice(0, MAX_OUTPUT_CHARS);

    await cms.update({
      collection: 'agent-jobs', id: data.agentJobId,
      data: {
        status: 'completed',
        steps: [{
          name: 'agent-run', status: 'completed',
          startedAt: startedAt.toISOString(),
          finishedAt: finishedAt.toISOString(),
          output: outputTruncated,
          inputTokens: result.usage?.promptTokens,
          outputTokens: result.usage?.completionTokens,
        }],
      },
      overrideAccess: true,
    });

    const prevMetrics = (agent.metrics as Record<string, unknown>) ?? {};
    await cms.update({
      collection: 'agents-config', id: data.agentConfigId,
      data: {
        status: 'idle',
        lastRunAt: finishedAt.toISOString(),
        metrics: {
          ...prevMetrics,
          runs: ((prevMetrics.runs as number) ?? 0) + 1,
          lastOutputPreview: result.text.slice(0, MAX_PREVIEW_CHARS),
          lastDurationMs: duration,
        },
      },
      overrideAccess: true,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await cms.update({
      collection: 'agent-jobs', id: data.agentJobId,
      data: {
        status: 'failed',
        steps: [{ name: 'agent-run', status: 'failed', error: message }],
      },
      overrideAccess: true,
    });
    await cms.update({
      collection: 'agents-config', id: data.agentConfigId,
      data: { status: 'idle' },
      overrideAccess: true,
    });
    throw err;  // re-throw so pg-boss records the failure
  }
}
```

### `packages/agents/src/jobs/build-context.ts`

```ts
const MAX_BRIEFS = 5;
const MAX_POSTS = 3;
const MAX_FIELD_LEN = 500;

export async function buildAgentContext(cms: Payload, tenantId: number): Promise<string> {
  const [strategyResult, briefsResult, postsResult] = await Promise.all([
    cms.find({ collection: 'strategy', where: { tenant: { equals: tenantId } }, limit: 1, overrideAccess: true }),
    cms.find({ collection: 'content-briefs', where: { tenant: { equals: tenantId } }, sort: '-createdAt', limit: MAX_BRIEFS, overrideAccess: true }),
    cms.find({ collection: 'posts', where: { tenant: { equals: tenantId }, _status: { equals: 'published' } }, sort: '-publishedAt', limit: MAX_POSTS, overrideAccess: true }),
  ]);

  const strategy = strategyResult.docs[0];
  const lines: string[] = [];

  if (strategy) {
    lines.push('# Brand strategy');
    const brandText = strategy.brandStatement
      ? lexicalToText(strategy.brandStatement.root).trim().slice(0, MAX_FIELD_LEN)
      : '';
    if (brandText) lines.push(`Brand statement: "${brandText}"`);
    if (strategy.pillars?.length) {
      lines.push('Content pillars:');
      for (const p of strategy.pillars) {
        lines.push(`- ${p.name} (${p.weight}%)${p.description ? ': ' + p.description : ''}`);
      }
    }
    if (strategy.voiceTraits?.length) {
      lines.push(`Voice traits: ${strategy.voiceTraits.map(t => t.trait).join(', ')}`);
    }
  }

  if (briefsResult.docs.length) {
    lines.push('', '# Recent briefs');
    for (const b of briefsResult.docs) {
      lines.push(`- [${b.status}] ${b.title ?? 'Untitled'}`);
    }
  }

  if (postsResult.docs.length) {
    lines.push('', '# Recently published posts');
    for (const p of postsResult.docs) {
      lines.push(`- ${p.title ?? 'Untitled'}`);
    }
  }

  return lines.join('\n');
}

// minimal lexical→text (same as dashboard/strategy/page.tsx)
function lexicalToText(node: unknown): string { /* recursive walker */ }
```

## Trigger plumbing

### `packages/agents/src/queue/jobs.ts`

Add `'agent-run'` to the `JobType` union:

```ts
export type JobType =
  | 'content-pipeline'
  | 'repurpose-pipeline'
  | 'translate-pipeline'
  | 'embed-document'
  | 'strategy-scan'
  | 'post-distribution'
  | 'agent-run';  // NEW
```

### `packages/agents/src/queue/worker.ts`

Register the handler alongside existing ones:

```ts
import { runAgentRunJob } from '../jobs/agent-run';

boss.work('agent-run', { teamSize: 2, teamConcurrency: 1 }, async (job) => {
  await runAgentRunJob(job.data, { getPayloadClient });
});
```

Concurrency: 2 (configurable via `AGENT_RUN_CONCURRENCY` env; default 2).

### `packages/agents/src/queue/triggers.ts`

```ts
export async function triggerAgentRun(
  agentConfigId: number,
  tenantId: number,
  triggeredBy: 'manual' | 'cron',
): Promise<{ jobId: string; agentJobId: number }> {
  const cms = await getPayloadClient();

  const agentJob = await cms.create({
    collection: 'agent-jobs',
    data: {
      agent: agentConfigId,
      tenant: tenantId,
      pipeline: 'agent-run',
      status: 'queued',
      triggeredBy,
      steps: [{ name: 'agent-run', status: 'queued' }],
    },
    overrideAccess: true,
  });

  const boss = await getBoss();
  const jobId = await boss.send('agent-run', {
    agentConfigId, tenantId, triggeredBy,
    agentJobId: agentJob.id as number,
  });

  if (!jobId) throw new Error('pg-boss did not return a jobId');
  return { jobId, agentJobId: agentJob.id as number };
}
```

## Dashboard wiring

### `apps/cms/src/app/(frontend)/dashboard/agents/actions.ts` (modified)

```ts
import { requireOperator } from '../_lib/requireOperator';
import { triggerAgentRun } from '@prism/agents/queue/triggers';

export async function runAgentAction(id: number): Promise<void> {
  const { tenant } = await requireOperator();
  const payload = await getPayload({ config });
  await payload.update({
    collection: 'agents-config', id,
    data: { status: 'running' },
    overrideAccess: true,
  });
  await triggerAgentRun(id, tenant.id, 'manual');
  revalidatePath('/dashboard/agents');
  revalidatePath('/dashboard/command');
}
```

### `agents/page.tsx` (modified)

Fetch last `agent-job` per agent for the "last output" preview:

```ts
async function getLastJobs(agentIds: number[]) {
  const payload = await getPayload({ config });
  const results = await Promise.all(agentIds.map((aid) =>
    payload.find({
      collection: 'agent-jobs',
      where: { agent: { equals: aid } },
      sort: '-createdAt',
      limit: 1,
      overrideAccess: true,
    }).then((r) => [aid, r.docs[0] ?? null] as const)
  ));
  return Object.fromEntries(results) as Record<number, AgentJobDoc | null>;
}
```

Pass as `lastJobsById` prop to `AgentsPageClient`.

### `AgentsPageClient.tsx` (modified)

Each card gets a new "Last output" block under the metrics:
- Running: pulse dot + "Running…"
- Completed: first 200 chars of output in mono with "view full →" link to `/admin/collections/agent-jobs/<id>`
- Failed: red pill + error preview
- Never run: empty (don't render section)

## Cron scheduling

`packages/agents/src/queue/schedules.ts`:

On worker boot, register a pg-boss cron schedule for every `agents-config` where `trigger === 'cron'` and `cronSchedule` is a valid expression. Each tick calls `triggerAgentRun(id, tenantId, 'cron')`.

```ts
import { CronExpressionParser } from 'cron-parser';

export async function registerAgentCrons(boss: PgBoss, ctx: SchedulesContext) {
  const cms = await ctx.getPayloadClient();
  const cronAgents = await cms.find({
    collection: 'agents-config',
    where: { trigger: { equals: 'cron' } },
    overrideAccess: true,
  });

  for (const agent of cronAgents.docs) {
    if (!agent.cronSchedule) continue;
    try {
      CronExpressionParser.parse(agent.cronSchedule);
    } catch {
      ctx.logger.warn(`invalid cron for agent ${agent.id}: ${agent.cronSchedule}`);
      continue;
    }
    const tenantId = await resolveFirstTenantId(cms);
    await boss.schedule(`agent-run-${agent.id}`, agent.cronSchedule, {
      agentConfigId: agent.id,
      tenantId,
      triggeredBy: 'cron',
    });
  }
}
```

Re-registering on boot is idempotent: pg-boss `schedule()` replaces existing schedules of the same name.

## Tenancy

`agents-config` doesn't currently carry a `tenant` field. For this spec:
- Server action uses `tenant.id` from `requireOperator()` (first-tenant lookup)
- Job payload carries the resolved `tenantId` so the worker doesn't need to re-lookup
- Cron resolution: `resolveFirstTenantId()` helper (first-tenant pattern)
- `agent-jobs.tenant` is stored correctly, so the audit trail is right

Adding `tenant` to `agents-config` (and a tenant picker in the operator UI) is a separate future change.

## Files touched

**New (3):**
- `packages/agents/src/jobs/agent-run.ts` — handler
- `packages/agents/src/jobs/build-context.ts` — context builder
- (test files for handler + context builder)

**Modified (5):**
- `packages/agents/src/queue/jobs.ts` — JobType
- `packages/agents/src/queue/worker.ts` — register handler
- `packages/agents/src/queue/triggers.ts` — `triggerAgentRun`
- `packages/agents/src/queue/schedules.ts` — register cron agents
- `apps/cms/src/app/(frontend)/dashboard/agents/actions.ts` — wire to trigger
- `apps/cms/src/app/(frontend)/dashboard/agents/page.tsx` — fetch last job
- `apps/cms/src/app/(frontend)/dashboard/agents/AgentsPageClient.tsx` — render last output

## Testing

**Unit:**
- `buildAgentContext` produces a string with strategy + briefs + posts sections (mock payload)
- `buildAgentContext` returns minimal output when collections are empty
- `runAgentRunJob` happy path: writes completed step + updates metrics (mock `generateText`)
- `runAgentRunJob` failure path: writes failed step + resets `agents-config.status` to `idle`, re-throws
- `triggerAgentRun` creates an `agent-jobs` row and enqueues with the right payload shape
- Cron registration: skips agents with invalid cron expressions without crashing

**Integration:**
- Click "Run now" in test harness → `agents-config.status='running'` immediately, `agent-jobs` row exists in `queued`
- Worker tick with mocked AI provider → step `completed`, metrics updated, `status='idle'`
- Cron with valid expression registered in pg-boss; firing the cron triggers the same path

## Dependencies on other specs

- **Design 1 (Auth Guard)**: `runAgentAction` calls `requireOperator()` to gate the trigger. Implementation order: Design 1 first, then Design 3 — but the specs can be written and reviewed in parallel.

## Open questions

None.
