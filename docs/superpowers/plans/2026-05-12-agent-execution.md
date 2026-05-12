# Real Agent Execution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire "Run now" in `/dashboard/agents` to actually queue an agent run via pg-boss, execute it using the AI SDK with the agent's configured prompt+model, write the result to `agent-jobs`, and surface the last output back in the dashboard. Also register pg-boss cron schedules for every `agents-config` with `trigger='cron'`.

**Architecture:** Generic `agent-run` job. Server action creates an `agent-jobs` row + enqueues pg-boss. Worker handler loads the agent config, builds a context block from strategy/briefs/posts, calls `generateText` from the AI SDK, writes the result back. Cron registration runs at worker boot via `boss.schedule()` (idempotent).

**Tech Stack:** pg-boss, Vercel AI SDK (`ai` package), Payload CMS v3, Next.js 15 server actions, `cron-parser`.

**Spec:** `docs/superpowers/specs/2026-05-12-agent-execution-design.md`

---

## File Structure

| Path | Responsibility |
|---|---|
| `packages/agents/src/jobs/agent-run.ts` (new) | The handler — loads agent, calls AI SDK, writes result |
| `packages/agents/src/jobs/build-context.ts` (new) | Builds a compact text context from strategy + briefs + posts |
| `packages/agents/src/queue/jobs.ts` (modify) | Add `'agent-run'` to `JobType` union |
| `packages/agents/src/queue/worker.ts` (modify) | Register `agent-run` handler |
| `packages/agents/src/queue/triggers.ts` (modify) | Add `triggerAgentRun()` |
| `packages/agents/src/queue/schedules.ts` (modify) | Register cron schedules for `trigger='cron'` agents |
| `apps/cms/src/app/(frontend)/dashboard/agents/actions.ts` (modify) | Replace `runAgentAction` stub with real trigger |
| `apps/cms/src/app/(frontend)/dashboard/agents/page.tsx` (modify) | Fetch last `agent-jobs` per agent |
| `apps/cms/src/app/(frontend)/dashboard/agents/AgentsPageClient.tsx` (modify) | Render "Last output" block on each card |

---

### Task 1: Add `agent-run` to JobType union

**Files:**
- Modify: `packages/agents/src/queue/jobs.ts`

- [ ] **Step 1: Read the current JobType union**

Run: `grep -n "JobType" packages/agents/src/queue/jobs.ts`

- [ ] **Step 2: Add `'agent-run'`**

```ts
export type JobType =
  | 'content-pipeline'
  | 'repurpose-pipeline'
  | 'translate-pipeline'
  | 'embed-document'
  | 'strategy-scan'
  | 'post-distribution'
  | 'agent-run';

export type AgentRunJobPayload = {
  agentConfigId: number;
  tenantId: number;
  triggeredBy: 'manual' | 'cron';
  agentJobId: number;
};
```

- [ ] **Step 3: Commit**

```bash
git add packages/agents/src/queue/jobs.ts
git commit -m "feat(agents): add agent-run job type + payload"
```

---

### Task 2: Context builder

**Files:**
- Create: `packages/agents/src/jobs/build-context.ts`

- [ ] **Step 1: Write the builder**

```ts
import type { Payload } from 'payload';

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

export async function buildAgentContext(cms: Payload, tenantId: number): Promise<string> {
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
        pillars?: { name: string; weight: number; description?: string }[];
        voiceTraits?: { trait: string }[];
      }
    | undefined;

  const lines: string[] = [];

  if (strategy) {
    lines.push('# Brand strategy');
    if (strategy.brandStatement?.root) {
      const brandText = lexicalToText(strategy.brandStatement.root).trim().slice(0, MAX_BRAND_LEN);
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
      lines.push(`Voice traits: ${strategy.voiceTraits.map((t) => t.trait).join(', ')}`);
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
```

- [ ] **Step 2: Commit**

```bash
git add packages/agents/src/jobs/build-context.ts
git commit -m "feat(agents): build-context helper aggregating strategy + briefs + posts"
```

---

### Task 3: `agent-run` job handler

**Files:**
- Create: `packages/agents/src/jobs/agent-run.ts`

- [ ] **Step 1: Check the existing provider helpers**

Run: `grep -rn "resolveAgentConfig\|getModelForAgent" packages/agents/src/providers/`
This reveals the actual exported helpers — adjust the import in Step 2 if names differ.

- [ ] **Step 2: Write the handler**

```ts
import { generateText } from 'ai';
import type { Payload } from 'payload';
import { resolveAgentConfig, getModelForAgent } from '../providers';
import { buildAgentContext } from './build-context';
import type { AgentRunJobPayload } from '../queue/jobs';

const MAX_OUTPUT_CHARS = 5_000;
const MAX_PREVIEW_CHARS = 200;
const DEFAULT_MAX_TOKENS = 2000;

export type AgentRunContext = {
  getPayloadClient: () => Promise<Payload>;
  logger?: { info?: (msg: string) => void; error?: (msg: string) => void };
};

export async function runAgentRunJob(
  data: AgentRunJobPayload,
  ctx: AgentRunContext,
): Promise<void> {
  const cms = await ctx.getPayloadClient();
  const startedAt = new Date();

  const agent = (await cms.findByID({
    collection: 'agents-config',
    id: data.agentConfigId,
    overrideAccess: true,
  })) as {
    id: number;
    name?: string;
    type?: string;
    prompt?: string | null;
    model?: string;
    metrics?: Record<string, unknown> | null;
  } | null;

  if (!agent) {
    throw new Error(`agent not found: ${data.agentConfigId}`);
  }

  await cms.update({
    collection: 'agent-jobs',
    id: data.agentJobId,
    data: {
      status: 'running',
      steps: [{ name: 'agent-run', status: 'running', startedAt: startedAt.toISOString() }],
    },
    overrideAccess: true,
  });

  try {
    const context = await buildAgentContext(cms, data.tenantId);
    const tenant = await cms.findByID({
      collection: 'tenants',
      id: data.tenantId,
      overrideAccess: true,
    });

    const providerConfig = resolveAgentConfig(tenant, agent.type ?? 'generic');
    const model = getModelForAgent(providerConfig, agent.model ?? 'claude-sonnet');

    const result = await generateText({
      model,
      system: agent.prompt ?? `You are the ${agent.name ?? 'PRISM'} agent.`,
      prompt: context,
      maxTokens: DEFAULT_MAX_TOKENS,
    });

    const finishedAt = new Date();
    const duration = finishedAt.getTime() - startedAt.getTime();
    const outputTruncated = result.text.slice(0, MAX_OUTPUT_CHARS);

    await cms.update({
      collection: 'agent-jobs',
      id: data.agentJobId,
      data: {
        status: 'completed',
        steps: [
          {
            name: 'agent-run',
            status: 'completed',
            startedAt: startedAt.toISOString(),
            finishedAt: finishedAt.toISOString(),
            output: outputTruncated,
            inputTokens: result.usage?.promptTokens,
            outputTokens: result.usage?.completionTokens,
          },
        ],
      },
      overrideAccess: true,
    });

    const prevMetrics = (agent.metrics as Record<string, unknown>) ?? {};
    const prevRuns = typeof prevMetrics.runs === 'number' ? prevMetrics.runs : 0;
    await cms.update({
      collection: 'agents-config',
      id: data.agentConfigId,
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

    ctx.logger?.info?.(`agent-run done agent=${data.agentConfigId} duration=${duration}ms`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    ctx.logger?.error?.(`agent-run failed agent=${data.agentConfigId}: ${message}`);
    await cms.update({
      collection: 'agent-jobs',
      id: data.agentJobId,
      data: {
        status: 'failed',
        steps: [{ name: 'agent-run', status: 'failed', error: message }],
      },
      overrideAccess: true,
    });
    await cms.update({
      collection: 'agents-config',
      id: data.agentConfigId,
      data: { status: 'idle' },
      overrideAccess: true,
    });
    throw err;
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add packages/agents/src/jobs/agent-run.ts
git commit -m "feat(agents): generic agent-run handler with AI SDK + audit trail"
```

---

### Task 4: Register handler in worker

**Files:**
- Modify: `packages/agents/src/queue/worker.ts`

- [ ] **Step 1: Read the existing worker bootstrap**

Run: `grep -n "boss.work" packages/agents/src/queue/worker.ts`
Note the pattern used for existing handlers and the `getPayloadClient` accessor.

- [ ] **Step 2: Register `agent-run`**

Add alongside existing `boss.work(...)` calls:

```ts
import { runAgentRunJob } from '../jobs/agent-run';

// ... inside the worker bootstrap, after other boss.work registrations:
await boss.work(
  'agent-run',
  { teamSize: Number(process.env.AGENT_RUN_CONCURRENCY ?? 2), teamConcurrency: 1 },
  async (job) => {
    await runAgentRunJob(job.data, { getPayloadClient, logger });
  },
);
```

The exact variable names (`getPayloadClient`, `logger`) come from the file's existing imports — match them.

- [ ] **Step 3: TypeScript check**

Run: `cd packages/agents && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add packages/agents/src/queue/worker.ts
git commit -m "feat(agents): register agent-run handler in pg-boss worker"
```

---

### Task 5: `triggerAgentRun()`

**Files:**
- Modify: `packages/agents/src/queue/triggers.ts`

- [ ] **Step 1: Read existing triggers**

Run: `grep -n "export async function trigger" packages/agents/src/queue/triggers.ts`
Match the pattern (how they get the boss, create agent-jobs records, etc.).

- [ ] **Step 2: Add `triggerAgentRun`**

```ts
import { getBoss } from './client';
import { getPayloadClient } from './payload-client'; // or whatever the actual accessor is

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
    agentConfigId,
    tenantId,
    triggeredBy,
    agentJobId: agentJob.id as number,
  });
  if (!jobId) {
    throw new Error('pg-boss did not return a jobId for agent-run');
  }
  return { jobId, agentJobId: agentJob.id as number };
}
```

If `agent-jobs` requires different field names (`pipelineType` vs `pipeline`, etc.), adjust to match the collection schema in `packages/collections/src/agent-jobs.ts`.

- [ ] **Step 3: TypeScript check**

Run: `cd packages/agents && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add packages/agents/src/queue/triggers.ts
git commit -m "feat(agents): triggerAgentRun creates agent-job + enqueues pg-boss"
```

---

### Task 6: Cron registration

**Files:**
- Modify: `packages/agents/src/queue/schedules.ts`

- [ ] **Step 1: Read existing schedule registration**

Run: `cat packages/agents/src/queue/schedules.ts`
Confirm `boss.schedule(name, cron, payload)` is the API used. Confirm `cron-parser` is already a dep:

Run: `grep -r "cron-parser" packages/agents/package.json`
If absent, add it.

- [ ] **Step 2: Add a helper to resolve first tenant**

Inside `schedules.ts` (or `triggers.ts`):

```ts
async function resolveFirstTenantId(cms: Payload): Promise<number | null> {
  const result = await cms.find({ collection: 'tenants', limit: 1, overrideAccess: true });
  const t = result.docs[0];
  return t ? (t.id as number) : null;
}
```

- [ ] **Step 3: Register cron agents**

Add (inside the existing schedule bootstrap function, or as a new exported function called during worker boot):

```ts
import { CronExpressionParser } from 'cron-parser';

export async function registerAgentCrons(boss: PgBoss, ctx: { getPayloadClient: () => Promise<Payload>; logger?: { warn?: (s: string) => void } }) {
  const cms = await ctx.getPayloadClient();
  const cronAgents = await cms.find({
    collection: 'agents-config',
    where: { trigger: { equals: 'cron' } },
    limit: 100,
    overrideAccess: true,
  });

  const fallbackTenantId = await resolveFirstTenantId(cms);

  for (const agent of cronAgents.docs as { id: number; cronSchedule?: string }[]) {
    if (!agent.cronSchedule) continue;
    try {
      CronExpressionParser.parse(agent.cronSchedule);
    } catch {
      ctx.logger?.warn?.(`agent ${agent.id}: invalid cron "${agent.cronSchedule}", skipping`);
      continue;
    }
    if (!fallbackTenantId) {
      ctx.logger?.warn?.(`agent ${agent.id}: no tenant available, skipping cron`);
      continue;
    }
    await boss.schedule(
      `agent-run-${agent.id}`,
      agent.cronSchedule,
      {
        agentConfigId: agent.id,
        tenantId: fallbackTenantId,
        triggeredBy: 'cron',
      },
    );
  }
}
```

Call `registerAgentCrons(boss, ctx)` during worker bootstrap (in the existing schedule registration entry point).

- [ ] **Step 4: TypeScript check**

Run: `cd packages/agents && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/queue/schedules.ts packages/agents/package.json
git commit -m "feat(agents): register pg-boss cron schedules for trigger=cron agents"
```

---

### Task 7: Wire dashboard `runAgentAction`

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/agents/actions.ts`

- [ ] **Step 1: Rewrite `runAgentAction`**

Replace the existing stub (which only flips status) with a real trigger call:

```ts
'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { triggerAgentRun } from '@prism/agents/queue/triggers';
import { requireOperator } from '../_lib/requireOperator';

// ... keep existing AgentSaveData, saveAgentAction unchanged ...

export async function runAgentAction(id: number): Promise<void> {
  const { tenant } = await requireOperator();
  const payload = await getPayload({ config });

  // optimistic UI hint — status flips to running immediately
  await payload.update({
    collection: 'agents-config',
    id,
    data: { status: 'running' as const },
    overrideAccess: true,
  });

  await triggerAgentRun(id, tenant.id, 'manual');

  revalidatePath('/dashboard/agents');
  revalidatePath('/dashboard/command');
}
```

If the import path `@prism/agents/queue/triggers` doesn't resolve (subpath exports may not be set), adjust to the package's actual import surface (e.g. `@prism/agents` re-exporting it from index).

- [ ] **Step 2: TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/agents/actions.ts
git commit -m "feat(dashboard): runAgentAction enqueues real pg-boss agent-run job"
```

---

### Task 8: Fetch last agent-jobs in `agents/page.tsx`

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/agents/page.tsx`

- [ ] **Step 1: Add `getLastJobs` and pass to client**

```tsx
import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { AgentsPageClient } from './AgentsPageClient';

export const metadata = { title: 'Agents · PRISM' };

type AgentDoc = {
  id: number;
  name: string;
  type?: string;
  status?: string;
  description?: string;
  prompt?: string;
  model?: string;
  trigger?: string;
  cronSchedule?: string;
  lastRunAt?: string;
  metrics?: Record<string, unknown> | null;
};

export type AgentLastJob = {
  id: number;
  status?: string;
  outputPreview?: string;
  error?: string;
  finishedAt?: string;
};

const TEMPLATE_AGENTS = [
  { type: 'brief-writer', name: 'Brief writer', description: 'Generates content briefs from strategy pillars and recent activity.' },
  { type: 'research', name: 'Research agent', description: 'Pulls relevant references and sources for upcoming briefs.' },
  { type: 'analytics', name: 'Analytics agent', description: 'Surfaces patterns and anomalies in published content performance.' },
  { type: 'distribution', name: 'Distribution agent', description: 'Schedules and ships approved content across configured channels.' },
];

async function getAgents(): Promise<AgentDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'agents-config', limit: 50, overrideAccess: true });
    return result.docs as AgentDoc[];
  } catch {
    return [];
  }
}

async function getLastJobs(agentIds: number[]): Promise<Record<number, AgentLastJob | null>> {
  if (agentIds.length === 0) return {};
  try {
    const payload = await getPayload({ config });
    const entries = await Promise.all(
      agentIds.map(async (aid) => {
        const r = await payload.find({
          collection: 'agent-jobs',
          where: { agent: { equals: aid } },
          sort: '-createdAt',
          limit: 1,
          overrideAccess: true,
        });
        const doc = r.docs[0] as { id: number; status?: string; steps?: { output?: string; error?: string; finishedAt?: string }[] } | undefined;
        if (!doc) return [aid, null] as const;
        const step = doc.steps?.[0];
        return [aid, {
          id: doc.id,
          status: doc.status,
          outputPreview: step?.output?.slice(0, 200),
          error: step?.error,
          finishedAt: step?.finishedAt,
        }] as const;
      }),
    );
    return Object.fromEntries(entries);
  } catch {
    return {};
  }
}

export default async function AgentsPage() {
  const configured = await getAgents();
  const showTemplates = configured.length === 0;
  const lastJobsById = await getLastJobs(configured.map((a) => a.id));

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Operator' }, { label: 'Agents' }]}
        title="Agents"
        actions={<button type="button" className="btn btn--primary">+ New agent</button>}
      />
      <div className="dash-content fade-in">
        <AgentsPageClient
          configured={configured}
          showTemplates={showTemplates}
          TEMPLATE_AGENTS={TEMPLATE_AGENTS}
          lastJobsById={lastJobsById}
        />
      </div>
    </>
  );
}
```

- [ ] **Step 2: Commit (after Task 9 to keep tree green)** — deferred.

---

### Task 9: Render last output in `AgentsPageClient`

**Files:**
- Modify: `apps/cms/src/app/(frontend)/dashboard/agents/AgentsPageClient.tsx`

- [ ] **Step 1: Add `lastJobsById` prop + render block**

Add to imports and props:

```ts
import type { AgentLastJob } from './page';

// inside the existing props type:
export function AgentsPageClient({
  configured,
  showTemplates,
  TEMPLATE_AGENTS,
  lastJobsById,
}: {
  configured: AgentDoc[];
  showTemplates: boolean;
  TEMPLATE_AGENTS: TemplateAgent[];
  lastJobsById: Record<number, AgentLastJob | null>;
}) {
  // ... existing useState, useTransition ...
}
```

Inside the card render, just after the metrics block and just before the `dash-agent-card__foot`, add:

```tsx
{!showTemplates && (() => {
  const lj = lastJobsById[doc.id];
  if (!lj) return null;
  return (
    <div
      style={{
        background: 'var(--surface-1)',
        borderRadius: 'var(--radius-md)',
        padding: '8px 12px',
        marginBottom: 10,
      }}
    >
      <div className="card-section-label" style={{ marginBottom: 6, fontSize: 9 }}>
        Last output
      </div>
      {lj.status === 'running' && (
        <div style={{ fontSize: 12, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="pulse-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-glow)' }} />
          Running…
        </div>
      )}
      {lj.status === 'failed' && (
        <div style={{ fontSize: 11, color: '#ff5555' }}>
          <span className="pill pill--failed" style={{ fontSize: 9, marginRight: 6 }}>failed</span>
          {lj.error?.slice(0, 180) ?? 'Unknown error'}
        </div>
      )}
      {lj.status === 'completed' && lj.outputPreview && (
        <>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-2)', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
            {lj.outputPreview}{lj.outputPreview.length === 200 ? '…' : ''}
          </div>
          <a
            href={`/admin/collections/agent-jobs/${lj.id}`}
            style={{ display: 'inline-block', marginTop: 6, fontSize: 10, color: 'var(--accent-glow)' }}
          >
            View full run →
          </a>
        </>
      )}
    </div>
  );
})()}
```

- [ ] **Step 2: TypeScript check**

Run: `cd apps/cms && npx tsc --noEmit`
Expected: no errors

- [ ] **Step 3: Commit Tasks 8 + 9 together**

```bash
git add \
  apps/cms/src/app/\(frontend\)/dashboard/agents/page.tsx \
  apps/cms/src/app/\(frontend\)/dashboard/agents/AgentsPageClient.tsx
git commit -m "feat(dashboard): show last agent-run output preview on agent cards"
```

---

### Task 10: Final verification

- [ ] **Step 1: Full TypeScript check**

Run: `cd /Users/abhishek/prism && npx tsc --noEmit -p apps/cms && npx tsc --noEmit -p packages/agents`
Expected: no errors anywhere

- [ ] **Step 2: Push**

```bash
git push origin main
```

---

## Self-Review Summary

- ✅ Spec section "New job handler" → Tasks 2, 3
- ✅ Spec section "Trigger plumbing — jobs union" → Task 1
- ✅ Spec section "Trigger plumbing — worker registration" → Task 4
- ✅ Spec section "Trigger plumbing — triggerAgentRun" → Task 5
- ✅ Spec section "Cron scheduling" → Task 6
- ✅ Spec section "Dashboard wiring — actions" → Task 7
- ✅ Spec section "Dashboard wiring — page.tsx fetch last job" → Task 8
- ✅ Spec section "Dashboard wiring — AgentsPageClient last output" → Task 9
- ✅ Type consistency: `AgentRunJobPayload` defined in jobs.ts, used in agent-run.ts, triggers.ts; `AgentLastJob` defined in page.tsx, consumed in AgentsPageClient.tsx
- ✅ Tenancy: explicit "first tenant" pattern documented in Task 6 (cron) and Task 7 (manual)
- ✅ `requireOperator()` dependency on Design 1 is in Task 7
