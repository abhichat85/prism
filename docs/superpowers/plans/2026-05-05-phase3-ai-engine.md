# Phase 3 — Multi-Agent AI Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the multi-agent AI content engine: 10 agents in 3 pipelines, pg-boss queue, pgvector embeddings, strategy layer, feedback webhook, admin UI.

**Architecture:** New `@prism/agents` workspace package owns all agent runtime, embeddings, queue, and pipelines. The CMS (`apps/cms`) wires the package via `payload.onInit`, adds 3 new collections (ContentBriefs, AgentJobs, ContentPerformance), Tenants field updates, API routes, and admin UI components. Multi-provider LLM routing via Vercel AI SDK with per-tenant overrides.

**Tech Stack:**
- Vercel AI SDK (`ai`, `@ai-sdk/anthropic`, `@ai-sdk/openai`, `@ai-sdk/google`, `@ai-sdk/mistral`, `ollama-ai-provider`) — multi-provider LLM
- `pg-boss` — Postgres-backed job queue
- `pgvector` (already in Postgres) — semantic search
- `cheerio` — competitor URL scraping
- `zod` — runtime validation
- `vitest` + `msw` + `@ai-sdk/test` — testing
- Payload v3.84.1 + Next.js 15 (existing)

---

## File structure (top-level)

This task plan creates the following new files and modifies the listed existing ones.

### New package: `packages/agents/`

```
packages/agents/
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── biome.json (extends root)
└── src/
    ├── index.ts                       # Public barrel
    ├── types.ts                       # Public types
    ├── providers/
    │   ├── types.ts                   # AgentName, AgentModelConfig, AgentConfigMap
    │   ├── defaults.ts                # HARDCODED_DEFAULTS
    │   ├── resolve.ts                 # resolveAgentConfig()
    │   ├── resolve.test.ts
    │   ├── index.ts                   # getModelForAgent()
    │   ├── index.test.ts
    │   ├── anthropic.ts
    │   ├── openai.ts
    │   ├── ollama.ts
    │   ├── google.ts
    │   └── mistral.ts
    ├── embeddings/
    │   ├── extract-text.ts            # extractTextFromLexical()
    │   ├── extract-text.test.ts
    │   ├── generate.ts                # generateEmbedding()
    │   ├── generate.test.ts
    │   ├── index-document.ts          # indexDocument()
    │   ├── index-document.test.ts
    │   ├── search.ts                  # semanticSearch()
    │   └── search.test.ts
    ├── queue/
    │   ├── jobs.ts                    # JOB_TYPES + payload schemas
    │   ├── client.ts                  # createQueueClient()
    │   ├── client.test.ts
    │   ├── worker.ts                  # startWorker()
    │   ├── worker.test.ts
    │   ├── tick.ts                    # tick mode handler
    │   ├── tick.test.ts
    │   └── schedules.ts               # registerSchedules()
    ├── agents/
    │   ├── base.ts                    # Agent, AgentContext, AgentResult, helpers
    │   ├── base.test.ts
    │   ├── ai-author.ts               # getOrCreateAiAuthor()
    │   ├── ai-author.test.ts
    │   ├── research.ts
    │   ├── research.test.ts
    │   ├── writer.ts
    │   ├── writer.test.ts
    │   ├── editor.ts
    │   ├── editor.test.ts
    │   ├── brand-voice.ts
    │   ├── brand-voice.test.ts
    │   ├── fact-check.ts
    │   ├── fact-check.test.ts
    │   ├── seo.ts
    │   ├── seo.test.ts
    │   ├── headline.ts
    │   ├── headline.test.ts
    │   ├── image.ts
    │   ├── image.test.ts
    │   ├── repurposer.ts
    │   ├── repurposer.test.ts
    │   ├── translator.ts
    │   └── translator.test.ts
    ├── pipelines/
    │   ├── content-pipeline.ts
    │   ├── content-pipeline.test.ts
    │   ├── repurpose-pipeline.ts
    │   ├── repurpose-pipeline.test.ts
    │   ├── translate-pipeline.ts
    │   └── translate-pipeline.test.ts
    └── strategy/
        ├── scrape.ts                  # cheerio HTML extractor
        ├── scrape.test.ts
        ├── score.ts                   # gap scoring
        ├── score.test.ts
        ├── brief-generator.ts
        ├── brief-generator.test.ts
        ├── strategy-agent.ts
        └── strategy-agent.test.ts
```

### New collection files (`packages/collections/src/`)

```
content-briefs.ts
content-briefs.test.ts
agent-jobs.ts
agent-jobs.test.ts
content-performance.ts
content-performance.test.ts
```

### CMS files

```
apps/cms/src/
├── migrations/
│   └── YYYYMMDD-add-content-embeddings.ts        # new
├── app/api/
│   ├── agents/
│   │   ├── content/trigger/route.ts              # new
│   │   ├── repurpose/trigger/route.ts            # new
│   │   ├── translate/trigger/route.ts            # new
│   │   ├── strategy/scan/route.ts                # new
│   │   ├── jobs/[id]/route.ts                    # new
│   │   └── tick/route.ts                         # new
│   └── analytics-webhook/route.ts                # new (sibling of /api/agents)
├── components/admin/
│   ├── ContentBriefRunButton.tsx                 # new
│   ├── AgentJobTimeline.tsx                      # new
│   └── PostRepurposeTranslateActions.tsx         # new
└── payload.config.ts                             # modify (onInit + new collections)
```

### Modified files

- `packages/collections/src/tenants.ts` — add 4 fields
- `packages/collections/src/index.ts` — export new collections
- `packages/collections/package.json` — exports map for new collections
- `apps/cms/src/payload.config.ts` — register collections, onInit, custom components
- `apps/cms/src/middleware.ts` — admit new API routes
- `apps/cms/src/app/api/_lib/auth.ts` — agent route auth (extracts shared logic)
- `apps/cms/package.json` — add `@prism/agents` workspace dep
- `apps/cms/vercel.json` — add cron for tick mode
- `packages/core/src/client.ts` — add `agents` accessor
- `packages/core/src/types.ts` — agent types (`AgentJob`, `ContentBrief`, etc.)
- `packages/test/src/mock-client.ts` — mock `agents` resource
- `packages/test/src/fixtures.ts` — agent fixtures
- `package.json` — pnpm overrides for new deps if needed
- `docs/architecture.md` — Phase 3 sections
- `README.md` — Phase 3 status

---

## Pre-Task: New Dependencies

The plan adds these dependencies. Each task introduces them as needed; they are listed here for reference.

| Package | Version | Where |
|---------|---------|-------|
| `ai` | `^4.0.0` | `@prism/agents` |
| `@ai-sdk/anthropic` | `^1.0.0` | `@prism/agents` |
| `@ai-sdk/openai` | `^1.0.0` | `@prism/agents` |
| `@ai-sdk/google` | `^1.0.0` | `@prism/agents` |
| `@ai-sdk/mistral` | `^1.0.0` | `@prism/agents` |
| `ollama-ai-provider` | `^1.0.0` | `@prism/agents` |
| `pg-boss` | `^10.0.0` | `@prism/agents` |
| `cheerio` | `^1.0.0` | `@prism/agents` |
| `zod` | `^3.23.0` | `@prism/agents` + `apps/cms` |
| `swr` | `^2.2.0` | `apps/cms` (admin UI polling) |
| `@ai-sdk/test` | `^1.0.0` | `@prism/agents` (devDep) |

---

## Task 1: Scaffold `@prism/agents` package

**Files:**
- Create: `packages/agents/package.json`
- Create: `packages/agents/tsconfig.json`
- Create: `packages/agents/vitest.config.ts`
- Create: `packages/agents/src/index.ts`
- Create: `packages/agents/src/types.ts`
- Create: `packages/agents/src/index.test.ts`

### Context

Set up a workspace package mirroring `@prism/collections`. Tests must run via `vitest`. The package is private (not published).

- [ ] **Step 1: Create `packages/agents/package.json`**

```json
{
  "name": "@prism/agents",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts"
  },
  "scripts": {
    "lint": "biome check src",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "payload": "3.84.1"
  },
  "devDependencies": {
    "@prism/tsconfig": "workspace:*",
    "vitest": "2.1.4"
  }
}
```

- [ ] **Step 2: Create `packages/agents/tsconfig.json`**

```json
{
  "extends": "@prism/tsconfig/base.json",
  "include": ["src"]
}
```

- [ ] **Step 3: Create `packages/agents/vitest.config.ts`**

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
  },
});
```

- [ ] **Step 4: Create `packages/agents/src/types.ts`**

```typescript
// Public types — re-exported from index.ts
export type {
  AgentName,
  AgentModelConfig,
  AgentConfigMap,
} from './providers/types';
```

- [ ] **Step 5: Create `packages/agents/src/index.ts`**

```typescript
// Barrel export — populated as the package grows
export const PHASE_3_VERSION = '0.0.0';
```

- [ ] **Step 6: Create `packages/agents/src/index.test.ts`**

```typescript
import { describe, expect, it } from 'vitest';
import { PHASE_3_VERSION } from './index';

describe('@prism/agents barrel', () => {
  it('exports PHASE_3_VERSION', () => {
    expect(PHASE_3_VERSION).toBe('0.0.0');
  });
});
```

- [ ] **Step 7: Install dependencies and verify package boots**

Run: `cd /Users/abhishek/prism && pnpm install`

Expected: New workspace `@prism/agents` linked.

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test`

Expected: 1 test passing.

- [ ] **Step 8: Commit**

```bash
git add packages/agents/
git commit -m "chore(agents): scaffold @prism/agents workspace package"
```

---

## Task 2: Provider types + hardcoded defaults

**Files:**
- Create: `packages/agents/src/providers/types.ts`
- Create: `packages/agents/src/providers/defaults.ts`
- Create: `packages/agents/src/providers/defaults.test.ts`

### Context

Define the canonical agent name list and the `AgentModelConfig` shape. These types are the contract every agent and the provider resolver depend on.

- [ ] **Step 1: Create `packages/agents/src/providers/types.ts`**

```typescript
export type AgentName =
  | 'research'
  | 'writer'
  | 'editor'
  | 'factCheck'
  | 'brandVoice'
  | 'seo'
  | 'headline'
  | 'image'
  | 'repurposer'
  | 'translator';

export const AGENT_NAMES: readonly AgentName[] = [
  'research',
  'writer',
  'editor',
  'factCheck',
  'brandVoice',
  'seo',
  'headline',
  'image',
  'repurposer',
  'translator',
] as const;

export type ProviderName =
  | 'anthropic'
  | 'openai'
  | 'ollama'
  | 'google'
  | 'mistral';

export interface AgentModelConfig {
  provider: ProviderName | string;
  model: string;
  baseURL?: string;
  apiKey?: string;
  maxTokens?: number;
  temperature?: number;
}

export type AgentConfigMap = Partial<Record<AgentName, AgentModelConfig>>;
```

- [ ] **Step 2: Write the failing test for defaults**

Create `packages/agents/src/providers/defaults.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { AGENT_NAMES } from './types';
import { HARDCODED_DEFAULTS } from './defaults';

describe('HARDCODED_DEFAULTS', () => {
  it('has an entry for every agent', () => {
    for (const agent of AGENT_NAMES) {
      expect(HARDCODED_DEFAULTS[agent]).toBeDefined();
    }
  });

  it('image agent uses an image-capable provider/model', () => {
    expect(HARDCODED_DEFAULTS.image.provider).toBe('openai');
    expect(HARDCODED_DEFAULTS.image.model).toMatch(/dall-e/);
  });

  it('writer uses a higher-capability model than research', () => {
    expect(HARDCODED_DEFAULTS.writer.model).toMatch(/sonnet/);
    expect(HARDCODED_DEFAULTS.research.model).toMatch(/haiku/);
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/providers/defaults.test.ts`

Expected: FAIL — module './defaults' not found.

- [ ] **Step 4: Implement `packages/agents/src/providers/defaults.ts`**

```typescript
import type { AgentModelConfig, AgentName } from './types';

export const HARDCODED_DEFAULTS: Record<AgentName, AgentModelConfig> = {
  research:   { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  writer:     { provider: 'anthropic', model: 'claude-sonnet-4-6' },
  editor:     { provider: 'anthropic', model: 'claude-sonnet-4-6' },
  factCheck:  { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  brandVoice: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  seo:        { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  headline:   { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  image:      { provider: 'openai',    model: 'dall-e-3'          },
  repurposer: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
  translator: { provider: 'anthropic', model: 'claude-haiku-4-5'  },
};
```

- [ ] **Step 5: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/providers/defaults.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/agents/src/providers/types.ts packages/agents/src/providers/defaults.ts packages/agents/src/providers/defaults.test.ts
git commit -m "feat(agents): add provider types and hardcoded model defaults"
```

---

## Task 3: `resolveAgentConfig()` — 3-level fallback

**Files:**
- Create: `packages/agents/src/providers/resolve.ts`
- Create: `packages/agents/src/providers/resolve.test.ts`

### Context

The resolver implements the priority chain: per-tenant override → env vars → hardcoded defaults. Each level fully populates `AgentModelConfig`; partial env vars (only PROVIDER without MODEL) fall through to defaults.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/providers/resolve.test.ts`:

```typescript
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resolveAgentConfig } from './resolve';

describe('resolveAgentConfig', () => {
  const originalEnv = { ...process.env };
  beforeEach(() => {
    for (const k of Object.keys(process.env)) {
      if (k.startsWith('AGENT_')) delete process.env[k];
    }
  });
  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('returns hardcoded default when nothing is configured', () => {
    const cfg = resolveAgentConfig('writer', null);
    expect(cfg.provider).toBe('anthropic');
    expect(cfg.model).toBe('claude-sonnet-4-6');
  });

  it('uses env vars when both PROVIDER and MODEL are set', () => {
    process.env.AGENT_WRITER_PROVIDER = 'openai';
    process.env.AGENT_WRITER_MODEL = 'gpt-4o';
    const cfg = resolveAgentConfig('writer', null);
    expect(cfg.provider).toBe('openai');
    expect(cfg.model).toBe('gpt-4o');
  });

  it('falls through to defaults if only env PROVIDER is set', () => {
    process.env.AGENT_WRITER_PROVIDER = 'openai';
    // no MODEL
    const cfg = resolveAgentConfig('writer', null);
    expect(cfg.provider).toBe('anthropic');
    expect(cfg.model).toBe('claude-sonnet-4-6');
  });

  it('respects BASE_URL and API_KEY env vars', () => {
    process.env.AGENT_WRITER_PROVIDER = 'ollama';
    process.env.AGENT_WRITER_MODEL = 'llama3';
    process.env.AGENT_WRITER_BASE_URL = 'http://my-ollama:11434';
    process.env.AGENT_WRITER_API_KEY = 'sk-test';
    const cfg = resolveAgentConfig('writer', null);
    expect(cfg.baseURL).toBe('http://my-ollama:11434');
    expect(cfg.apiKey).toBe('sk-test');
  });

  it('uses tenant override over env vars', () => {
    process.env.AGENT_WRITER_PROVIDER = 'openai';
    process.env.AGENT_WRITER_MODEL = 'gpt-4o';
    const cfg = resolveAgentConfig('writer', {
      writer: { provider: 'mistral', model: 'mistral-large' },
    });
    expect(cfg.provider).toBe('mistral');
    expect(cfg.model).toBe('mistral-large');
  });

  it('handles factCheck → FACTCHECK env key correctly', () => {
    process.env.AGENT_FACTCHECK_PROVIDER = 'google';
    process.env.AGENT_FACTCHECK_MODEL = 'gemini-1.5-flash';
    const cfg = resolveAgentConfig('factCheck', null);
    expect(cfg.provider).toBe('google');
    expect(cfg.model).toBe('gemini-1.5-flash');
  });

  it('handles brandVoice → BRANDVOICE env key correctly', () => {
    process.env.AGENT_BRANDVOICE_PROVIDER = 'mistral';
    process.env.AGENT_BRANDVOICE_MODEL = 'mistral-small';
    const cfg = resolveAgentConfig('brandVoice', null);
    expect(cfg.provider).toBe('mistral');
  });

  it('returns default when tenantConfig has the key but is undefined', () => {
    const cfg = resolveAgentConfig('writer', { writer: undefined });
    expect(cfg.provider).toBe('anthropic');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/providers/resolve.test.ts`

Expected: FAIL — module './resolve' not found.

- [ ] **Step 3: Implement `packages/agents/src/providers/resolve.ts`**

```typescript
import { HARDCODED_DEFAULTS } from './defaults';
import type { AgentConfigMap, AgentModelConfig, AgentName } from './types';

const envKey = (agent: AgentName): string => agent.toUpperCase();

export function resolveAgentConfig(
  agent: AgentName,
  tenantConfig: AgentConfigMap | null | undefined,
): AgentModelConfig {
  // 1. Per-tenant override
  const tenantOverride = tenantConfig?.[agent];
  if (tenantOverride) return tenantOverride;

  // 2. Environment variables (require both PROVIDER and MODEL)
  const prefix = `AGENT_${envKey(agent)}`;
  const envProvider = process.env[`${prefix}_PROVIDER`];
  const envModel = process.env[`${prefix}_MODEL`];
  if (envProvider && envModel) {
    const cfg: AgentModelConfig = { provider: envProvider, model: envModel };
    const baseURL = process.env[`${prefix}_BASE_URL`];
    const apiKey = process.env[`${prefix}_API_KEY`];
    if (baseURL) cfg.baseURL = baseURL;
    if (apiKey) cfg.apiKey = apiKey;
    return cfg;
  }

  // 3. Hardcoded fallback
  return HARDCODED_DEFAULTS[agent];
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/providers/resolve.test.ts`

Expected: 8 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/providers/resolve.ts packages/agents/src/providers/resolve.test.ts
git commit -m "feat(agents): add resolveAgentConfig with tenant > env > default fallback"
```

---

## Task 4: Provider factory + provider adapters

**Files:**
- Create: `packages/agents/src/providers/anthropic.ts`
- Create: `packages/agents/src/providers/openai.ts`
- Create: `packages/agents/src/providers/ollama.ts`
- Create: `packages/agents/src/providers/google.ts`
- Create: `packages/agents/src/providers/mistral.ts`
- Create: `packages/agents/src/providers/index.ts`
- Create: `packages/agents/src/providers/index.test.ts`
- Modify: `packages/agents/package.json` (add deps)

### Context

`getModelForAgent(agent, tenantConfig)` returns a Vercel AI SDK `LanguageModel`. Each provider has a tiny adapter file so swapping or adding providers is one file. The factory dispatches on `config.provider`.

- [ ] **Step 1: Add Vercel AI SDK dependencies**

Modify `packages/agents/package.json` dependencies:

```json
{
  "dependencies": {
    "@ai-sdk/anthropic": "^1.0.0",
    "@ai-sdk/google": "^1.0.0",
    "@ai-sdk/mistral": "^1.0.0",
    "@ai-sdk/openai": "^1.0.0",
    "ai": "^4.0.0",
    "ollama-ai-provider": "^1.0.0",
    "payload": "3.84.1"
  }
}
```

Run: `cd /Users/abhishek/prism && pnpm install`

Expected: dependencies installed under `@prism/agents`.

- [ ] **Step 2: Commit deps**

```bash
git add packages/agents/package.json pnpm-lock.yaml
git commit -m "chore(agents): add Vercel AI SDK + provider packages"
```

- [ ] **Step 3: Create `packages/agents/src/providers/anthropic.ts`**

```typescript
import { createAnthropic } from '@ai-sdk/anthropic';
import type { LanguageModel } from 'ai';
import type { AgentModelConfig } from './types';

export function createAnthropicModel(config: AgentModelConfig): LanguageModel {
  const provider = createAnthropic({ apiKey: config.apiKey });
  return provider(config.model);
}
```

- [ ] **Step 4: Create `packages/agents/src/providers/openai.ts`**

```typescript
import { createOpenAI } from '@ai-sdk/openai';
import type { LanguageModel } from 'ai';
import type { AgentModelConfig } from './types';

export function createOpenAIModel(config: AgentModelConfig): LanguageModel {
  const provider = createOpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseURL,
  });
  return provider(config.model);
}
```

- [ ] **Step 5: Create `packages/agents/src/providers/ollama.ts`**

```typescript
import type { LanguageModel } from 'ai';
import { createOllama } from 'ollama-ai-provider';
import type { AgentModelConfig } from './types';

export function createOllamaModel(config: AgentModelConfig): LanguageModel {
  const provider = createOllama({
    baseURL: config.baseURL ?? 'http://localhost:11434/api',
  });
  return provider(config.model);
}
```

- [ ] **Step 6: Create `packages/agents/src/providers/google.ts`**

```typescript
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import type { LanguageModel } from 'ai';
import type { AgentModelConfig } from './types';

export function createGoogleModel(config: AgentModelConfig): LanguageModel {
  const provider = createGoogleGenerativeAI({ apiKey: config.apiKey });
  return provider(config.model);
}
```

- [ ] **Step 7: Create `packages/agents/src/providers/mistral.ts`**

```typescript
import { createMistral } from '@ai-sdk/mistral';
import type { LanguageModel } from 'ai';
import type { AgentModelConfig } from './types';

export function createMistralModel(config: AgentModelConfig): LanguageModel {
  const provider = createMistral({ apiKey: config.apiKey });
  return provider(config.model);
}
```

- [ ] **Step 8: Write the failing test for `getModelForAgent`**

Create `packages/agents/src/providers/index.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { getModelForAgent } from './index';

describe('getModelForAgent', () => {
  it('returns a model for the default writer config (anthropic)', () => {
    const model = getModelForAgent('writer', null);
    expect(model).toBeDefined();
    // Vercel AI SDK models expose modelId
    expect((model as { modelId?: string }).modelId).toMatch(/sonnet/);
  });

  it('respects per-tenant openai override', () => {
    const model = getModelForAgent('writer', {
      writer: { provider: 'openai', model: 'gpt-4o' },
    });
    expect((model as { modelId?: string }).modelId).toBe('gpt-4o');
  });

  it('falls back to OpenAI-compatible adapter for unknown provider strings', () => {
    const model = getModelForAgent('writer', {
      writer: {
        provider: 'groq',
        model: 'llama-3-70b',
        baseURL: 'https://api.groq.com/openai/v1',
        apiKey: 'gsk_test',
      },
    });
    expect(model).toBeDefined();
  });

  it('routes ollama requests through ollama adapter', () => {
    const model = getModelForAgent('research', {
      research: { provider: 'ollama', model: 'llama3', baseURL: 'http://localhost:11434/api' },
    });
    expect(model).toBeDefined();
  });

  it('routes google requests through google adapter', () => {
    const model = getModelForAgent('translator', {
      translator: { provider: 'google', model: 'gemini-1.5-flash' },
    });
    expect(model).toBeDefined();
  });
});
```

- [ ] **Step 9: Implement `packages/agents/src/providers/index.ts`**

```typescript
import type { LanguageModel } from 'ai';
import { createAnthropicModel } from './anthropic';
import { createGoogleModel } from './google';
import { createMistralModel } from './mistral';
import { createOllamaModel } from './ollama';
import { createOpenAIModel } from './openai';
import { resolveAgentConfig } from './resolve';
import type { AgentConfigMap, AgentName } from './types';

export { resolveAgentConfig } from './resolve';
export { HARDCODED_DEFAULTS } from './defaults';
export type {
  AgentConfigMap,
  AgentModelConfig,
  AgentName,
  ProviderName,
} from './types';
export { AGENT_NAMES } from './types';

export function getModelForAgent(
  agent: AgentName,
  tenantConfig: AgentConfigMap | null | undefined,
): LanguageModel {
  const config = resolveAgentConfig(agent, tenantConfig);
  switch (config.provider) {
    case 'anthropic': return createAnthropicModel(config);
    case 'openai':    return createOpenAIModel(config);
    case 'ollama':    return createOllamaModel(config);
    case 'google':    return createGoogleModel(config);
    case 'mistral':   return createMistralModel(config);
    default:
      // Treat unknown providers as OpenAI-compatible (Groq, Together, Fireworks, vLLM, ...)
      return createOpenAIModel(config);
  }
}
```

- [ ] **Step 10: Run tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test`

Expected: all tests PASS.

- [ ] **Step 11: Commit provider factory**

```bash
git add packages/agents/src/providers/
git commit -m "feat(agents): add multi-provider factory (anthropic, openai, ollama, google, mistral, openai-compat)"
```

---

## Task 5: Embedding text extraction

**Files:**
- Create: `packages/agents/src/embeddings/extract-text.ts`
- Create: `packages/agents/src/embeddings/extract-text.test.ts`

### Context

Lexical state is a tree of nodes; we need plain text out for embedding. Walks `root.children` recursively, joins text nodes, drops formatting. Handles paragraph, heading, list, code, quote, callout, link, upload nodes.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/embeddings/extract-text.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { extractTextFromLexical } from './extract-text';

describe('extractTextFromLexical', () => {
  it('returns empty string for null input', () => {
    expect(extractTextFromLexical(null)).toBe('');
  });

  it('extracts text from a single paragraph', () => {
    const state = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'Hello world' }],
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Hello world');
  });

  it('joins multiple paragraphs with double newlines', () => {
    const state = {
      root: {
        children: [
          { type: 'paragraph', children: [{ type: 'text', text: 'First' }] },
          { type: 'paragraph', children: [{ type: 'text', text: 'Second' }] },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('First\n\nSecond');
  });

  it('extracts heading text', () => {
    const state = {
      root: {
        children: [
          { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Section Title' }] },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Section Title');
  });

  it('joins list items with newlines', () => {
    const state = {
      root: {
        children: [
          {
            type: 'list',
            children: [
              { type: 'listitem', children: [{ type: 'text', text: 'Item 1' }] },
              { type: 'listitem', children: [{ type: 'text', text: 'Item 2' }] },
            ],
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Item 1\nItem 2');
  });

  it('flattens nested formatted spans', () => {
    const state = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'Bold ', format: 1 },
              { type: 'text', text: 'and italic', format: 2 },
            ],
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Bold and italic');
  });

  it('extracts text from code blocks', () => {
    const state = {
      root: {
        children: [
          {
            type: 'block',
            fields: { blockType: 'code', code: 'const x = 1;' },
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toContain('const x = 1;');
  });

  it('skips upload (image) nodes', () => {
    const state = {
      root: {
        children: [
          { type: 'upload', value: { id: '1' } },
          { type: 'paragraph', children: [{ type: 'text', text: 'Caption' }] },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Caption');
  });

  it('handles links by extracting child text', () => {
    const state = {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'Click ' },
              {
                type: 'link',
                children: [{ type: 'text', text: 'here' }],
              },
              { type: 'text', text: ' for more' },
            ],
          },
        ],
      },
    };
    expect(extractTextFromLexical(state)).toBe('Click here for more');
  });

  it('handles deeply malformed input gracefully', () => {
    expect(extractTextFromLexical({ root: null })).toBe('');
    expect(extractTextFromLexical({ root: { children: null } })).toBe('');
    expect(extractTextFromLexical({})).toBe('');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/embeddings/extract-text.test.ts`

Expected: FAIL — module not found.

- [ ] **Step 3: Implement `packages/agents/src/embeddings/extract-text.ts`**

```typescript
type LexicalNode = {
  type?: string;
  text?: string;
  children?: LexicalNode[];
  fields?: { blockType?: string; code?: string; content?: LexicalNode };
};

type LexicalState = {
  root?: { children?: LexicalNode[] | null } | null;
} | null | undefined;

const SKIPPED_TYPES = new Set(['upload', 'horizontalrule', 'block-image']);

function nodeText(node: LexicalNode): string {
  if (!node || typeof node !== 'object') return '';
  if (SKIPPED_TYPES.has(node.type ?? '')) return '';

  // Custom Block: code or callout
  if (node.type === 'block' && node.fields) {
    if (node.fields.blockType === 'code' && typeof node.fields.code === 'string') {
      return node.fields.code;
    }
    // Callout has nested rich-text content
    if (node.fields.content) {
      return extractTextFromLexical({ root: { children: [node.fields.content as LexicalNode] } });
    }
  }

  // Plain text node
  if (node.type === 'text' && typeof node.text === 'string') {
    return node.text;
  }

  // Containers — recurse children
  if (Array.isArray(node.children)) {
    const parts = node.children.map(nodeText).filter((s) => s.length > 0);
    if (node.type === 'list') return parts.join('\n');
    return parts.join('');
  }

  return '';
}

export function extractTextFromLexical(state: LexicalState): string {
  if (!state || typeof state !== 'object') return '';
  const children = state.root?.children;
  if (!Array.isArray(children)) return '';

  const blocks: string[] = [];
  for (const child of children) {
    const text = nodeText(child);
    if (text.length > 0) blocks.push(text);
  }
  return blocks.join('\n\n');
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/embeddings/extract-text.test.ts`

Expected: 10 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/embeddings/extract-text.ts packages/agents/src/embeddings/extract-text.test.ts
git commit -m "feat(agents): add Lexical → plain-text extractor for embeddings"
```

---

## Task 6: `generateEmbedding()` with Vercel AI SDK

**Files:**
- Create: `packages/agents/src/embeddings/generate.ts`
- Create: `packages/agents/src/embeddings/generate.test.ts`

### Context

Wraps `embed()` from the `ai` package. Configurable via `EMBEDDING_PROVIDER` and `EMBEDDING_MODEL` env vars. Default: `openai` + `text-embedding-3-small` (1536 dim).

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/embeddings/generate.test.ts`:

```typescript
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const embedMock = vi.fn();
vi.mock('ai', () => ({
  embed: (args: unknown) => embedMock(args),
}));

const openaiMock = { embedding: vi.fn((model: string) => ({ modelId: model })) };
vi.mock('@ai-sdk/openai', () => ({
  createOpenAI: vi.fn(() => openaiMock),
  openai: openaiMock,
}));

describe('generateEmbedding', () => {
  beforeEach(() => {
    embedMock.mockReset();
    openaiMock.embedding.mockClear();
    embedMock.mockResolvedValue({ embedding: new Array(1536).fill(0.1) });
  });
  afterEach(() => {
    delete process.env.EMBEDDING_PROVIDER;
    delete process.env.EMBEDDING_MODEL;
  });

  it('returns a 1536-dim embedding by default', async () => {
    const { generateEmbedding } = await import('./generate');
    const v = await generateEmbedding('hello world');
    expect(v).toHaveLength(1536);
  });

  it('uses text-embedding-3-small by default', async () => {
    const { generateEmbedding } = await import('./generate');
    await generateEmbedding('hello');
    expect(openaiMock.embedding).toHaveBeenCalledWith('text-embedding-3-small');
  });

  it('respects EMBEDDING_MODEL env var', async () => {
    process.env.EMBEDDING_MODEL = 'text-embedding-3-large';
    vi.resetModules();
    const { generateEmbedding } = await import('./generate');
    await generateEmbedding('hello');
    expect(openaiMock.embedding).toHaveBeenCalledWith('text-embedding-3-large');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/embeddings/generate.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/embeddings/generate.ts`**

```typescript
import { embed } from 'ai';
import { openai } from '@ai-sdk/openai';

const DEFAULT_MODEL = 'text-embedding-3-small';

export async function generateEmbedding(text: string): Promise<number[]> {
  const modelId = process.env.EMBEDDING_MODEL ?? DEFAULT_MODEL;
  const result = await embed({
    model: openai.embedding(modelId),
    value: text,
  });
  return result.embedding;
}

export const EMBEDDING_DIMENSIONS = 1536;
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/embeddings/generate.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/embeddings/generate.ts packages/agents/src/embeddings/generate.test.ts
git commit -m "feat(agents): add generateEmbedding using Vercel AI SDK"
```

---

## Task 7: pgvector migration

**Files:**
- Create: `apps/cms/src/migrations/20260505_120000_add_content_embeddings.ts`
- Modify: `apps/cms/src/payload.config.ts` — none yet (Payload picks up new migrations automatically)

### Context

Custom Payload migration that runs raw SQL to create the `content_embeddings` table with `pgvector`. Payload v3 migrations receive `{ payload, req, db }` — we use the underlying postgres pool via `db.drizzle.session`.

- [ ] **Step 1: Verify Payload migration scaffolding**

Run: `cd /Users/abhishek/prism/apps/cms && ls src/migrations/ 2>/dev/null || echo "empty dir"`

Expected: directory exists, may be empty.

- [ ] **Step 2: Create the migration file**

Create `apps/cms/src/migrations/20260505_120000_add_content_embeddings.ts`:

```typescript
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres';

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const sql = `
    CREATE EXTENSION IF NOT EXISTS vector;

    CREATE TABLE IF NOT EXISTS content_embeddings (
      id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      doc_id       text NOT NULL,
      collection   text NOT NULL,
      tenant_id    text NOT NULL,
      content      text NOT NULL,
      embedding    vector(1536) NOT NULL,
      indexed_at   timestamptz NOT NULL DEFAULT now(),
      UNIQUE (doc_id, collection)
    );

    CREATE INDEX IF NOT EXISTS content_embeddings_tenant_idx
      ON content_embeddings (tenant_id);

    CREATE INDEX IF NOT EXISTS content_embeddings_hnsw_idx
      ON content_embeddings
      USING hnsw (embedding vector_cosine_ops);
  `;

  // Payload exposes the underlying pg pool via db.drizzle.session.client (postgres adapter)
  // The simpler stable API: payload.db.drizzle.execute() with raw SQL.
  // biome-ignore lint/suspicious/noExplicitAny: drizzle types not exported from payload
  const drizzle: any = (payload.db as any).drizzle;
  await drizzle.execute(sql);
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  const sql = `
    DROP INDEX IF EXISTS content_embeddings_hnsw_idx;
    DROP INDEX IF EXISTS content_embeddings_tenant_idx;
    DROP TABLE IF EXISTS content_embeddings;
  `;
  // biome-ignore lint/suspicious/noExplicitAny: drizzle types not exported from payload
  const drizzle: any = (payload.db as any).drizzle;
  await drizzle.execute(sql);
}
```

- [ ] **Step 3: Apply the migration**

Make sure Postgres is running:

Run: `docker compose -f /Users/abhishek/prism/infra/docker/docker-compose.yml up -d`

Apply:

Run: `cd /Users/abhishek/prism/apps/cms && pnpm payload migrate`

Expected: migration `20260505_120000_add_content_embeddings` reported as applied.

- [ ] **Step 4: Verify the table exists**

Run: `docker exec docker-postgres-1 psql -U prism -d prism -c "\d content_embeddings"`

Expected: table exists with vector(1536) column and HNSW index.

- [ ] **Step 5: Commit**

```bash
git add apps/cms/src/migrations/20260505_120000_add_content_embeddings.ts
git commit -m "feat(cms): add content_embeddings table migration with pgvector HNSW index"
```

---

## Task 8: `indexDocument()` raw-SQL helper

**Files:**
- Create: `packages/agents/src/embeddings/index-document.ts`
- Create: `packages/agents/src/embeddings/index-document.test.ts`

### Context

`indexDocument` performs an UPSERT into `content_embeddings` keyed on `(doc_id, collection)`. It accepts a Payload instance, extracts the underlying pool, and runs a parameterized query. Tests use a fake `payload` exposing a stub `query()`.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/embeddings/index-document.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';
import { indexDocument } from './index-document';

function fakePayload() {
  const query = vi.fn().mockResolvedValue({ rowCount: 1 });
  return {
    payload: { db: { pool: { query } } } as never,
    query,
  };
}

describe('indexDocument', () => {
  it('upserts the embedding row', async () => {
    const { payload, query } = fakePayload();
    await indexDocument({
      payload,
      docId: 'p1',
      collection: 'posts',
      tenantId: 't1',
      content: 'hello world',
      embedding: new Array(1536).fill(0.1),
    });
    expect(query).toHaveBeenCalledTimes(1);
    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/insert into content_embeddings/i);
    expect(sql).toMatch(/on conflict.*do update/i);
    expect(params[0]).toBe('p1');
    expect(params[1]).toBe('posts');
    expect(params[2]).toBe('t1');
    expect(params[3]).toBe('hello world');
    // Embedding serialized as pgvector literal
    expect(typeof params[4]).toBe('string');
    expect(params[4]).toMatch(/^\[/);
    expect(params[4]).toMatch(/\]$/);
  });

  it('rejects empty embedding arrays', async () => {
    const { payload } = fakePayload();
    await expect(
      indexDocument({
        payload,
        docId: 'p1',
        collection: 'posts',
        tenantId: 't1',
        content: 'x',
        embedding: [],
      }),
    ).rejects.toThrow(/embedding/i);
  });

  it('rejects wrong-dimension embeddings', async () => {
    const { payload } = fakePayload();
    await expect(
      indexDocument({
        payload,
        docId: 'p1',
        collection: 'posts',
        tenantId: 't1',
        content: 'x',
        embedding: new Array(512).fill(0.1),
      }),
    ).rejects.toThrow(/1536/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/embeddings/index-document.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/embeddings/index-document.ts`**

```typescript
import type { Payload } from 'payload';
import { EMBEDDING_DIMENSIONS } from './generate';

interface IndexArgs {
  payload: Payload;
  docId: string;
  collection: string;
  tenantId: string;
  content: string;
  embedding: number[];
}

const UPSERT_SQL = `
  INSERT INTO content_embeddings (doc_id, collection, tenant_id, content, embedding)
  VALUES ($1, $2, $3, $4, $5::vector)
  ON CONFLICT (doc_id, collection)
  DO UPDATE SET
    content     = EXCLUDED.content,
    embedding   = EXCLUDED.embedding,
    tenant_id   = EXCLUDED.tenant_id,
    indexed_at  = now()
`;

export async function indexDocument(args: IndexArgs): Promise<void> {
  if (args.embedding.length === 0) {
    throw new Error('indexDocument: embedding array is empty');
  }
  if (args.embedding.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(
      `indexDocument: embedding has ${args.embedding.length} dimensions, expected ${EMBEDDING_DIMENSIONS}`,
    );
  }

  const vectorLiteral = `[${args.embedding.join(',')}]`;

  // biome-ignore lint/suspicious/noExplicitAny: pool typed loosely by Payload
  const pool: any = (args.payload as any).db?.pool;
  if (!pool || typeof pool.query !== 'function') {
    throw new Error('indexDocument: payload.db.pool not available');
  }

  await pool.query(UPSERT_SQL, [
    args.docId,
    args.collection,
    args.tenantId,
    args.content,
    vectorLiteral,
  ]);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/embeddings/index-document.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/embeddings/index-document.ts packages/agents/src/embeddings/index-document.test.ts
git commit -m "feat(agents): add indexDocument upsert helper for content_embeddings"
```

---

## Task 9: `semanticSearch()` raw-SQL helper

**Files:**
- Create: `packages/agents/src/embeddings/search.ts`
- Create: `packages/agents/src/embeddings/search.test.ts`

### Context

Tenant-scoped semantic search using cosine distance (`<=>`). Returns up to `limit` results with cosine similarity score (1 − distance). The search query is embedded by `generateEmbedding`.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/embeddings/search.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

vi.mock('./generate', () => ({
  generateEmbedding: vi.fn().mockResolvedValue(new Array(1536).fill(0.1)),
  EMBEDDING_DIMENSIONS: 1536,
}));

import { semanticSearch } from './search';

function fakePayload(rows: Array<Record<string, unknown>>) {
  const query = vi.fn().mockResolvedValue({ rows });
  return {
    payload: { db: { pool: { query } } } as never,
    query,
  };
}

describe('semanticSearch', () => {
  it('returns ranked results with score and tenant filter', async () => {
    const { payload, query } = fakePayload([
      { doc_id: 'p1', collection: 'posts', score: 0.91, content: 'about ai' },
      { doc_id: 'p2', collection: 'posts', score: 0.82, content: 'about ml' },
    ]);
    const results = await semanticSearch({
      payload,
      query: 'AI agents',
      tenantId: 't1',
      limit: 5,
    });
    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({
      docId: 'p1',
      collection: 'posts',
      score: 0.91,
      content: 'about ai',
    });
    const [sql, params] = query.mock.calls[0];
    expect(sql).toMatch(/from content_embeddings/i);
    expect(sql).toMatch(/where tenant_id =/i);
    expect(params[1]).toBe('t1');
    expect(params[2]).toBe(5);
  });

  it('uses default limit of 5 when not provided', async () => {
    const { payload, query } = fakePayload([]);
    await semanticSearch({ payload, query: 'x', tenantId: 't1' });
    expect(query.mock.calls[0][1][2]).toBe(5);
  });

  it('returns empty array when no rows', async () => {
    const { payload } = fakePayload([]);
    const results = await semanticSearch({ payload, query: 'x', tenantId: 't1' });
    expect(results).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/embeddings/search.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/embeddings/search.ts`**

```typescript
import type { Payload } from 'payload';
import { generateEmbedding } from './generate';

export interface SearchHit {
  docId: string;
  collection: string;
  score: number;
  content: string;
}

interface SearchArgs {
  payload: Payload;
  query: string;
  tenantId: string;
  limit?: number;
}

const SEARCH_SQL = `
  SELECT
    doc_id,
    collection,
    1 - (embedding <=> $1::vector) AS score,
    content
  FROM content_embeddings
  WHERE tenant_id = $2
  ORDER BY embedding <=> $1::vector
  LIMIT $3
`;

export async function semanticSearch(args: SearchArgs): Promise<SearchHit[]> {
  const limit = args.limit ?? 5;
  const queryEmbedding = await generateEmbedding(args.query);
  const vectorLiteral = `[${queryEmbedding.join(',')}]`;

  // biome-ignore lint/suspicious/noExplicitAny: pool typed loosely by Payload
  const pool: any = (args.payload as any).db?.pool;
  if (!pool || typeof pool.query !== 'function') {
    throw new Error('semanticSearch: payload.db.pool not available');
  }

  const result = await pool.query(SEARCH_SQL, [vectorLiteral, args.tenantId, limit]);
  return (result.rows as Array<{ doc_id: string; collection: string; score: number; content: string }>)
    .map((r) => ({
      docId: r.doc_id,
      collection: r.collection,
      score: Number(r.score),
      content: r.content,
    }));
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/embeddings/search.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/embeddings/search.ts packages/agents/src/embeddings/search.test.ts
git commit -m "feat(agents): add semanticSearch with tenant-scoped pgvector cosine distance"
```

---

## Task 10: pg-boss queue client

**Files:**
- Create: `packages/agents/src/queue/jobs.ts`
- Create: `packages/agents/src/queue/client.ts`
- Create: `packages/agents/src/queue/client.test.ts`
- Modify: `packages/agents/package.json` — add `pg-boss`

### Context

Define every job type with a payload schema (zod). `createQueueClient(connectionString)` builds a pg-boss instance configured with our schema (`prism_jobs`). The client is a singleton — one per process.

- [ ] **Step 1: Add `pg-boss` and `zod` dependencies**

Modify `packages/agents/package.json`:

```json
{
  "dependencies": {
    "@ai-sdk/anthropic": "^1.0.0",
    "@ai-sdk/google": "^1.0.0",
    "@ai-sdk/mistral": "^1.0.0",
    "@ai-sdk/openai": "^1.0.0",
    "ai": "^4.0.0",
    "ollama-ai-provider": "^1.0.0",
    "payload": "3.84.1",
    "pg-boss": "^10.0.0",
    "zod": "^3.23.0"
  }
}
```

Run: `cd /Users/abhishek/prism && pnpm install`

- [ ] **Step 2: Commit deps**

```bash
git add packages/agents/package.json pnpm-lock.yaml
git commit -m "chore(agents): add pg-boss and zod dependencies"
```

- [ ] **Step 3: Create `packages/agents/src/queue/jobs.ts`**

```typescript
import { z } from 'zod';

export const JOB_TYPES = {
  CONTENT_PIPELINE:   'content-pipeline',
  REPURPOSE_PIPELINE: 'repurpose-pipeline',
  TRANSLATE_PIPELINE: 'translate-pipeline',
  EMBED_DOCUMENT:     'embed-document',
  STRATEGY_SCAN:      'strategy-scan',
} as const;

export type JobName = (typeof JOB_TYPES)[keyof typeof JOB_TYPES];

export const ContentPipelinePayload = z.object({
  agentJobId: z.string(),
});
export type ContentPipelinePayload = z.infer<typeof ContentPipelinePayload>;

export const RepurposePipelinePayload = z.object({
  agentJobId: z.string(),
});
export type RepurposePipelinePayload = z.infer<typeof RepurposePipelinePayload>;

export const TranslatePipelinePayload = z.object({
  agentJobId: z.string(),
});
export type TranslatePipelinePayload = z.infer<typeof TranslatePipelinePayload>;

export const EmbedDocumentPayload = z.object({
  docId: z.string(),
  collection: z.string(),
  tenantId: z.string(),
});
export type EmbedDocumentPayload = z.infer<typeof EmbedDocumentPayload>;

export const StrategyScanPayload = z.object({
  tenantId: z.string(),
});
export type StrategyScanPayload = z.infer<typeof StrategyScanPayload>;

export const PAYLOAD_SCHEMAS = {
  [JOB_TYPES.CONTENT_PIPELINE]:   ContentPipelinePayload,
  [JOB_TYPES.REPURPOSE_PIPELINE]: RepurposePipelinePayload,
  [JOB_TYPES.TRANSLATE_PIPELINE]: TranslatePipelinePayload,
  [JOB_TYPES.EMBED_DOCUMENT]:     EmbedDocumentPayload,
  [JOB_TYPES.STRATEGY_SCAN]:      StrategyScanPayload,
} as const;
```

- [ ] **Step 4: Write the failing test for the client**

Create `packages/agents/src/queue/client.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const startMock = vi.fn().mockResolvedValue(undefined);
const stopMock = vi.fn().mockResolvedValue(undefined);

vi.mock('pg-boss', () => {
  return {
    default: vi.fn().mockImplementation((opts: unknown) => ({
      start: startMock,
      stop: stopMock,
      _opts: opts,
    })),
  };
});

import { createQueueClient } from './client';

describe('createQueueClient', () => {
  it('creates a pg-boss instance with the given connection string', async () => {
    const client = await createQueueClient({ connectionString: 'postgres://x' });
    expect(client).toBeDefined();
    expect(startMock).toHaveBeenCalledTimes(1);
  });

  it('reuses the singleton when called twice', async () => {
    startMock.mockClear();
    const a = await createQueueClient({ connectionString: 'postgres://x' });
    const b = await createQueueClient({ connectionString: 'postgres://x' });
    expect(a).toBe(b);
    expect(startMock).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 5: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/client.test.ts`

Expected: FAIL.

- [ ] **Step 6: Implement `packages/agents/src/queue/client.ts`**

```typescript
import PgBoss from 'pg-boss';

export interface QueueClientOptions {
  connectionString: string;
  schema?: string;
}

let singleton: PgBoss | null = null;

export async function createQueueClient(opts: QueueClientOptions): Promise<PgBoss> {
  if (singleton) return singleton;

  const boss = new PgBoss({
    connectionString: opts.connectionString,
    schema: opts.schema ?? 'prism_jobs',
    // Sensible defaults — overridable via env in worker
    archiveCompletedAfterSeconds: 60 * 60 * 24 * 7,
    deleteAfterDays: 14,
  });

  await boss.start();
  singleton = boss;
  return boss;
}

export function _resetClientForTests(): void {
  singleton = null;
}
```

- [ ] **Step 7: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/client.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 8: Commit**

```bash
git add packages/agents/src/queue/jobs.ts packages/agents/src/queue/client.ts packages/agents/src/queue/client.test.ts
git commit -m "feat(agents): add pg-boss queue client and job type registry"
```

---

## Task 11: Agent base interface + helpers

**Files:**
- Create: `packages/agents/src/agents/base.ts`
- Create: `packages/agents/src/agents/base.test.ts`

### Context

Defines the canonical `Agent<I, O>` shape, the `AgentContext` (carries tenant, payload, jobId), and `AgentResult<O>` (output + preview + telemetry). Also exposes `runWithTelemetry()` — a helper that times an agent call and shapes its return value.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/base.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';
import type { AgentContext } from './base';
import { previewOf, runWithTelemetry } from './base';

describe('previewOf', () => {
  it('returns the first 500 chars of a string', () => {
    const text = 'a'.repeat(700);
    expect(previewOf(text)).toHaveLength(500);
  });

  it('handles short strings unchanged', () => {
    expect(previewOf('hello')).toBe('hello');
  });

  it('JSON-stringifies non-string outputs and truncates', () => {
    const out = { foo: 'bar', deeply: { nested: 'x'.repeat(600) } };
    const preview = previewOf(out);
    expect(preview.length).toBeLessThanOrEqual(500);
    expect(preview).toContain('foo');
  });

  it('returns empty string for null/undefined', () => {
    expect(previewOf(null)).toBe('');
    expect(previewOf(undefined)).toBe('');
  });
});

describe('runWithTelemetry', () => {
  const ctx: AgentContext = {
    tenantId: 't1',
    tenantConfig: null,
    payload: {} as never,
    jobId: 'job-1',
  };

  it('wraps successful runs with model + token telemetry', async () => {
    const fn = vi.fn().mockResolvedValue({
      output: { hello: 'world' },
      tokensIn: 10,
      tokensOut: 20,
      model: 'anthropic/claude-haiku-4-5',
    });

    const result = await runWithTelemetry('writer', ctx, fn);
    expect(result.output).toEqual({ hello: 'world' });
    expect(result.preview).toContain('hello');
    expect(result.tokensIn).toBe(10);
    expect(result.model).toBe('anthropic/claude-haiku-4-5');
    expect(fn).toHaveBeenCalledWith(ctx);
  });

  it('throws if the inner function throws', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('boom'));
    await expect(runWithTelemetry('writer', ctx, fn)).rejects.toThrow('boom');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/base.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/base.ts`**

```typescript
import type { Payload } from 'payload';
import type { AgentConfigMap, AgentName } from '../providers/types';

export interface AgentContext {
  tenantId: string;
  tenantConfig: AgentConfigMap | null;
  payload: Payload;
  jobId: string;
}

export interface AgentResult<Output> {
  output: Output;
  preview: string;
  tokensIn: number;
  tokensOut: number;
  model: string;
}

export interface Agent<Input, Output> {
  name: AgentName;
  run(input: Input, ctx: AgentContext): Promise<AgentResult<Output>>;
}

const PREVIEW_MAX = 500;

export function previewOf(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.slice(0, PREVIEW_MAX);
  try {
    const json = JSON.stringify(value);
    return json.slice(0, PREVIEW_MAX);
  } catch {
    return String(value).slice(0, PREVIEW_MAX);
  }
}

interface RawAgentReturn<Output> {
  output: Output;
  tokensIn: number;
  tokensOut: number;
  model: string;
}

export async function runWithTelemetry<Output>(
  _name: AgentName,
  ctx: AgentContext,
  fn: (ctx: AgentContext) => Promise<RawAgentReturn<Output>>,
): Promise<AgentResult<Output>> {
  const raw = await fn(ctx);
  return {
    output: raw.output,
    preview: previewOf(raw.output),
    tokensIn: raw.tokensIn,
    tokensOut: raw.tokensOut,
    model: raw.model,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/base.test.ts`

Expected: 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/base.ts packages/agents/src/agents/base.test.ts
git commit -m "feat(agents): add Agent base interface, AgentContext, runWithTelemetry helper"
```

---

## Task 12: ContentBriefs collection

**Files:**
- Create: `packages/collections/src/content-briefs.ts`
- Create: `packages/collections/src/content-briefs.test.ts`

### Context

Mirrors the pattern from Phase 2 collections — uses `tenantScopedRead` / `tenantScopedWrite` helpers. The brief is a versioned, tenant-scoped collection. `agentJob` is a `relationship` populated by the trigger code (not the user). `source` defaults to `'manual'`.

- [ ] **Step 1: Write the failing test**

Create `packages/collections/src/content-briefs.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { ContentBriefs } from './content-briefs';

describe('ContentBriefs collection', () => {
  it('has slug "content-briefs"', () => {
    expect(ContentBriefs.slug).toBe('content-briefs');
  });

  it('uses title as admin title', () => {
    expect(ContentBriefs.admin?.useAsTitle).toBe('title');
  });

  it('has all required fields', () => {
    const fields = ContentBriefs.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fields).toContain('title');
    expect(fields).toContain('topic');
    expect(fields).toContain('targetCollection');
    expect(fields).toContain('keywords');
    expect(fields).toContain('targetAudience');
    expect(fields).toContain('tone');
    expect(fields).toContain('outline');
    expect(fields).toContain('status');
    expect(fields).toContain('source');
    expect(fields).toContain('agentJob');
    expect(fields).toContain('performanceContext');
  });

  it('targetCollection has the four valid options', () => {
    const targetCol = ContentBriefs.fields.find(
      (f) => 'name' in f && f.name === 'targetCollection',
    );
    expect(targetCol).toBeDefined();
    if (targetCol && 'options' in targetCol) {
      const values = (targetCol.options as Array<{ value: string }>).map((o) => o.value);
      expect(values).toEqual(['posts', 'newsletters', 'case-studies', 'docs']);
    }
  });

  it('status has 6 options including suggested and dismissed', () => {
    const status = ContentBriefs.fields.find(
      (f) => 'name' in f && f.name === 'status',
    );
    if (status && 'options' in status) {
      const values = (status.options as Array<{ value: string }>).map((o) => o.value);
      expect(values).toEqual([
        'suggested', 'approved', 'dismissed',
        'in_progress', 'completed', 'failed',
      ]);
    }
  });

  it('versioning is enabled with drafts and max 25', () => {
    expect(ContentBriefs.versions).toBeDefined();
    if (typeof ContentBriefs.versions === 'object') {
      expect(ContentBriefs.versions.drafts).toBe(true);
      expect(ContentBriefs.versions.maxPerDoc).toBe(25);
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/content-briefs.test.ts`

Expected: FAIL — module not found.

- [ ] **Step 3: Implement `packages/collections/src/content-briefs.ts`**

```typescript
import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

export const ContentBriefs: CollectionConfig = {
  slug: 'content-briefs',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'source', 'targetCollection', 'updatedAt'],
    description: 'AI content pipeline briefs — manual or strategy-suggested.',
  },
  versions: { drafts: true, maxPerDoc: 25 },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: ({ req }) =>
      Boolean(req.user && (req.user as { role?: string }).role === 'admin'),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'topic', type: 'textarea', required: true },
    {
      name: 'targetCollection',
      type: 'select',
      required: true,
      options: [
        { label: 'Posts',         value: 'posts' },
        { label: 'Newsletters',   value: 'newsletters' },
        { label: 'Case Studies',  value: 'case-studies' },
        { label: 'Docs',          value: 'docs' },
      ],
    },
    {
      name: 'keywords',
      type: 'array',
      fields: [{ name: 'keyword', type: 'text', required: true }],
      admin: { description: 'SEO target keywords.' },
    },
    { name: 'targetAudience', type: 'text' },
    {
      name: 'tone',
      type: 'select',
      defaultValue: 'professional',
      options: [
        { label: 'Professional',  value: 'professional' },
        { label: 'Conversational', value: 'conversational' },
        { label: 'Technical',     value: 'technical' },
        { label: 'Storytelling',  value: 'storytelling' },
      ],
    },
    { name: 'outline', type: 'richText' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'suggested',
      required: true,
      options: [
        { label: 'Suggested',    value: 'suggested' },
        { label: 'Approved',     value: 'approved' },
        { label: 'Dismissed',    value: 'dismissed' },
        { label: 'In Progress',  value: 'in_progress' },
        { label: 'Completed',    value: 'completed' },
        { label: 'Failed',       value: 'failed' },
      ],
    },
    {
      name: 'source',
      type: 'select',
      defaultValue: 'manual',
      admin: { readOnly: true, position: 'sidebar' },
      options: [
        { label: 'Manual',         value: 'manual' },
        { label: 'Strategy Agent', value: 'strategy_agent' },
      ],
    },
    {
      name: 'agentJob',
      type: 'relationship',
      relationTo: 'agent-jobs',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'performanceContext',
      type: 'json',
      admin: {
        readOnly: true,
        description: 'Strategy agent attaches gap score and competitor refs.',
      },
    },
  ],
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/content-briefs.test.ts`

Expected: 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/collections/src/content-briefs.ts packages/collections/src/content-briefs.test.ts
git commit -m "feat(collections): add ContentBriefs collection"
```

---

## Task 13: AgentJobs collection

**Files:**
- Create: `packages/collections/src/agent-jobs.ts`
- Create: `packages/collections/src/agent-jobs.test.ts`

### Context

Audit trail for every pipeline run. `steps` is an array tracking each agent's progress. Editor-or-above can read; only the agent code (running with prag_* key) creates and updates.

- [ ] **Step 1: Write the failing test**

Create `packages/collections/src/agent-jobs.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { AgentJobs } from './agent-jobs';

describe('AgentJobs collection', () => {
  it('has slug "agent-jobs"', () => {
    expect(AgentJobs.slug).toBe('agent-jobs');
  });

  it('has all top-level fields', () => {
    const fields = AgentJobs.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(fields).toContain('contentBrief');
    expect(fields).toContain('sourcePost');
    expect(fields).toContain('pipeline');
    expect(fields).toContain('status');
    expect(fields).toContain('steps');
    expect(fields).toContain('resultId');
    expect(fields).toContain('resultCollection');
    expect(fields).toContain('startedAt');
    expect(fields).toContain('completedAt');
    expect(fields).toContain('errorMessage');
  });

  it('pipeline has 3 options', () => {
    const f = AgentJobs.fields.find((x) => 'name' in x && x.name === 'pipeline');
    if (f && 'options' in f) {
      const values = (f.options as Array<{ value: string }>).map((o) => o.value);
      expect(values).toEqual(['content', 'repurpose', 'translate']);
    }
  });

  it('status has 5 lifecycle states', () => {
    const f = AgentJobs.fields.find((x) => 'name' in x && x.name === 'status');
    if (f && 'options' in f) {
      const values = (f.options as Array<{ value: string }>).map((o) => o.value);
      expect(values).toEqual(['queued', 'running', 'completed', 'failed', 'cancelled']);
    }
  });

  it('steps array has agent, status, model, tokens fields', () => {
    const steps = AgentJobs.fields.find((x) => 'name' in x && x.name === 'steps');
    expect(steps).toBeDefined();
    if (steps && 'fields' in steps) {
      const subNames = (steps.fields as Array<{ name?: string }>).map((f) => f.name);
      expect(subNames).toContain('agent');
      expect(subNames).toContain('status');
      expect(subNames).toContain('startedAt');
      expect(subNames).toContain('completedAt');
      expect(subNames).toContain('outputPreview');
      expect(subNames).toContain('error');
      expect(subNames).toContain('model');
      expect(subNames).toContain('tokensIn');
      expect(subNames).toContain('tokensOut');
    }
  });

  it('resultId and resultCollection are read-only', () => {
    const ridField = AgentJobs.fields.find((f) => 'name' in f && f.name === 'resultId');
    expect((ridField as { admin?: { readOnly?: boolean } })?.admin?.readOnly).toBe(true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/agent-jobs.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/collections/src/agent-jobs.ts`**

```typescript
import type { CollectionConfig } from 'payload';
import { tenantScopedRead } from './access/tenant-scoped';

const isAdmin = ({ req }: { req: { user?: unknown } }) =>
  Boolean(req.user && (req.user as { role?: string }).role === 'admin');

const isAuthenticated = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);

export const AgentJobs: CollectionConfig = {
  slug: 'agent-jobs',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['pipeline', 'status', 'startedAt', 'completedAt'],
    description: 'Audit trail for every agent pipeline run.',
  },
  access: {
    read: tenantScopedRead,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'contentBrief',
      type: 'relationship',
      relationTo: 'content-briefs',
      admin: { description: 'Set for content pipelines; null for repurpose/translate.' },
    },
    {
      name: 'sourcePost',
      type: 'relationship',
      relationTo: 'posts',
      admin: { description: 'Set for repurpose/translate pipelines.' },
    },
    {
      name: 'pipeline',
      type: 'select',
      required: true,
      options: [
        { label: 'Content',   value: 'content' },
        { label: 'Repurpose', value: 'repurpose' },
        { label: 'Translate', value: 'translate' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'queued',
      options: [
        { label: 'Queued',    value: 'queued' },
        { label: 'Running',   value: 'running' },
        { label: 'Completed', value: 'completed' },
        { label: 'Failed',    value: 'failed' },
        { label: 'Cancelled', value: 'cancelled' },
      ],
    },
    {
      name: 'steps',
      type: 'array',
      fields: [
        { name: 'agent', type: 'text', required: true },
        {
          name: 'status',
          type: 'select',
          required: true,
          options: [
            { label: 'Pending', value: 'pending' },
            { label: 'Running', value: 'running' },
            { label: 'Done',    value: 'done' },
            { label: 'Failed',  value: 'failed' },
            { label: 'Skipped', value: 'skipped' },
          ],
        },
        { name: 'startedAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'completedAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'outputPreview', type: 'textarea' },
        { name: 'error', type: 'textarea' },
        { name: 'model', type: 'text' },
        { name: 'tokensIn', type: 'number' },
        { name: 'tokensOut', type: 'number' },
      ],
    },
    { name: 'resultId',         type: 'text', admin: { readOnly: true } },
    { name: 'resultCollection', type: 'text', admin: { readOnly: true } },
    {
      name: 'startedAt',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'completedAt',
      type: 'date',
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    { name: 'errorMessage', type: 'textarea', admin: { readOnly: true } },
  ],
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/agent-jobs.test.ts`

Expected: 6 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/collections/src/agent-jobs.ts packages/collections/src/agent-jobs.test.ts
git commit -m "feat(collections): add AgentJobs audit-trail collection"
```

---

## Task 14: ContentPerformance collection

**Files:**
- Create: `packages/collections/src/content-performance.ts`
- Create: `packages/collections/src/content-performance.test.ts`

### Context

Stores analytics data received from external tools. Tenant-scoped, no versioning. Read by Strategy Agent during gap scoring.

- [ ] **Step 1: Write the failing test**

Create `packages/collections/src/content-performance.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { ContentPerformance } from './content-performance';

describe('ContentPerformance collection', () => {
  it('has slug "content-performance"', () => {
    expect(ContentPerformance.slug).toBe('content-performance');
  });

  it('has all metric fields', () => {
    const names = ContentPerformance.fields.flatMap((f) =>
      'name' in f && typeof f.name === 'string' ? [f.name] : [],
    );
    expect(names).toContain('post');
    expect(names).toContain('source');
    expect(names).toContain('pageViews');
    expect(names).toContain('uniqueVisitors');
    expect(names).toContain('avgTimeOnPage');
    expect(names).toContain('bounceRate');
    expect(names).toContain('conversions');
    expect(names).toContain('measuredAt');
  });

  it('post and source and measuredAt are required', () => {
    const post = ContentPerformance.fields.find((f) => 'name' in f && f.name === 'post');
    expect((post as { required?: boolean }).required).toBe(true);
    const source = ContentPerformance.fields.find((f) => 'name' in f && f.name === 'source');
    expect((source as { required?: boolean }).required).toBe(true);
    const measuredAt = ContentPerformance.fields.find((f) => 'name' in f && f.name === 'measuredAt');
    expect((measuredAt as { required?: boolean }).required).toBe(true);
  });

  it('versioning is not enabled', () => {
    expect(ContentPerformance.versions).toBeFalsy();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/content-performance.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/collections/src/content-performance.ts`**

```typescript
import type { CollectionConfig } from 'payload';
import { tenantScopedRead } from './access/tenant-scoped';

const isAdmin = ({ req }: { req: { user?: unknown } }) =>
  Boolean(req.user && (req.user as { role?: string }).role === 'admin');

const isAuthenticated = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);

export const ContentPerformance: CollectionConfig = {
  slug: 'content-performance',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['post', 'source', 'pageViews', 'measuredAt'],
    description: 'Analytics data received from external tools per post.',
  },
  access: {
    read: tenantScopedRead,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAdmin,
  },
  fields: [
    { name: 'post',   type: 'relationship', relationTo: 'posts', required: true },
    {
      name: 'source',
      type: 'text',
      required: true,
      admin: { description: 'Analytics tool name (e.g. plausible, ga4).' },
    },
    { name: 'pageViews',      type: 'number' },
    { name: 'uniqueVisitors', type: 'number' },
    { name: 'avgTimeOnPage',  type: 'number', admin: { description: 'Seconds.' } },
    { name: 'bounceRate',     type: 'number', admin: { description: '0–100.' } },
    { name: 'conversions',    type: 'number' },
    {
      name: 'measuredAt',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
  indexes: [
    {
      fields: ['post', 'source', 'measuredAt'],
      unique: true,
    },
  ],
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/content-performance.test.ts`

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/collections/src/content-performance.ts packages/collections/src/content-performance.test.ts
git commit -m "feat(collections): add ContentPerformance analytics collection"
```

---

## Task 15: Tenants — Phase 3 fields

**Files:**
- Modify: `packages/collections/src/tenants.ts`
- Modify: `packages/collections/src/tenants.test.ts`

### Context

Add four fields to the existing Tenants collection: `translationLanguages` (array of text), `agentConfig` (JSON code editor), `dailyStrategyScan` (checkbox), `strategyScanCron` (text with cron default).

- [ ] **Step 1: Read current tenants test**

Run: `cat /Users/abhishek/prism/packages/collections/src/tenants.test.ts`

Note the existing test structure.

- [ ] **Step 2: Add Phase 3 field tests**

Append to `packages/collections/src/tenants.test.ts`:

```typescript
describe('Tenants — Phase 3 fields', () => {
  it('has translationLanguages array field', () => {
    const f = Tenants.fields.find((x) => 'name' in x && x.name === 'translationLanguages');
    expect(f).toBeDefined();
    if (f && 'type' in f) expect(f.type).toBe('array');
  });

  it('has agentConfig JSON field', () => {
    const f = Tenants.fields.find((x) => 'name' in x && x.name === 'agentConfig');
    expect(f).toBeDefined();
    if (f && 'type' in f) expect(f.type).toBe('json');
  });

  it('has dailyStrategyScan checkbox defaulting to false', () => {
    const f = Tenants.fields.find((x) => 'name' in x && x.name === 'dailyStrategyScan');
    expect(f).toBeDefined();
    if (f && 'type' in f) {
      expect(f.type).toBe('checkbox');
      expect((f as { defaultValue?: boolean }).defaultValue).toBe(false);
    }
  });

  it('has strategyScanCron text field with daily 6am default', () => {
    const f = Tenants.fields.find((x) => 'name' in x && x.name === 'strategyScanCron');
    expect(f).toBeDefined();
    if (f && 'defaultValue' in f) {
      expect(f.defaultValue).toBe('0 6 * * *');
    }
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/tenants.test.ts`

Expected: 4 new tests FAIL.

- [ ] **Step 4: Modify `packages/collections/src/tenants.ts` — add fields after `allowedOrigins`**

Find the closing `]` of the `fields` array and insert the following entries before it:

```typescript
    {
      name: 'translationLanguages',
      type: 'array',
      fields: [
        {
          name: 'language',
          type: 'text',
          required: true,
          admin: { description: 'ISO 639-1 code (e.g. "es", "fr").' },
        },
      ],
      admin: { description: 'Languages the Translator agent produces sibling docs in.' },
    },
    {
      name: 'agentConfig',
      type: 'json',
      admin: {
        description:
          'Per-tenant agent model overrides. Schema: { agentName: { provider, model, baseURL?, apiKey? } }. Empty = falls back to env vars then defaults.',
      },
    },
    {
      name: 'dailyStrategyScan',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Opt in to daily Strategy Agent scans of competitor URLs.',
      },
    },
    {
      name: 'strategyScanCron',
      type: 'text',
      defaultValue: '0 6 * * *',
      admin: {
        description: 'Cron expression for the daily strategy scan (default 06:00 UTC).',
      },
    },
```

- [ ] **Step 5: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/tenants.test.ts`

Expected: all tests PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/collections/src/tenants.ts packages/collections/src/tenants.test.ts
git commit -m "feat(collections): add Phase 3 fields to Tenants (translationLanguages, agentConfig, dailyStrategyScan, strategyScanCron)"
```

---

## Task 16: Wire 3 new collections into the barrel + Payload config

**Files:**
- Modify: `packages/collections/src/index.ts`
- Modify: `packages/collections/package.json` (exports)
- Modify: `apps/cms/src/payload.config.ts`

### Context

Register the three new collections in the barrel export, package.json exports map, and `apps/cms/src/payload.config.ts` collections array (and multi-tenant plugin).

- [ ] **Step 1: Update `packages/collections/src/index.ts`**

```typescript
export { AgentJobs } from './agent-jobs';
export { Authors } from './authors';
export { CaseStudies } from './case-studies';
export { ContentBriefs } from './content-briefs';
export { ContentPerformance } from './content-performance';
export { DocsCollection } from './docs-collection';
export { Media } from './media';
export { Newsletters } from './newsletters';
export { Pages } from './pages';
export { Posts } from './posts';
export { Snippets } from './snippets';
export { Tags } from './tags';
export { Tenants } from './tenants';
```

- [ ] **Step 2: Update `packages/collections/package.json` exports map**

```json
{
  "exports": {
    ".": "./src/index.ts",
    "./tenants": "./src/tenants.ts",
    "./authors": "./src/authors.ts",
    "./tags": "./src/tags.ts",
    "./media": "./src/media.ts",
    "./posts": "./src/posts.ts",
    "./newsletters": "./src/newsletters.ts",
    "./case-studies": "./src/case-studies.ts",
    "./docs": "./src/docs-collection.ts",
    "./snippets": "./src/snippets.ts",
    "./pages": "./src/pages.ts",
    "./content-briefs": "./src/content-briefs.ts",
    "./agent-jobs": "./src/agent-jobs.ts",
    "./content-performance": "./src/content-performance.ts"
  }
}
```

- [ ] **Step 3: Update `apps/cms/src/payload.config.ts` import + collections array**

Replace the `from '@prism/collections'` import with:

```typescript
import {
  AgentJobs,
  Authors,
  CaseStudies,
  ContentBriefs,
  ContentPerformance,
  DocsCollection,
  Media,
  Newsletters,
  Pages,
  Posts,
  Snippets,
  Tags,
  Tenants,
} from '@prism/collections';
```

Update the `collections` array:

```typescript
collections: [
  Tenants,
  Authors,
  Tags,
  Media,
  Posts,
  Newsletters,
  CaseStudies,
  DocsCollection,
  Snippets,
  Pages,
  ContentBriefs,
  AgentJobs,
  ContentPerformance,
],
```

Update the `multiTenantPlugin` collections map:

```typescript
multiTenantPlugin({
  collections: {
    media: {},
    tags: {},
    posts: {},
    newsletters: {},
    'case-studies': {},
    docs: {},
    snippets: {},
    pages: {},
    'content-briefs': {},
    'agent-jobs': {},
    'content-performance': {},
  },
  // ... rest unchanged
}),
```

- [ ] **Step 4: Run typecheck and tests**

Run: `cd /Users/abhishek/prism && pnpm typecheck`

Expected: PASS.

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test`

Expected: all tests PASS.

- [ ] **Step 5: Commit barrel + exports update**

```bash
git add packages/collections/src/index.ts packages/collections/package.json
git commit -m "feat(collections): export Phase 3 collections"
```

- [ ] **Step 6: Commit Payload config**

```bash
git add apps/cms/src/payload.config.ts
git commit -m "feat(cms): wire ContentBriefs, AgentJobs, ContentPerformance into Payload config + multi-tenant plugin"
```

---

## Task 17: AI Agent Author resolver

**Files:**
- Create: `packages/agents/src/agents/ai-author.ts`
- Create: `packages/agents/src/agents/ai-author.test.ts`

### Context

Each tenant gets one Author with `isAiAgent: true` for content attribution. The resolver creates it on demand: queries by email pattern `ai-agent-<tenantSlug>@prism.local`, creates if missing.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/ai-author.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';
import { getOrCreateAiAuthor } from './ai-author';

function fakePayload(found: unknown[] = []) {
  const find = vi.fn().mockResolvedValue({ docs: found });
  const create = vi.fn().mockResolvedValue({ id: 'author-new', email: 'created' });
  return {
    payload: { find, create } as never,
    find,
    create,
  };
}

describe('getOrCreateAiAuthor', () => {
  it('returns the existing author when one is found', async () => {
    const { payload, find, create } = fakePayload([{ id: 'a1', email: 'ai-agent-einstein-labs@prism.local' }]);
    const author = await getOrCreateAiAuthor({
      payload,
      tenantId: 't1',
      tenantSlug: 'einstein-labs',
      tenantName: 'Einstein Labs',
    });
    expect(author.id).toBe('a1');
    expect(create).not.toHaveBeenCalled();
    expect(find).toHaveBeenCalledTimes(1);
  });

  it('creates a new author when none exists', async () => {
    const { payload, create } = fakePayload([]);
    await getOrCreateAiAuthor({
      payload,
      tenantId: 't1',
      tenantSlug: 'einstein-labs',
      tenantName: 'Einstein Labs',
    });
    expect(create).toHaveBeenCalledTimes(1);
    const arg = create.mock.calls[0][0];
    expect(arg.collection).toBe('authors');
    expect(arg.data.email).toBe('ai-agent-einstein-labs@prism.local');
    expect(arg.data.name).toBe('Einstein Labs AI Agent');
    expect(arg.data.isAiAgent).toBe(true);
    expect(arg.data.role).toBe('author');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/ai-author.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/ai-author.ts`**

```typescript
import type { Payload } from 'payload';

interface Args {
  payload: Payload;
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
}

export interface AiAuthor {
  id: string | number;
  email: string;
}

export async function getOrCreateAiAuthor(args: Args): Promise<AiAuthor> {
  const email = `ai-agent-${args.tenantSlug}@prism.local`;

  const existing = await args.payload.find({
    collection: 'authors',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
  });

  if (existing.docs.length > 0) {
    const doc = existing.docs[0] as { id: string | number; email: string };
    return { id: doc.id, email: doc.email };
  }

  // Generate a random password for the AI author (never used, but Payload requires one)
  const password = `ai-${Math.random().toString(36).slice(2)}-${Date.now()}`;

  const created = await args.payload.create({
    collection: 'authors',
    data: {
      email,
      password,
      name: `${args.tenantName} AI Agent`,
      role: 'author',
      isAiAgent: true,
      tenants: [args.tenantId],
    },
  });
  return { id: (created as { id: string | number }).id, email };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/ai-author.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/ai-author.ts packages/agents/src/agents/ai-author.test.ts
git commit -m "feat(agents): add getOrCreateAiAuthor for AI content attribution"
```

---

## Task 18: Research Agent

**Files:**
- Create: `packages/agents/src/agents/research.ts`
- Create: `packages/agents/src/agents/research.test.ts`
- Modify: `packages/agents/package.json` — add `@ai-sdk/test`

### Context

Research agent uses `generateObject` with a zod schema. Inputs: `{ brief }`. Outputs: `{ findings: ResearchPoint[], sources: string[], summary: string }`. We mock the Vercel AI SDK in tests.

- [ ] **Step 1: Add `@ai-sdk/test` devDep**

Modify `packages/agents/package.json` devDependencies:

```json
{
  "devDependencies": {
    "@ai-sdk/test": "^1.0.0",
    "@prism/tsconfig": "workspace:*",
    "vitest": "2.1.4"
  }
}
```

Run: `cd /Users/abhishek/prism && pnpm install`

- [ ] **Step 2: Commit dep**

```bash
git add packages/agents/package.json pnpm-lock.yaml
git commit -m "chore(agents): add @ai-sdk/test for agent unit tests"
```

- [ ] **Step 3: Write the failing test**

Create `packages/agents/src/agents/research.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return {
    ...actual,
    generateObject: (args: unknown) => generateObjectMock(args),
  };
});

vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { researchAgent } from './research';

describe('researchAgent', () => {
  it('returns findings, sources, summary with telemetry', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        findings: [
          { claim: 'AI is transforming SaaS', detail: 'Multiple enterprise studies show...', sources: ['https://x.com/a'] },
          { claim: 'Productivity gains average 30%', detail: 'McKinsey 2024 report.', sources: ['https://mckinsey.com'] },
        ],
        sources: ['https://x.com/a', 'https://mckinsey.com'],
        summary: 'AI tools are becoming standard in B2B SaaS.',
      },
      usage: { promptTokens: 50, completionTokens: 200 },
    });

    const result = await researchAgent.run(
      {
        brief: {
          topic: 'How AI is changing B2B SaaS',
          targetAudience: 'B2B SaaS founders',
          keywords: ['AI agents', 'productivity'],
        },
      },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );

    expect(result.output.findings).toHaveLength(2);
    expect(result.output.sources).toContain('https://x.com/a');
    expect(result.output.summary).toMatch(/AI tools/);
    expect(result.tokensIn).toBe(50);
    expect(result.tokensOut).toBe(200);
    expect(result.model).toContain('claude-haiku-4-5');
  });

  it('throws when generateObject throws', async () => {
    generateObjectMock.mockRejectedValueOnce(new Error('API down'));
    await expect(
      researchAgent.run(
        { brief: { topic: 't', targetAudience: 'a', keywords: [] } },
        { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
      ),
    ).rejects.toThrow('API down');
  });
});
```

- [ ] **Step 4: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/research.test.ts`

Expected: FAIL.

- [ ] **Step 5: Implement `packages/agents/src/agents/research.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const ResearchSchema = z.object({
  findings: z.array(
    z.object({
      claim: z.string(),
      detail: z.string(),
      sources: z.array(z.string()),
    }),
  ),
  sources: z.array(z.string()),
  summary: z.string(),
});

export type ResearchOutput = z.infer<typeof ResearchSchema>;

export interface ResearchInput {
  brief: {
    topic: string;
    targetAudience: string;
    keywords: string[];
  };
}

const SYSTEM_PROMPT = `You are an expert content researcher. Given a topic, target audience, and keywords,
produce 5-10 well-supported findings with citations. Each finding should be a distinct, useful insight.
Provide a concise summary at the end.`;

function buildPrompt(brief: ResearchInput['brief']): string {
  return [
    `Topic: ${brief.topic}`,
    `Target audience: ${brief.targetAudience}`,
    `Keywords: ${brief.keywords.join(', ') || '(none)'}`,
    '',
    'Return well-cited findings (5-10), a deduplicated source list, and a 2-3 sentence summary.',
  ].join('\n');
}

export const researchAgent: Agent<ResearchInput, ResearchOutput> = {
  name: 'research',
  async run(input, ctx) {
    const model = getModelForAgent('research', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: ResearchSchema,
      system: SYSTEM_PROMPT,
      prompt: buildPrompt(input.brief),
    });
    return {
      output: result.object,
      preview: result.object.summary.slice(0, 500),
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `anthropic/${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 6: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/research.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 7: Commit**

```bash
git add packages/agents/src/agents/research.ts packages/agents/src/agents/research.test.ts
git commit -m "feat(agents): add Research Agent with structured output via Vercel AI SDK"
```

---

## Task 19: Writer Agent

**Files:**
- Create: `packages/agents/src/agents/writer.ts`
- Create: `packages/agents/src/agents/writer.test.ts`

### Context

Writer takes the brief + research output, returns Lexical-compatible JSON for the body plus an excerpt. Uses `generateObject` with a zod schema describing a minimal Lexical state shape.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/writer.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-sonnet-4-6' })),
}));

import { writerAgent } from './writer';

describe('writerAgent', () => {
  it('returns a Lexical body and excerpt', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        body: {
          root: {
            type: 'root', version: 1, format: '', indent: 0, direction: 'ltr',
            children: [
              { type: 'heading', tag: 'h2', version: 1, format: '', indent: 0, direction: 'ltr',
                children: [{ type: 'text', version: 1, format: 0, detail: 0, mode: 'normal', style: '', text: 'Intro' }] },
              { type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr',
                children: [{ type: 'text', version: 1, format: 0, detail: 0, mode: 'normal', style: '', text: 'Body text.' }] },
            ],
          },
        },
        excerpt: 'A short excerpt for the post.',
      },
      usage: { promptTokens: 100, completionTokens: 800 },
    });

    const result = await writerAgent.run(
      {
        brief: { topic: 'AI in SaaS', targetAudience: 'Founders', keywords: ['ai'], tone: 'professional', outline: null },
        research: { findings: [], sources: [], summary: 'Summary' },
      },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );

    expect(result.output.body.root.children).toHaveLength(2);
    expect(result.output.excerpt).toBe('A short excerpt for the post.');
    expect(result.tokensIn).toBe(100);
    expect(result.tokensOut).toBe(800);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/writer.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/writer.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

// Lexical text node
const TextNode = z.object({
  type: z.literal('text'),
  version: z.number().default(1),
  format: z.number().default(0),
  detail: z.number().default(0),
  mode: z.string().default('normal'),
  style: z.string().default(''),
  text: z.string(),
});

// Lexical container node (paragraph, heading, list, listitem)
const ContainerNode: z.ZodType<unknown> = z.lazy(() =>
  z.object({
    type: z.string(),
    version: z.number().default(1),
    format: z.union([z.string(), z.number()]).default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    tag: z.string().optional(),
    children: z.array(z.union([TextNode, ContainerNode])),
  }),
);

const LexicalBody = z.object({
  root: z.object({
    type: z.literal('root'),
    version: z.number().default(1),
    format: z.string().default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    children: z.array(ContainerNode),
  }),
});

const WriterSchema = z.object({
  body: LexicalBody,
  excerpt: z.string().max(160),
});

export type WriterOutput = z.infer<typeof WriterSchema>;

export interface WriterInput {
  brief: {
    topic: string;
    targetAudience: string;
    keywords: string[];
    tone: 'professional' | 'conversational' | 'technical' | 'storytelling';
    outline: unknown;
  };
  research: { findings: unknown[]; sources: string[]; summary: string };
}

const TONE_GUIDE: Record<WriterInput['brief']['tone'], string> = {
  professional:   'Crisp, authoritative, third-person. 800-1200 words.',
  conversational: 'Warm, second-person, light humor. 600-1000 words.',
  technical:      'Precise, code-heavy, jargon allowed. 1000-1500 words.',
  storytelling:   'Narrative arcs, vivid details, scenes. 1200-1800 words.',
};

const SYSTEM_PROMPT = `You are an expert content writer producing publication-ready drafts.
Output a Lexical editor JSON state with proper structure: H2/H3 headings, paragraphs, lists.
Always include 3-5 H2 sections. Keep paragraphs scannable (2-4 sentences).`;

function buildPrompt(input: WriterInput): string {
  return [
    `Topic: ${input.brief.topic}`,
    `Audience: ${input.brief.targetAudience}`,
    `Keywords (use naturally): ${input.brief.keywords.join(', ') || '(none)'}`,
    `Tone: ${input.brief.tone} — ${TONE_GUIDE[input.brief.tone]}`,
    `Research summary: ${input.research.summary}`,
    `Sources to cite where appropriate: ${input.research.sources.slice(0, 5).join(', ')}`,
    '',
    'Write the article and a 160-char excerpt.',
  ].join('\n');
}

export const writerAgent: Agent<WriterInput, WriterOutput> = {
  name: 'writer',
  async run(input, ctx) {
    const model = getModelForAgent('writer', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: WriterSchema,
      system: SYSTEM_PROMPT,
      prompt: buildPrompt(input),
    });
    return {
      output: result.object,
      preview: result.object.excerpt,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/writer.test.ts`

Expected: 1 test PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/writer.ts packages/agents/src/agents/writer.test.ts
git commit -m "feat(agents): add Writer Agent producing Lexical-compatible JSON drafts"
```

---

## Task 20: Editor Agent

**Files:**
- Create: `packages/agents/src/agents/editor.ts`
- Create: `packages/agents/src/agents/editor.test.ts`

### Context

Editor agent receives a Lexical body, returns a revised body plus a `changes` bullet list. Uses the same Lexical schema from Writer.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/editor.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-sonnet-4-6' })),
}));

import { editorAgent } from './editor';

const minimalBody = {
  root: {
    type: 'root' as const, version: 1, format: '', indent: 0, direction: 'ltr',
    children: [
      { type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr',
        children: [{ type: 'text', version: 1, format: 0, detail: 0, mode: 'normal', style: '', text: 'Hello.' }] },
    ],
  },
};

describe('editorAgent', () => {
  it('returns revised body and changes list', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        body: minimalBody,
        changes: ['Tightened intro', 'Removed passive voice in section 2'],
      },
      usage: { promptTokens: 200, completionTokens: 600 },
    });
    const result = await editorAgent.run(
      { body: minimalBody },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.changes).toHaveLength(2);
    expect(result.preview).toContain('Tightened');
    expect(result.tokensIn).toBe(200);
  });
});
```

- [ ] **Step 2: Run test (FAIL → implement)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/editor.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/editor.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const LexicalNode: z.ZodType<unknown> = z.lazy(() =>
  z.object({
    type: z.string(),
    version: z.number().default(1),
    format: z.union([z.string(), z.number()]).default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    tag: z.string().optional(),
    text: z.string().optional(),
    detail: z.number().optional(),
    mode: z.string().optional(),
    style: z.string().optional(),
    children: z.array(LexicalNode).optional(),
  }),
);

const LexicalBody = z.object({
  root: z.object({
    type: z.literal('root'),
    version: z.number().default(1),
    format: z.string().default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    children: z.array(LexicalNode),
  }),
});

const EditorSchema = z.object({
  body: LexicalBody,
  changes: z.array(z.string()),
});

export type EditorOutput = z.infer<typeof EditorSchema>;

export interface EditorInput {
  body: unknown;
}

const SYSTEM_PROMPT = `You are an editor improving an article. Look for redundancy, weak transitions,
passive voice, jargon. Return the revised Lexical body plus a bullet list of the substantive changes you made.
Preserve the structure (don't remove sections). Keep the writing crisp.`;

export const editorAgent: Agent<EditorInput, EditorOutput> = {
  name: 'editor',
  async run(input, ctx) {
    const model = getModelForAgent('editor', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: EditorSchema,
      system: SYSTEM_PROMPT,
      prompt: `Edit this article. Body: ${JSON.stringify(input.body).slice(0, 12000)}`,
    });
    return {
      output: result.object,
      preview: result.object.changes.join('\n').slice(0, 500),
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/editor.test.ts`

Expected: 1 test PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/editor.ts packages/agents/src/agents/editor.test.ts
git commit -m "feat(agents): add Editor Agent for clarity, transitions, voice cleanup"
```

---

## Task 21: Brand Voice Agent

**Files:**
- Create: `packages/agents/src/agents/brand-voice.ts`
- Create: `packages/agents/src/agents/brand-voice.test.ts`

### Context

Reads tenant `brandVoice` (Lexical state from Phase 1). Adjusts vocabulary, rhythm, persona to match. Returns revised body only (no changes list — different from Editor).

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/brand-voice.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { brandVoiceAgent } from './brand-voice';

const minimalBody = { root: { type: 'root' as const, version: 1, format: '', indent: 0, direction: 'ltr', children: [] } };

describe('brandVoiceAgent', () => {
  it('returns revised body matching the brand voice', async () => {
    generateObjectMock.mockResolvedValue({
      object: { body: minimalBody },
      usage: { promptTokens: 150, completionTokens: 500 },
    });
    const result = await brandVoiceAgent.run(
      {
        body: minimalBody,
        brandVoice: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } },
      },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.body).toBeDefined();
    expect(result.tokensIn).toBe(150);
  });

  it('handles empty brand voice gracefully (passthrough)', async () => {
    generateObjectMock.mockResolvedValue({
      object: { body: minimalBody },
      usage: { promptTokens: 50, completionTokens: 50 },
    });
    const result = await brandVoiceAgent.run(
      { body: minimalBody, brandVoice: null },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.body).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/brand-voice.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/brand-voice.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { extractTextFromLexical } from '../embeddings/extract-text';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const LexicalNode: z.ZodType<unknown> = z.lazy(() =>
  z.object({
    type: z.string(),
    version: z.number().default(1),
    format: z.union([z.string(), z.number()]).default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    tag: z.string().optional(),
    text: z.string().optional(),
    detail: z.number().optional(),
    mode: z.string().optional(),
    style: z.string().optional(),
    children: z.array(LexicalNode).optional(),
  }),
);

const BrandVoiceSchema = z.object({
  body: z.object({
    root: z.object({
      type: z.literal('root'),
      version: z.number().default(1),
      format: z.string().default(''),
      indent: z.number().default(0),
      direction: z.string().default('ltr'),
      children: z.array(LexicalNode),
    }),
  }),
});

export type BrandVoiceOutput = z.infer<typeof BrandVoiceSchema>;

export interface BrandVoiceInput {
  body: unknown;
  brandVoice: unknown | null;
}

const SYSTEM_PROMPT = `You adjust an article's tone to match a brand voice rubric.
Apply the rubric to vocabulary, sentence rhythm, and persona. Don't change facts or structure.
Return only the revised Lexical body.`;

export const brandVoiceAgent: Agent<BrandVoiceInput, BrandVoiceOutput> = {
  name: 'brandVoice',
  async run(input, ctx) {
    const model = getModelForAgent('brandVoice', ctx.tenantConfig);
    const rubricText = extractTextFromLexical(input.brandVoice as never) || '(no rubric — keep tone neutral and professional)';
    const result = await generateObject({
      model,
      schema: BrandVoiceSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Brand voice rubric:\n${rubricText.slice(0, 2000)}`,
        '',
        `Article body to revise:\n${JSON.stringify(input.body).slice(0, 12000)}`,
      ].join('\n'),
    });
    return {
      output: result.object,
      preview: 'Body revised to match brand voice.',
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/brand-voice.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/brand-voice.ts packages/agents/src/agents/brand-voice.test.ts
git commit -m "feat(agents): add Brand Voice Agent applying tenant rubric to draft"
```

---

## Task 22: Fact-Check Agent

**Files:**
- Create: `packages/agents/src/agents/fact-check.ts`
- Create: `packages/agents/src/agents/fact-check.test.ts`

### Context

Cross-references claims in the body against research findings. Returns the unmodified body plus an array of `flags` (each: claim, severity, suggestion).

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/fact-check.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { factCheckAgent } from './fact-check';

const body = { root: { type: 'root' as const, version: 1, format: '', indent: 0, direction: 'ltr', children: [] } };

describe('factCheckAgent', () => {
  it('returns body and flags', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        flags: [
          { claim: 'AI productivity rose 30%', severity: 'unsupported', suggestion: 'Cite McKinsey 2024.' },
          { claim: 'Most enterprises use AI', severity: 'vague', suggestion: 'Quantify "most" with a stat.' },
        ],
      },
      usage: { promptTokens: 100, completionTokens: 200 },
    });
    const result = await factCheckAgent.run(
      { body, research: { findings: [], sources: [], summary: '' } },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.body).toBe(body);
    expect(result.output.flags).toHaveLength(2);
    expect(result.preview).toMatch(/unsupported|vague/);
  });

  it('returns empty flags when nothing flagged', async () => {
    generateObjectMock.mockResolvedValue({
      object: { flags: [] },
      usage: { promptTokens: 80, completionTokens: 20 },
    });
    const result = await factCheckAgent.run(
      { body, research: { findings: [], sources: [], summary: '' } },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.flags).toEqual([]);
    expect(result.preview).toContain('No flags');
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/fact-check.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/fact-check.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const FactFlagSchema = z.object({
  claim: z.string(),
  severity: z.enum(['unsupported', 'vague', 'contradicted', 'outdated']),
  suggestion: z.string(),
});

const FactCheckSchema = z.object({
  flags: z.array(FactFlagSchema),
});

export type FactFlag = z.infer<typeof FactFlagSchema>;
export interface FactCheckOutput {
  body: unknown;
  flags: FactFlag[];
}

export interface FactCheckInput {
  body: unknown;
  research: { findings: unknown[]; sources: string[]; summary: string };
}

const SYSTEM_PROMPT = `You are a fact-checker. Compare an article's specific claims against research findings.
Flag claims that are unsupported, vague, contradicted, or outdated. Don't flag opinions or stylistic choices.
Return ONLY the flags — do not modify the body.`;

export const factCheckAgent: Agent<FactCheckInput, FactCheckOutput> = {
  name: 'factCheck',
  async run(input, ctx) {
    const model = getModelForAgent('factCheck', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: FactCheckSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Research findings (use as ground truth):\n${JSON.stringify(input.research.findings).slice(0, 4000)}`,
        '',
        `Article body to check:\n${JSON.stringify(input.body).slice(0, 8000)}`,
      ].join('\n'),
    });

    const flags = result.object.flags;
    const preview = flags.length === 0
      ? 'No flags — all claims supported by research.'
      : flags.map((f) => `[${f.severity}] ${f.claim}`).join('\n').slice(0, 500);

    return {
      output: { body: input.body, flags },
      preview,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/fact-check.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/fact-check.ts packages/agents/src/agents/fact-check.test.ts
git commit -m "feat(agents): add Fact-Check Agent flagging unsupported claims"
```

---

## Task 23: SEO Agent (with semantic search for internal linking)

**Files:**
- Create: `packages/agents/src/agents/seo.ts`
- Create: `packages/agents/src/agents/seo.test.ts`

### Context

SEO agent is the most complex content agent. Inputs: body, keywords, tenantId. Outputs: revised body + seoTitle + seoDescription + slug + internalLinks. Calls `semanticSearch` to find 3-5 related published docs in this tenant; passes those URLs to the LLM to weave inline links into the body.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/seo.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

const semanticSearchMock = vi.fn();
vi.mock('../embeddings/search', () => ({
  semanticSearch: (a: unknown) => semanticSearchMock(a),
}));

import { seoAgent } from './seo';

const body = { root: { type: 'root' as const, version: 1, format: '', indent: 0, direction: 'ltr', children: [] } };

describe('seoAgent', () => {
  it('returns body, seoTitle, seoDescription, slug, internalLinks', async () => {
    semanticSearchMock.mockResolvedValue([
      { docId: 'p1', collection: 'posts', score: 0.9, content: 'About AI tools' },
      { docId: 'p2', collection: 'posts', score: 0.85, content: 'About SaaS metrics' },
      { docId: 'p3', collection: 'posts', score: 0.8, content: 'About product-market fit' },
    ]);
    generateObjectMock.mockResolvedValue({
      object: {
        body,
        seoTitle: 'AI in B2B SaaS: 2026 Guide',
        seoDescription: 'How AI is transforming B2B SaaS go-to-market in 2026.',
        slug: 'ai-b2b-saas-2026-guide',
        internalLinks: [
          { docId: 'p1', anchor: 'AI tools' },
          { docId: 'p2', anchor: 'SaaS metrics' },
        ],
      },
      usage: { promptTokens: 200, completionTokens: 400 },
    });

    const result = await seoAgent.run(
      { body, keywords: ['ai', 'b2b saas'], topic: 'AI in B2B SaaS' },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );

    expect(result.output.seoTitle.length).toBeLessThanOrEqual(70);
    expect(result.output.seoDescription.length).toBeLessThanOrEqual(160);
    expect(result.output.slug).toMatch(/^[a-z0-9-]+$/);
    expect(result.output.internalLinks).toHaveLength(2);
    expect(semanticSearchMock).toHaveBeenCalledWith(expect.objectContaining({
      query: 'AI in B2B SaaS',
      tenantId: 't1',
      limit: 5,
    }));
  });

  it('handles empty semantic search results', async () => {
    semanticSearchMock.mockResolvedValue([]);
    generateObjectMock.mockResolvedValue({
      object: {
        body,
        seoTitle: 'A Title',
        seoDescription: 'A description.',
        slug: 'a-title',
        internalLinks: [],
      },
      usage: { promptTokens: 100, completionTokens: 100 },
    });
    const result = await seoAgent.run(
      { body, keywords: [], topic: 'x' },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.internalLinks).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/seo.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/seo.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { semanticSearch } from '../embeddings/search';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const LexicalNode: z.ZodType<unknown> = z.lazy(() =>
  z.object({
    type: z.string(),
    version: z.number().default(1),
    format: z.union([z.string(), z.number()]).default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    tag: z.string().optional(),
    text: z.string().optional(),
    detail: z.number().optional(),
    mode: z.string().optional(),
    style: z.string().optional(),
    children: z.array(LexicalNode).optional(),
  }),
);

const SeoSchema = z.object({
  body: z.object({
    root: z.object({
      type: z.literal('root'),
      version: z.number().default(1),
      format: z.string().default(''),
      indent: z.number().default(0),
      direction: z.string().default('ltr'),
      children: z.array(LexicalNode),
    }),
  }),
  seoTitle: z.string().max(70),
  seoDescription: z.string().max(160),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  internalLinks: z.array(
    z.object({
      docId: z.string(),
      anchor: z.string(),
    }),
  ),
});

export type SeoOutput = z.infer<typeof SeoSchema>;

export interface SeoInput {
  body: unknown;
  keywords: string[];
  topic: string;
}

const SYSTEM_PROMPT = `You optimize content for SEO. Adjust H2/H3 headings to include keywords naturally
(not stuffed). Generate seoTitle (≤70 chars), seoDescription (≤160 chars), slug (lowercase-hyphenated).
For internal linking, weave anchor text matching the supplied related docs into the body. Pick 3-5 of
the most relevant related docs.`;

export const seoAgent: Agent<SeoInput, SeoOutput> = {
  name: 'seo',
  async run(input, ctx) {
    const related = await semanticSearch({
      payload: ctx.payload,
      query: input.topic,
      tenantId: ctx.tenantId,
      limit: 5,
    });

    const model = getModelForAgent('seo', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: SeoSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Topic: ${input.topic}`,
        `Keywords: ${input.keywords.join(', ') || '(none)'}`,
        '',
        `Related published docs (for internal linking):`,
        ...related.map((r) => `- docId=${r.docId} (collection=${r.collection}): ${r.content.slice(0, 200)}`),
        '',
        `Body:\n${JSON.stringify(input.body).slice(0, 10000)}`,
      ].join('\n'),
    });

    return {
      output: result.object,
      preview: `${result.object.seoTitle} | slug: ${result.object.slug} | ${result.object.internalLinks.length} internal links`,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/seo.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/seo.ts packages/agents/src/agents/seo.test.ts
git commit -m "feat(agents): add SEO Agent with pgvector-powered internal linking"
```

---

## Task 24: Headline Agent

**Files:**
- Create: `packages/agents/src/agents/headline.ts`
- Create: `packages/agents/src/agents/headline.test.ts`

### Context

Generates 5 headline variants in distinct styles, scores each, picks the winner.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/headline.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { headlineAgent } from './headline';

describe('headlineAgent', () => {
  it('returns 5 headline variants and picks the highest-scoring one', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        variants: [
          { style: 'curiosity', headline: 'The Hidden Truth About AI in SaaS', score: 78 },
          { style: 'data-led',  headline: '74% of SaaS Teams Now Use AI', score: 92 },
          { style: 'how-to',    headline: 'How to Add AI to Your SaaS Stack', score: 81 },
          { style: 'question',  headline: 'Is AI the New SaaS Differentiator?', score: 70 },
          { style: 'bold',      headline: 'AI Just Killed Mid-Tier SaaS', score: 88 },
        ],
      },
      usage: { promptTokens: 100, completionTokens: 200 },
    });

    const result = await headlineAgent.run(
      { body: {}, keywords: ['ai', 'saas'] },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );

    expect(result.output.title).toBe('74% of SaaS Teams Now Use AI');
    expect(result.output.alternatives).toHaveLength(4);
    expect(result.output.alternatives).not.toContain('74% of SaaS Teams Now Use AI');
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/headline.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/headline.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const HeadlineVariantSchema = z.object({
  style: z.enum(['curiosity', 'data-led', 'how-to', 'question', 'bold']),
  headline: z.string().max(100),
  score: z.number().min(0).max(100),
});

const HeadlineSchema = z.object({
  variants: z.array(HeadlineVariantSchema).length(5),
});

export interface HeadlineOutput {
  title: string;
  alternatives: string[];
  scoreBreakdown: Record<string, number>;
}

export interface HeadlineInput {
  body: unknown;
  keywords: string[];
}

const SYSTEM_PROMPT = `Generate exactly 5 headline variants for an article in these styles:
1. curiosity (open loop), 2. data-led (lead with a number), 3. how-to (actionable),
4. question (provocative), 5. bold (claim/contrarian).
Score each 0-100 on click-worthiness × keyword density × length appeal. Return all 5.`;

export const headlineAgent: Agent<HeadlineInput, HeadlineOutput> = {
  name: 'headline',
  async run(input, ctx) {
    const model = getModelForAgent('headline', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: HeadlineSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Keywords: ${input.keywords.join(', ') || '(none)'}`,
        '',
        `Article body excerpt:\n${JSON.stringify(input.body).slice(0, 4000)}`,
      ].join('\n'),
    });

    const sorted = [...result.object.variants].sort((a, b) => b.score - a.score);
    const winner = sorted[0];
    if (!winner) throw new Error('headlineAgent: no variants returned');

    const scoreBreakdown: Record<string, number> = {};
    for (const v of result.object.variants) scoreBreakdown[v.style] = v.score;

    return {
      output: {
        title: winner.headline,
        alternatives: sorted.slice(1).map((v) => v.headline),
        scoreBreakdown,
      },
      preview: `Picked: "${winner.headline}" (${winner.style}, ${winner.score}/100)`,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/headline.test.ts`

Expected: 1 test PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/headline.ts packages/agents/src/agents/headline.test.ts
git commit -m "feat(agents): add Headline Agent with 5-variant scoring"
```

---

## Task 25: Image Agent

**Files:**
- Create: `packages/agents/src/agents/image.ts`
- Create: `packages/agents/src/agents/image.test.ts`

### Context

Generates a featured image via DALL-E 3 (default) using `experimental_generateImage` from the `ai` package, downloads bytes, uploads to Media via Payload local API, returns the Media doc ID.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/image.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateImageMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, experimental_generateImage: (a: unknown) => generateImageMock(a) };
});
vi.mock('../providers', () => ({
  resolveAgentConfig: vi.fn(() => ({ provider: 'openai', model: 'dall-e-3' })),
}));

const openaiImageMock = vi.fn(() => ({ modelId: 'dall-e-3' }));
vi.mock('@ai-sdk/openai', () => ({
  createOpenAI: () => ({ image: openaiImageMock }),
}));

import { imageAgent } from './image';

function fakePayload() {
  const create = vi.fn().mockResolvedValue({ id: 'media-1' });
  return { payload: { create } as never, create };
}

describe('imageAgent', () => {
  it('generates an image, uploads to Media, returns mediaId', async () => {
    generateImageMock.mockResolvedValue({
      image: { uint8Array: new Uint8Array([0xff, 0xd8, 0xff]), mimeType: 'image/png' },
    });
    const { payload, create } = fakePayload();
    const result = await imageAgent.run(
      { topic: 'AI agents', body: 'About AI agents.', imageStylePrompt: 'flat illustration' },
      { tenantId: 't1', tenantConfig: null, payload, jobId: 'j1' },
    );
    expect(result.output.mediaId).toBe('media-1');
    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      collection: 'media',
      data: expect.objectContaining({
        aiGenerated: true,
        prompt: expect.stringContaining('AI agents'),
      }),
      file: expect.objectContaining({ mimetype: 'image/png' }),
    }));
  });

  it('throws on image generation failure', async () => {
    generateImageMock.mockRejectedValueOnce(new Error('OpenAI 503'));
    const { payload } = fakePayload();
    await expect(
      imageAgent.run(
        { topic: 't', body: 'b', imageStylePrompt: '' },
        { tenantId: 't1', tenantConfig: null, payload, jobId: 'j1' },
      ),
    ).rejects.toThrow('OpenAI 503');
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/image.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/image.ts`**

```typescript
import { createOpenAI } from '@ai-sdk/openai';
import { experimental_generateImage as generateImage } from 'ai';
import { resolveAgentConfig } from '../providers';
import type { Agent } from './base';

export interface ImageInput {
  topic: string;
  body: string;
  imageStylePrompt: string;
}

export interface ImageOutput {
  mediaId: string | number;
  prompt: string;
  model: string;
}

function buildPrompt(input: ImageInput): string {
  const summary = input.body.slice(0, 400);
  const style = input.imageStylePrompt || 'modern editorial illustration, balanced composition';
  return `${input.topic}. ${summary}\nStyle: ${style}`;
}

export const imageAgent: Agent<ImageInput, ImageOutput> = {
  name: 'image',
  async run(input, ctx) {
    const config = resolveAgentConfig('image', ctx.tenantConfig);
    const provider = createOpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseURL,
    });

    const prompt = buildPrompt(input);
    const result = await generateImage({
      model: provider.image(config.model),
      prompt,
      size: '1792x1024',
      n: 1,
    });

    const img = result.image;
    const bytes = img.uint8Array;
    const mimetype = img.mimeType ?? 'image/png';
    const filename = `agent-${Date.now()}.${mimetype.split('/')[1] ?? 'png'}`;

    const created = await ctx.payload.create({
      collection: 'media',
      data: {
        altText: input.topic,
        aiGenerated: true,
        prompt,
        model: `${config.provider}/${config.model}`,
      },
      file: {
        data: Buffer.from(bytes),
        mimetype,
        name: filename,
        size: bytes.byteLength,
      },
    });

    return {
      output: {
        mediaId: (created as { id: string | number }).id,
        prompt,
        model: `${config.provider}/${config.model}`,
      },
      preview: `Generated ${filename} (${mimetype})`,
      tokensIn: 0,
      tokensOut: 0,
      model: `${config.provider}/${config.model}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/image.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/image.ts packages/agents/src/agents/image.test.ts
git commit -m "feat(agents): add Image Agent generating featured images via DALL-E and uploading to Media"
```

---

## Task 26: Repurposer Agent

**Files:**
- Create: `packages/agents/src/agents/repurposer.ts`
- Create: `packages/agents/src/agents/repurposer.test.ts`

### Context

Reads a published post; outputs LinkedIn post (string), Twitter/X thread (array of strings), Newsletter draft fields (subject, preheader, body Lexical).

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/repurposer.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { repurposerAgent } from './repurposer';

const post = {
  title: 'AI in SaaS',
  body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } },
};

describe('repurposerAgent', () => {
  it('returns LinkedIn post, Twitter thread, and Newsletter draft', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        linkedinPost: 'AI is transforming SaaS.\n\nHere are 3 things every founder should know...\n\nThoughts?',
        twitterThread: [
          '1/ AI is transforming SaaS.',
          '2/ Productivity gains are real.',
          '3/ The cost of inaction grows.',
        ],
        newsletterDraft: {
          subject: 'AI in SaaS — what to know',
          preheader: 'Three things every founder should know about AI in their SaaS.',
          body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } },
        },
      },
      usage: { promptTokens: 200, completionTokens: 800 },
    });
    const result = await repurposerAgent.run(
      { post },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.linkedinPost.length).toBeGreaterThan(0);
    expect(result.output.twitterThread.length).toBeGreaterThan(0);
    expect(result.output.newsletterDraft.subject).toBe('AI in SaaS — what to know');
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/repurposer.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/repurposer.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const LexicalNode: z.ZodType<unknown> = z.lazy(() =>
  z.object({
    type: z.string(),
    version: z.number().default(1),
    format: z.union([z.string(), z.number()]).default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    tag: z.string().optional(),
    text: z.string().optional(),
    detail: z.number().optional(),
    mode: z.string().optional(),
    style: z.string().optional(),
    children: z.array(LexicalNode).optional(),
  }),
);

const RepurposerSchema = z.object({
  linkedinPost: z.string().min(800).max(3000),
  twitterThread: z.array(z.string().max(280)).min(5).max(15),
  newsletterDraft: z.object({
    subject: z.string().max(80),
    preheader: z.string().max(150),
    body: z.object({
      root: z.object({
        type: z.literal('root'),
        version: z.number().default(1),
        format: z.string().default(''),
        indent: z.number().default(0),
        direction: z.string().default('ltr'),
        children: z.array(LexicalNode),
      }),
    }),
  }),
});

export type RepurposerOutput = z.infer<typeof RepurposerSchema>;

export interface RepurposerInput {
  post: { title: string; body: unknown };
}

const SYSTEM_PROMPT = `Repurpose a published article into three formats:

1. LinkedIn post (1200-1500 chars): hook → 3 insights → CTA. Conversational, line breaks for scannability.
2. Twitter/X thread: 8-12 tweets, each ≤280 chars, numbered "1/", "2/", etc.
3. Newsletter draft: subject ≤80 chars, preheader ≤150 chars, body in Lexical format
   (subject is a value-led summary; body is a casual recap with a "more in the post" CTA).`;

export const repurposerAgent: Agent<RepurposerInput, RepurposerOutput> = {
  name: 'repurposer',
  async run(input, ctx) {
    const model = getModelForAgent('repurposer', ctx.tenantConfig);
    const result = await generateObject({
      model,
      schema: RepurposerSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Title: ${input.post.title}`,
        `Body: ${JSON.stringify(input.post.body).slice(0, 10000)}`,
      ].join('\n'),
    });
    return {
      output: result.object,
      preview: `LinkedIn (${result.object.linkedinPost.length} chars), Twitter (${result.object.twitterThread.length} tweets), Newsletter ("${result.object.newsletterDraft.subject}")`,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/repurposer.test.ts`

Expected: 1 test PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/repurposer.ts packages/agents/src/agents/repurposer.test.ts
git commit -m "feat(agents): add Repurposer Agent producing LinkedIn, Twitter thread, and Newsletter draft"
```

---

## Task 27: Translator Agent

**Files:**
- Create: `packages/agents/src/agents/translator.ts`
- Create: `packages/agents/src/agents/translator.test.ts`

### Context

Translates structured fields (title, body, excerpt, seoTitle, seoDescription) to a target language. Body is Lexical JSON — translator preserves the structure, translates text nodes only.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/agents/translator.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});
vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { translatorAgent } from './translator';

const body = { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } };

describe('translatorAgent', () => {
  it('translates all structured fields to target language', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        translated: {
          title: 'IA en SaaS',
          body,
          excerpt: 'Cómo la IA está transformando el SaaS.',
          seoTitle: 'IA en SaaS: Guía 2026',
          seoDescription: 'Cómo la IA está cambiando el SaaS B2B en 2026.',
        },
      },
      usage: { promptTokens: 250, completionTokens: 700 },
    });
    const result = await translatorAgent.run(
      {
        post: { title: 'AI in SaaS', body, excerpt: 'How AI is changing SaaS.', seoTitle: 'AI in SaaS', seoDescription: 'How AI is changing B2B SaaS in 2026.' },
        targetLanguage: 'es',
      },
      { tenantId: 't1', tenantConfig: null, payload: {} as never, jobId: 'j1' },
    );
    expect(result.output.translated.title).toBe('IA en SaaS');
    expect(result.output.translated.excerpt).toMatch(/IA/);
    expect(result.preview).toContain('es');
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/translator.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/agents/translator.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { Agent } from './base';

const LexicalNode: z.ZodType<unknown> = z.lazy(() =>
  z.object({
    type: z.string(),
    version: z.number().default(1),
    format: z.union([z.string(), z.number()]).default(''),
    indent: z.number().default(0),
    direction: z.string().default('ltr'),
    tag: z.string().optional(),
    text: z.string().optional(),
    detail: z.number().optional(),
    mode: z.string().optional(),
    style: z.string().optional(),
    children: z.array(LexicalNode).optional(),
  }),
);

const TranslatorSchema = z.object({
  translated: z.object({
    title: z.string(),
    body: z.object({
      root: z.object({
        type: z.literal('root'),
        version: z.number().default(1),
        format: z.string().default(''),
        indent: z.number().default(0),
        direction: z.string().default('ltr'),
        children: z.array(LexicalNode),
      }),
    }),
    excerpt: z.string(),
    seoTitle: z.string().max(70),
    seoDescription: z.string().max(160),
  }),
});

export type TranslatorOutput = z.infer<typeof TranslatorSchema>;

export interface TranslatorInput {
  post: { title: string; body: unknown; excerpt: string; seoTitle: string; seoDescription: string };
  targetLanguage: string;
}

const LANGUAGE_NAMES: Record<string, string> = {
  es: 'Spanish', fr: 'French', de: 'German', ja: 'Japanese',
  zh: 'Chinese (Simplified)', pt: 'Portuguese', it: 'Italian',
  nl: 'Dutch', ru: 'Russian', ko: 'Korean', ar: 'Arabic', hi: 'Hindi',
};

const SYSTEM_PROMPT = `You are a professional translator. Translate the structured fields of an article
to the target language. Preserve the Lexical body structure exactly — translate only the text contents
of text nodes. Adapt idioms naturally. Keep technical terms in English where appropriate.`;

export const translatorAgent: Agent<TranslatorInput, TranslatorOutput> = {
  name: 'translator',
  async run(input, ctx) {
    const model = getModelForAgent('translator', ctx.tenantConfig);
    const langName = LANGUAGE_NAMES[input.targetLanguage] ?? input.targetLanguage;

    const result = await generateObject({
      model,
      schema: TranslatorSchema,
      system: SYSTEM_PROMPT,
      prompt: [
        `Target language: ${langName} (${input.targetLanguage})`,
        '',
        `Title: ${input.post.title}`,
        `Excerpt: ${input.post.excerpt}`,
        `SEO Title: ${input.post.seoTitle}`,
        `SEO Description: ${input.post.seoDescription}`,
        `Body: ${JSON.stringify(input.post.body).slice(0, 12000)}`,
      ].join('\n'),
    });

    return {
      output: result.object,
      preview: `Translated to ${input.targetLanguage}: "${result.object.translated.title}"`,
      tokensIn: result.usage.promptTokens,
      tokensOut: result.usage.completionTokens,
      model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
    };
  },
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/agents/translator.test.ts`

Expected: 1 test PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/agents/translator.ts packages/agents/src/agents/translator.test.ts
git commit -m "feat(agents): add Translator Agent for structured-field translation"
```

---

## Task 28: Step recorder helper

**Files:**
- Create: `packages/agents/src/pipelines/step-recorder.ts`
- Create: `packages/agents/src/pipelines/step-recorder.test.ts`

### Context

`recordStep()` writes a step entry to `AgentJobs.steps[]` via Payload local API. Used by all 3 pipelines for telemetry.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/pipelines/step-recorder.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';
import { recordStep, runStep } from './step-recorder';

function fakePayload(currentSteps: unknown[] = []) {
  const findByID = vi.fn().mockResolvedValue({ id: 'job-1', steps: currentSteps });
  const update = vi.fn().mockResolvedValue({ id: 'job-1' });
  return { payload: { findByID, update } as never, findByID, update };
}

describe('recordStep', () => {
  it('appends a new step to the AgentJob.steps array', async () => {
    const { payload, update } = fakePayload([{ agent: 'research', status: 'done' }]);
    await recordStep({
      payload, jobId: 'job-1',
      step: { agent: 'writer', status: 'running', startedAt: new Date('2026-05-05T12:00:00Z').toISOString() },
    });
    const arg = update.mock.calls[0][0];
    expect(arg.collection).toBe('agent-jobs');
    expect(arg.id).toBe('job-1');
    expect(arg.data.steps).toHaveLength(2);
    expect(arg.data.steps[1].agent).toBe('writer');
    expect(arg.data.steps[1].status).toBe('running');
  });

  it('updates an existing step in place when agent matches', async () => {
    const { payload, update } = fakePayload([
      { agent: 'writer', status: 'running', startedAt: '2026-05-05T12:00:00Z' },
    ]);
    await recordStep({
      payload, jobId: 'job-1',
      step: { agent: 'writer', status: 'done', completedAt: '2026-05-05T12:05:00Z', tokensIn: 100, tokensOut: 800 },
      replace: true,
    });
    const arg = update.mock.calls[0][0];
    expect(arg.data.steps).toHaveLength(1);
    expect(arg.data.steps[0].status).toBe('done');
    expect(arg.data.steps[0].tokensOut).toBe(800);
    expect(arg.data.steps[0].startedAt).toBe('2026-05-05T12:00:00Z');
  });
});

describe('runStep', () => {
  it('records pending → running → done lifecycle on success', async () => {
    const { payload, update } = fakePayload([]);
    const result = await runStep({
      payload, jobId: 'job-1', agent: 'writer',
      run: async () => ({ output: { x: 1 }, preview: 'ok', tokensIn: 10, tokensOut: 20, model: 'm/v' }),
    });
    expect(result.output).toEqual({ x: 1 });
    // running + done = 2 update calls
    expect(update).toHaveBeenCalledTimes(2);
    const lastCall = update.mock.calls[update.mock.calls.length - 1][0];
    expect(lastCall.data.steps[0].status).toBe('done');
    expect(lastCall.data.steps[0].outputPreview).toBe('ok');
    expect(lastCall.data.steps[0].tokensOut).toBe(20);
  });

  it('records running → failed lifecycle on error', async () => {
    const { payload, update } = fakePayload([]);
    await expect(
      runStep({
        payload, jobId: 'job-1', agent: 'writer',
        run: async () => { throw new Error('agent down'); },
      }),
    ).rejects.toThrow('agent down');
    const lastCall = update.mock.calls[update.mock.calls.length - 1][0];
    expect(lastCall.data.steps[0].status).toBe('failed');
    expect(lastCall.data.steps[0].error).toContain('agent down');
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/pipelines/step-recorder.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/pipelines/step-recorder.ts`**

```typescript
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
  const job = await args.payload.findByID({
    collection: 'agent-jobs',
    id: args.jobId,
    depth: 0,
  }) as { id: string | number; steps?: AgentJobStep[] };

  const existing = Array.isArray(job.steps) ? job.steps : [];
  let newSteps: AgentJobStep[];

  if (args.replace) {
    const idx = existing.findIndex((s) => s.agent === args.step.agent);
    if (idx >= 0) {
      newSteps = [...existing];
      newSteps[idx] = { ...existing[idx], ...args.step };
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
  agent: AgentName;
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/pipelines/step-recorder.test.ts`

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/pipelines/step-recorder.ts packages/agents/src/pipelines/step-recorder.test.ts
git commit -m "feat(agents): add step recorder for AgentJobs telemetry"
```

---

## Task 29: Content Pipeline orchestrator

**Files:**
- Create: `packages/agents/src/pipelines/content-pipeline.ts`
- Create: `packages/agents/src/pipelines/content-pipeline.test.ts`

### Context

Sequences all 8 content agents, creates the final document, updates the brief and AgentJob. Tests use stubbed agents.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/pipelines/content-pipeline.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

vi.mock('../agents/research', () => ({
  researchAgent: { name: 'research', run: vi.fn(async () => ({ output: { findings: [], sources: [], summary: 'sum' }, preview: 'sum', tokensIn: 1, tokensOut: 1, model: 'm' })) },
}));
vi.mock('../agents/writer', () => ({
  writerAgent: { name: 'writer', run: vi.fn(async () => ({ output: { body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } }, excerpt: 'ex' }, preview: 'ex', tokensIn: 1, tokensOut: 1, model: 'm' })) },
}));
vi.mock('../agents/editor', () => ({
  editorAgent: { name: 'editor', run: vi.fn(async () => ({ output: { body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } }, changes: [] }, preview: '', tokensIn: 1, tokensOut: 1, model: 'm' })) },
}));
vi.mock('../agents/brand-voice', () => ({
  brandVoiceAgent: { name: 'brandVoice', run: vi.fn(async () => ({ output: { body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } } }, preview: '', tokensIn: 1, tokensOut: 1, model: 'm' })) },
}));
vi.mock('../agents/fact-check', () => ({
  factCheckAgent: { name: 'factCheck', run: vi.fn(async () => ({ output: { body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } }, flags: [] }, preview: '', tokensIn: 1, tokensOut: 1, model: 'm' })) },
}));
vi.mock('../agents/seo', () => ({
  seoAgent: { name: 'seo', run: vi.fn(async () => ({ output: { body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } }, seoTitle: 'T', seoDescription: 'D', slug: 's', internalLinks: [] }, preview: '', tokensIn: 1, tokensOut: 1, model: 'm' })) },
}));
vi.mock('../agents/headline', () => ({
  headlineAgent: { name: 'headline', run: vi.fn(async () => ({ output: { title: 'Final Title', alternatives: [], scoreBreakdown: {} }, preview: '', tokensIn: 1, tokensOut: 1, model: 'm' })) },
}));
vi.mock('../agents/image', () => ({
  imageAgent: { name: 'image', run: vi.fn(async () => ({ output: { mediaId: 'media-1', prompt: '', model: '' }, preview: '', tokensIn: 0, tokensOut: 0, model: 'm' })) },
}));
vi.mock('../agents/ai-author', () => ({
  getOrCreateAiAuthor: vi.fn(async () => ({ id: 'author-ai', email: 'a@b' })),
}));

import { runContentPipeline } from './content-pipeline';

function fakePayload() {
  const briefDoc = {
    id: 'brief-1', title: 'Brief',
    topic: 'AI in SaaS', targetCollection: 'posts',
    keywords: [{ keyword: 'ai' }], targetAudience: 'Founders', tone: 'professional',
    outline: null, status: 'approved',
    tenant: { id: 'ten-1', slug: 'einstein-labs', name: 'Einstein Labs', brandVoice: null, autoPublishPolicy: 'review_required', agentConfig: null },
  };
  const agentJobDoc = { id: 'job-1', steps: [] };
  const findByID = vi.fn(async ({ collection, id }: { collection: string; id: string }) => {
    if (collection === 'content-briefs') return briefDoc;
    if (collection === 'agent-jobs') return agentJobDoc;
    if (collection === 'tenants') return briefDoc.tenant;
    throw new Error(`unexpected collection: ${collection}`);
  });
  const update = vi.fn(async () => ({}));
  const create = vi.fn(async ({ collection }: { collection: string }) => ({ id: `${collection}-new` }));
  return {
    payload: { findByID, update, create } as never,
    update, create,
  };
}

describe('runContentPipeline', () => {
  it('runs all 8 agents in order, creates the post, marks brief and job completed', async () => {
    const { payload, create, update } = fakePayload();
    const result = await runContentPipeline({ payload, agentJobId: 'job-1' });

    expect(result.status).toBe('completed');
    expect(result.resultId).toBe('posts-new');
    expect(result.resultCollection).toBe('posts');

    const createCall = create.mock.calls.find((c) => c[0].collection === 'posts');
    expect(createCall).toBeDefined();
    if (createCall) {
      expect(createCall[0].data.title).toBe('Final Title');
      expect(createCall[0].data.featuredImage).toBe('media-1');
      expect(createCall[0].data.author).toBe('author-ai');
      expect(createCall[0].data.reviewStatus).toBe('in_review');
      expect(createCall[0].data._status).toBe('draft');
    }

    // Brief and job updated to completed
    const briefUpdate = update.mock.calls.find((c) => c[0].collection === 'content-briefs' && c[0].data.status === 'completed');
    expect(briefUpdate).toBeDefined();
    const jobCompletedUpdate = update.mock.calls.find((c) => c[0].collection === 'agent-jobs' && c[0].data.status === 'completed');
    expect(jobCompletedUpdate).toBeDefined();
  });

  it('respects autoPublishPolicy=auto_publish (sets reviewStatus=approved, _status=published)', async () => {
    const { payload, create } = fakePayload();
    // Override tenant to auto_publish
    (payload as never as { findByID: ReturnType<typeof vi.fn> }).findByID = vi.fn(async ({ collection }: { collection: string }) => {
      if (collection === 'content-briefs') return {
        id: 'brief-1', title: 'B', topic: 'T', targetCollection: 'posts',
        keywords: [], targetAudience: '', tone: 'professional', outline: null, status: 'approved',
        tenant: { id: 'ten-1', slug: 's', name: 'N', brandVoice: null, autoPublishPolicy: 'auto_publish', agentConfig: null },
      };
      if (collection === 'agent-jobs') return { id: 'job-1', steps: [] };
      return {};
    });
    await runContentPipeline({ payload, agentJobId: 'job-1' });
    const createCall = create.mock.calls.find((c) => c[0].collection === 'posts');
    expect(createCall?.[0].data.reviewStatus).toBe('approved');
    expect(createCall?.[0].data._status).toBe('published');
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/pipelines/content-pipeline.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/pipelines/content-pipeline.ts`**

```typescript
import type { Payload } from 'payload';
import { getOrCreateAiAuthor } from '../agents/ai-author';
import { brandVoiceAgent } from '../agents/brand-voice';
import { editorAgent } from '../agents/editor';
import { factCheckAgent } from '../agents/fact-check';
import { headlineAgent } from '../agents/headline';
import { imageAgent } from '../agents/image';
import { researchAgent } from '../agents/research';
import { seoAgent } from '../agents/seo';
import { writerAgent } from '../agents/writer';
import type { AgentContext } from '../agents/base';
import type { AgentConfigMap } from '../providers/types';
import { extractTextFromLexical } from '../embeddings/extract-text';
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

interface BriefDoc {
  id: string | number;
  title: string;
  topic: string;
  targetCollection: 'posts' | 'newsletters' | 'case-studies' | 'docs';
  keywords: Array<{ keyword: string }>;
  targetAudience: string;
  tone: 'professional' | 'conversational' | 'technical' | 'storytelling';
  outline: unknown;
  tenant: {
    id: string | number;
    slug: string;
    name: string;
    brandVoice: unknown;
    imageStylePrompt?: string;
    autoPublishPolicy: 'review_required' | 'auto_publish';
    agentConfig: AgentConfigMap | null;
  } | string | number;
}

async function loadBriefAndTenant(
  payload: Payload,
  briefId: string | number,
): Promise<{ brief: BriefDoc; tenant: BriefDoc['tenant'] & object }> {
  const brief = (await payload.findByID({
    collection: 'content-briefs',
    id: briefId as string,
    depth: 0,
  })) as BriefDoc;

  const tenantRef = brief.tenant;
  let tenant: BriefDoc['tenant'] & object;
  if (typeof tenantRef === 'object' && tenantRef !== null) {
    tenant = tenantRef;
  } else {
    tenant = (await payload.findByID({
      collection: 'tenants',
      id: tenantRef as string,
      depth: 0,
    })) as BriefDoc['tenant'] & object;
  }
  return { brief, tenant };
}

export async function runContentPipeline(args: RunArgs): Promise<ContentPipelineResult> {
  const { payload, agentJobId } = args;

  // Load AgentJob → contentBrief → tenant
  const job = (await payload.findByID({
    collection: 'agent-jobs',
    id: agentJobId,
    depth: 1,
  })) as { id: string | number; contentBrief?: { id: string | number } | string | number };

  const briefRef = typeof job.contentBrief === 'object' ? job.contentBrief?.id : job.contentBrief;
  if (!briefRef) {
    await payload.update({
      collection: 'agent-jobs',
      id: agentJobId,
      data: { status: 'failed', errorMessage: 'AgentJob has no contentBrief' },
    });
    return { status: 'failed', error: 'AgentJob has no contentBrief' };
  }

  const { brief, tenant } = await loadBriefAndTenant(payload, briefRef);

  // Mark job running, brief in_progress, set startedAt
  const startedAt = new Date().toISOString();
  await payload.update({
    collection: 'agent-jobs', id: agentJobId,
    data: { status: 'running', startedAt },
  });
  await payload.update({
    collection: 'content-briefs', id: brief.id,
    data: { status: 'in_progress', agentJob: agentJobId },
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
    const research = await runStep({ payload, jobId: String(agentJobId), agent: 'research',
      run: () => researchAgent.run({ brief: briefForAgents }, ctx) });

    // 2. Writer
    const writerOut = await runStep({ payload, jobId: String(agentJobId), agent: 'writer',
      run: () => writerAgent.run({ brief: briefForAgents, research: research.output }, ctx) });

    let body = writerOut.output.body;
    let excerpt = writerOut.output.excerpt;

    // 3. Editor
    const editorOut = await runStep({ payload, jobId: String(agentJobId), agent: 'editor',
      run: () => editorAgent.run({ body }, ctx) });
    body = editorOut.output.body as typeof body;

    // 4. Brand Voice
    const brandOut = await runStep({ payload, jobId: String(agentJobId), agent: 'brandVoice',
      run: () => brandVoiceAgent.run({ body, brandVoice: tenant.brandVoice }, ctx) });
    body = brandOut.output.body as typeof body;

    // 5. Fact-Check
    const factOut = await runStep({ payload, jobId: String(agentJobId), agent: 'factCheck',
      run: () => factCheckAgent.run({ body, research: research.output }, ctx) });
    body = factOut.output.body as typeof body;

    // 6. SEO
    const seoOut = await runStep({ payload, jobId: String(agentJobId), agent: 'seo',
      run: () => seoAgent.run({ body, keywords: briefForAgents.keywords, topic: brief.topic }, ctx) });
    body = seoOut.output.body as typeof body;

    // 7. Headline
    const headlineOut = await runStep({ payload, jobId: String(agentJobId), agent: 'headline',
      run: () => headlineAgent.run({ body, keywords: briefForAgents.keywords }, ctx) });

    // 8. Image
    const imageOut = await runStep({ payload, jobId: String(agentJobId), agent: 'image',
      run: () => imageAgent.run({
        topic: brief.topic,
        body: extractTextFromLexical(body as never),
        imageStylePrompt: tenant.imageStylePrompt ?? '',
      }, ctx) });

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
    await payload.update({
      collection: 'agent-jobs', id: agentJobId,
      data: {
        status: 'completed',
        completedAt,
        resultId: String((created as { id: string | number }).id),
        resultCollection: brief.targetCollection,
      },
    });
    await payload.update({
      collection: 'content-briefs', id: brief.id,
      data: { status: 'completed' },
    });

    return {
      status: 'completed',
      resultId: String((created as { id: string | number }).id),
      resultCollection: brief.targetCollection,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await payload.update({
      collection: 'agent-jobs', id: agentJobId,
      data: { status: 'failed', completedAt: new Date().toISOString(), errorMessage: message },
    });
    await payload.update({
      collection: 'content-briefs', id: brief.id,
      data: { status: 'failed' },
    });
    return { status: 'failed', error: message };
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/pipelines/content-pipeline.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/pipelines/content-pipeline.ts packages/agents/src/pipelines/content-pipeline.test.ts
git commit -m "feat(agents): add content pipeline orchestrating 8 agents end-to-end"
```

---

## Task 30: Repurpose Pipeline orchestrator

**Files:**
- Create: `packages/agents/src/pipelines/repurpose-pipeline.ts`
- Create: `packages/agents/src/pipelines/repurpose-pipeline.test.ts`

### Context

Reads source post, runs Repurposer Agent, creates a draft Newsletter doc, stores LinkedIn + Twitter outputs in the AgentJob step.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/pipelines/repurpose-pipeline.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

vi.mock('../agents/repurposer', () => ({
  repurposerAgent: {
    name: 'repurposer',
    run: vi.fn(async () => ({
      output: {
        linkedinPost: 'LinkedIn body...',
        twitterThread: ['1/ tweet', '2/ tweet'],
        newsletterDraft: {
          subject: 'Subject',
          preheader: 'Pre',
          body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } },
        },
      },
      preview: 'Repurposed', tokensIn: 1, tokensOut: 1, model: 'm',
    })),
  },
}));

import { runRepurposePipeline } from './repurpose-pipeline';

function fakePayload() {
  const post = {
    id: 'post-1', title: 'Original', body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } },
    tenant: { id: 'ten-1', agentConfig: null },
  };
  const job = { id: 'job-1', sourcePost: 'post-1', steps: [] };
  const findByID = vi.fn(async ({ collection }: { collection: string }) => {
    if (collection === 'agent-jobs') return job;
    if (collection === 'posts') return post;
    if (collection === 'tenants') return post.tenant;
    return {};
  });
  const update = vi.fn(async () => ({}));
  const create = vi.fn(async () => ({ id: 'newsletter-new' }));
  return { payload: { findByID, update, create } as never, update, create };
}

describe('runRepurposePipeline', () => {
  it('creates a draft Newsletter and completes the job', async () => {
    const { payload, create, update } = fakePayload();
    const result = await runRepurposePipeline({ payload, agentJobId: 'job-1' });
    expect(result.status).toBe('completed');
    expect(result.resultId).toBe('newsletter-new');
    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      collection: 'newsletters',
      data: expect.objectContaining({
        subject: 'Subject',
        preheader: 'Pre',
        _status: 'draft',
        reviewStatus: 'draft',
      }),
    }));
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/pipelines/repurpose-pipeline.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/pipelines/repurpose-pipeline.ts`**

```typescript
import type { Payload } from 'payload';
import { repurposerAgent } from '../agents/repurposer';
import type { AgentContext } from '../agents/base';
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

export async function runRepurposePipeline(args: RunArgs): Promise<RepurposePipelineResult> {
  const { payload, agentJobId } = args;

  const job = (await payload.findByID({
    collection: 'agent-jobs',
    id: agentJobId,
    depth: 0,
  })) as { id: string | number; sourcePost?: string | number };

  if (!job.sourcePost) {
    await payload.update({
      collection: 'agent-jobs', id: agentJobId,
      data: { status: 'failed', errorMessage: 'AgentJob has no sourcePost' },
    });
    return { status: 'failed', error: 'AgentJob has no sourcePost' };
  }

  const post = (await payload.findByID({
    collection: 'posts', id: job.sourcePost, depth: 1,
  })) as { id: string | number; title: string; body: unknown; tenant: { id: string | number; agentConfig: AgentConfigMap | null } | string | number };

  let tenant: { id: string | number; agentConfig: AgentConfigMap | null };
  if (typeof post.tenant === 'object' && post.tenant !== null) {
    tenant = post.tenant;
  } else {
    tenant = (await payload.findByID({
      collection: 'tenants', id: post.tenant as string, depth: 0,
    })) as typeof tenant;
  }

  const startedAt = new Date().toISOString();
  await payload.update({
    collection: 'agent-jobs', id: agentJobId,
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
      payload, jobId: String(agentJobId), agent: 'repurposer',
      run: () => repurposerAgent.run({ post: { title: post.title, body: post.body } }, ctx),
    });

    // Create draft Newsletter
    const created = await payload.create({
      collection: 'newsletters',
      data: {
        subject: out.output.newsletterDraft.subject,
        slug: `${post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60)}-newsletter`,
        preheader: out.output.newsletterDraft.preheader,
        body: out.output.newsletterDraft.body,
        tenant: tenant.id,
        reviewStatus: 'draft',
        _status: 'draft',
      } as never,
    });

    // Persist LinkedIn + Twitter outputs as a JSON-encoded final step
    await runStep({
      payload, jobId: String(agentJobId), agent: 'repurposer',
      run: async () => ({
        output: {
          linkedinPost: out.output.linkedinPost,
          twitterThread: out.output.twitterThread,
          newsletterId: (created as { id: string | number }).id,
        },
        preview: `LinkedIn (${out.output.linkedinPost.length}) | ${out.output.twitterThread.length} tweets | newsletter=${(created as { id: string | number }).id}`,
        tokensIn: 0, tokensOut: 0, model: 'recap',
      }),
    });

    await payload.update({
      collection: 'agent-jobs', id: agentJobId,
      data: {
        status: 'completed',
        completedAt: new Date().toISOString(),
        resultId: String((created as { id: string | number }).id),
        resultCollection: 'newsletters',
      },
    });
    return { status: 'completed', resultId: String((created as { id: string | number }).id) };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await payload.update({
      collection: 'agent-jobs', id: agentJobId,
      data: { status: 'failed', completedAt: new Date().toISOString(), errorMessage: message },
    });
    return { status: 'failed', error: message };
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/pipelines/repurpose-pipeline.test.ts`

Expected: 1 test PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/pipelines/repurpose-pipeline.ts packages/agents/src/pipelines/repurpose-pipeline.test.ts
git commit -m "feat(agents): add repurpose pipeline producing Newsletter draft + LinkedIn/Twitter outputs"
```

---

## Task 31: Translate Pipeline orchestrator

**Files:**
- Create: `packages/agents/src/pipelines/translate-pipeline.ts`
- Create: `packages/agents/src/pipelines/translate-pipeline.test.ts`

### Context

Loops over `tenant.translationLanguages` (or override list), calls Translator per language, creates sibling Post per language with slug `<originalSlug>-<lang>`.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/pipelines/translate-pipeline.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

vi.mock('../agents/translator', () => ({
  translatorAgent: {
    name: 'translator',
    run: vi.fn(async ({ targetLanguage }: { targetLanguage: string }) => ({
      output: {
        translated: {
          title: `Title-${targetLanguage}`,
          body: { root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [] } },
          excerpt: `Ex-${targetLanguage}`,
          seoTitle: `SEO-${targetLanguage}`,
          seoDescription: `Desc-${targetLanguage}`,
        },
      },
      preview: `Translated to ${targetLanguage}`, tokensIn: 1, tokensOut: 1, model: 'm',
    })),
  },
}));

import { runTranslatePipeline } from './translate-pipeline';

function fakePayload(translationLanguages: string[]) {
  const post = {
    id: 'post-1', title: 'Original', slug: 'original',
    body: {}, excerpt: 'ex', seoTitle: 'st', seoDescription: 'sd', tags: [],
    tenant: { id: 'ten-1', agentConfig: null,
              translationLanguages: translationLanguages.map((l) => ({ language: l })) },
  };
  const job = { id: 'job-1', sourcePost: 'post-1', steps: [] };
  const findByID = vi.fn(async ({ collection }: { collection: string }) => {
    if (collection === 'agent-jobs') return job;
    if (collection === 'posts') return post;
    if (collection === 'tenants') return post.tenant;
    return {};
  });
  const update = vi.fn(async () => ({}));
  let counter = 0;
  const create = vi.fn(async () => ({ id: `post-translated-${++counter}` }));
  return { payload: { findByID, update, create } as never, create, update };
}

describe('runTranslatePipeline', () => {
  it('creates a sibling post per configured language', async () => {
    const { payload, create } = fakePayload(['es', 'fr']);
    const result = await runTranslatePipeline({ payload, agentJobId: 'job-1' });
    expect(result.status).toBe('completed');
    expect(create).toHaveBeenCalledTimes(2);
    const slugs = create.mock.calls.map((c) => c[0].data.slug);
    expect(slugs).toContain('original-es');
    expect(slugs).toContain('original-fr');
  });

  it('honours languages override (ignores tenant default)', async () => {
    const { payload, create } = fakePayload(['es']);
    await runTranslatePipeline({ payload, agentJobId: 'job-1', languages: ['ja', 'de'] });
    expect(create).toHaveBeenCalledTimes(2);
    const slugs = create.mock.calls.map((c) => c[0].data.slug);
    expect(slugs).toContain('original-ja');
    expect(slugs).toContain('original-de');
  });

  it('fails the job when no languages are configured', async () => {
    const { payload, update } = fakePayload([]);
    const result = await runTranslatePipeline({ payload, agentJobId: 'job-1' });
    expect(result.status).toBe('failed');
    const failedUpdate = update.mock.calls.find((c) => c[0].data.status === 'failed');
    expect(failedUpdate).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/pipelines/translate-pipeline.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/pipelines/translate-pipeline.ts`**

```typescript
import type { Payload } from 'payload';
import { translatorAgent } from '../agents/translator';
import type { AgentContext } from '../agents/base';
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

interface PostDoc {
  id: string | number;
  title: string;
  slug: string;
  body: unknown;
  excerpt: string;
  seoTitle: string;
  seoDescription: string;
  tags?: Array<string | number | { id: string | number }>;
  tenant: TenantDoc | string | number;
}

interface TenantDoc {
  id: string | number;
  agentConfig: AgentConfigMap | null;
  translationLanguages?: Array<{ language: string }>;
}

export async function runTranslatePipeline(args: RunArgs): Promise<TranslatePipelineResult> {
  const { payload, agentJobId } = args;

  const job = (await payload.findByID({
    collection: 'agent-jobs', id: agentJobId, depth: 0,
  })) as { id: string | number; sourcePost?: string | number };

  if (!job.sourcePost) {
    await payload.update({
      collection: 'agent-jobs', id: agentJobId,
      data: { status: 'failed', errorMessage: 'AgentJob has no sourcePost' },
    });
    return { status: 'failed', error: 'AgentJob has no sourcePost' };
  }

  const post = (await payload.findByID({
    collection: 'posts', id: job.sourcePost, depth: 1,
  })) as PostDoc;

  let tenant: TenantDoc;
  if (typeof post.tenant === 'object' && post.tenant !== null) {
    tenant = post.tenant as TenantDoc;
  } else {
    tenant = (await payload.findByID({
      collection: 'tenants', id: post.tenant as string, depth: 0,
    })) as TenantDoc;
  }

  const languages = args.languages
    ?? tenant.translationLanguages?.map((t) => t.language)
    ?? [];

  if (languages.length === 0) {
    await payload.update({
      collection: 'agent-jobs', id: agentJobId,
      data: { status: 'failed', errorMessage: 'No translation languages configured' },
    });
    return { status: 'failed', error: 'No translation languages configured' };
  }

  await payload.update({
    collection: 'agent-jobs', id: agentJobId,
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
        payload, jobId: String(agentJobId), agent: 'translator',
        run: () => translatorAgent.run({
          post: {
            title: post.title, body: post.body, excerpt: post.excerpt,
            seoTitle: post.seoTitle, seoDescription: post.seoDescription,
          },
          targetLanguage: lang,
        }, ctx),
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
          tags: [post.id],
          reviewStatus: 'in_review',
          _status: 'draft',
        } as never,
      });

      createdIds.push(String((created as { id: string | number }).id));
    }

    await payload.update({
      collection: 'agent-jobs', id: agentJobId,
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
      collection: 'agent-jobs', id: agentJobId,
      data: { status: 'failed', completedAt: new Date().toISOString(), errorMessage: message },
    });
    return { status: 'failed', error: message };
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/pipelines/translate-pipeline.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/pipelines/translate-pipeline.ts packages/agents/src/pipelines/translate-pipeline.test.ts
git commit -m "feat(agents): add translate pipeline creating sibling docs per language"
```

---

## Task 32: Embed-document job handler

**Files:**
- Create: `packages/agents/src/queue/handlers/embed-document.ts`
- Create: `packages/agents/src/queue/handlers/embed-document.test.ts`

### Context

Handler for `embed-document` jobs. Loads doc, extracts text, generates embedding, upserts via `indexDocument`.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/queue/handlers/embed-document.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateMock = vi.fn().mockResolvedValue(new Array(1536).fill(0.1));
vi.mock('../../embeddings/generate', () => ({
  generateEmbedding: generateMock,
  EMBEDDING_DIMENSIONS: 1536,
}));

const indexMock = vi.fn().mockResolvedValue(undefined);
vi.mock('../../embeddings/index-document', () => ({
  indexDocument: indexMock,
}));

import { handleEmbedDocument } from './embed-document';

describe('handleEmbedDocument', () => {
  it('extracts text, generates embedding, upserts', async () => {
    const doc = {
      id: 'p1',
      title: 'Hello',
      body: { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'World text body' }] }] } },
    };
    const findByID = vi.fn().mockResolvedValue(doc);
    const payload = { findByID, db: { pool: {} } } as never;
    await handleEmbedDocument({
      payload,
      data: { docId: 'p1', collection: 'posts', tenantId: 't1' },
    });
    expect(findByID).toHaveBeenCalledWith({ collection: 'posts', id: 'p1', depth: 0 });
    expect(generateMock).toHaveBeenCalledWith(expect.stringContaining('Hello'));
    expect(indexMock).toHaveBeenCalledWith(expect.objectContaining({
      docId: 'p1', collection: 'posts', tenantId: 't1',
    }));
  });

  it('skips when document body is missing', async () => {
    indexMock.mockClear();
    const findByID = vi.fn().mockResolvedValue({ id: 'p1', body: null });
    const payload = { findByID, db: { pool: {} } } as never;
    await handleEmbedDocument({
      payload,
      data: { docId: 'p1', collection: 'posts', tenantId: 't1' },
    });
    expect(indexMock).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/handlers/embed-document.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/queue/handlers/embed-document.ts`**

```typescript
import type { Payload } from 'payload';
import { extractTextFromLexical } from '../../embeddings/extract-text';
import { generateEmbedding } from '../../embeddings/generate';
import { indexDocument } from '../../embeddings/index-document';
import type { EmbedDocumentPayload } from '../jobs';

interface Args {
  payload: Payload;
  data: EmbedDocumentPayload;
}

export async function handleEmbedDocument(args: Args): Promise<void> {
  const { payload, data } = args;
  const doc = (await payload.findByID({
    collection: data.collection,
    id: data.docId,
    depth: 0,
  })) as { id: string | number; title?: string; subject?: string; body?: unknown } | null;

  if (!doc || !doc.body) return;

  const titleText = (doc.title ?? doc.subject ?? '').toString();
  const bodyText = extractTextFromLexical(doc.body as never);
  const content = `${titleText}\n\n${bodyText}`.slice(0, 6000);
  if (content.trim().length === 0) return;

  const embedding = await generateEmbedding(content);
  await indexDocument({
    payload,
    docId: String(data.docId),
    collection: data.collection,
    tenantId: data.tenantId,
    content,
    embedding,
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/handlers/embed-document.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/queue/handlers/embed-document.ts packages/agents/src/queue/handlers/embed-document.test.ts
git commit -m "feat(agents): add embed-document job handler"
```

---

## Task 33: Pipeline job handlers + worker startup

**Files:**
- Create: `packages/agents/src/queue/handlers/pipelines.ts`
- Create: `packages/agents/src/queue/worker.ts`
- Create: `packages/agents/src/queue/worker.test.ts`

### Context

Handlers for `content-pipeline`, `repurpose-pipeline`, `translate-pipeline` jobs delegate to the orchestrators. `startWorker(payload)` registers all 4 handlers (3 pipelines + embed-document) plus the strategy-scan handler (placeholder until Task 36).

- [ ] **Step 1: Create handler dispatcher**

Create `packages/agents/src/queue/handlers/pipelines.ts`:

```typescript
import type { Payload } from 'payload';
import { runContentPipeline } from '../../pipelines/content-pipeline';
import { runRepurposePipeline } from '../../pipelines/repurpose-pipeline';
import { runTranslatePipeline } from '../../pipelines/translate-pipeline';
import type {
  ContentPipelinePayload,
  RepurposePipelinePayload,
  TranslatePipelinePayload,
} from '../jobs';

export async function handleContentPipeline(args: {
  payload: Payload;
  data: ContentPipelinePayload;
}): Promise<void> {
  await runContentPipeline({ payload: args.payload, agentJobId: args.data.agentJobId });
}

export async function handleRepurposePipeline(args: {
  payload: Payload;
  data: RepurposePipelinePayload;
}): Promise<void> {
  await runRepurposePipeline({ payload: args.payload, agentJobId: args.data.agentJobId });
}

export async function handleTranslatePipeline(args: {
  payload: Payload;
  data: TranslatePipelinePayload & { languages?: string[] };
}): Promise<void> {
  await runTranslatePipeline({
    payload: args.payload,
    agentJobId: args.data.agentJobId,
    languages: args.data.languages,
  });
}
```

- [ ] **Step 2: Write the worker startup test**

Create `packages/agents/src/queue/worker.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const workMock = vi.fn().mockResolvedValue('worker-id');
const stopMock = vi.fn().mockResolvedValue(undefined);

vi.mock('./client', () => ({
  createQueueClient: vi.fn(async () => ({
    work: workMock,
    stop: stopMock,
  })),
  _resetClientForTests: vi.fn(),
}));

vi.mock('./handlers/embed-document', () => ({ handleEmbedDocument: vi.fn() }));
vi.mock('./handlers/pipelines', () => ({
  handleContentPipeline: vi.fn(),
  handleRepurposePipeline: vi.fn(),
  handleTranslatePipeline: vi.fn(),
}));

import { startWorker } from './worker';

describe('startWorker', () => {
  it('registers handlers for all 5 job types', async () => {
    const payload = {} as never;
    workMock.mockClear();
    await startWorker(payload, { connectionString: 'postgres://x' });
    const queueNames = workMock.mock.calls.map((c) => c[0]);
    expect(queueNames).toContain('content-pipeline');
    expect(queueNames).toContain('repurpose-pipeline');
    expect(queueNames).toContain('translate-pipeline');
    expect(queueNames).toContain('embed-document');
    expect(queueNames).toContain('strategy-scan');
  });
});
```

- [ ] **Step 3: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/worker.test.ts`

Expected: FAIL.

- [ ] **Step 4: Implement `packages/agents/src/queue/worker.ts`**

```typescript
import type { Payload } from 'payload';
import { createQueueClient } from './client';
import { handleEmbedDocument } from './handlers/embed-document';
import {
  handleContentPipeline,
  handleRepurposePipeline,
  handleTranslatePipeline,
} from './handlers/pipelines';
import { JOB_TYPES, PAYLOAD_SCHEMAS } from './jobs';

export interface StartWorkerOptions {
  connectionString?: string;
  pipelineConcurrency?: number;
  embedConcurrency?: number;
}

export async function startWorker(
  payload: Payload,
  opts: StartWorkerOptions = {},
): Promise<void> {
  const connectionString = opts.connectionString ?? process.env.DATABASE_URI;
  if (!connectionString) {
    throw new Error('startWorker: connection string missing (set DATABASE_URI)');
  }

  const boss = await createQueueClient({ connectionString });
  const pipelineConcurrency = opts.pipelineConcurrency
    ?? Number(process.env.AGENT_PIPELINE_CONCURRENCY ?? '2');
  const embedConcurrency = opts.embedConcurrency
    ?? Number(process.env.AGENT_EMBED_CONCURRENCY ?? '5');

  // 1. Content pipeline
  await boss.work(
    JOB_TYPES.CONTENT_PIPELINE,
    { teamSize: pipelineConcurrency, teamConcurrency: pipelineConcurrency },
    async (job) => {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.CONTENT_PIPELINE].parse(job.data);
      await handleContentPipeline({ payload, data });
    },
  );

  // 2. Repurpose
  await boss.work(
    JOB_TYPES.REPURPOSE_PIPELINE,
    { teamSize: pipelineConcurrency, teamConcurrency: pipelineConcurrency },
    async (job) => {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.REPURPOSE_PIPELINE].parse(job.data);
      await handleRepurposePipeline({ payload, data });
    },
  );

  // 3. Translate
  await boss.work(
    JOB_TYPES.TRANSLATE_PIPELINE,
    { teamSize: pipelineConcurrency, teamConcurrency: pipelineConcurrency },
    async (job) => {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.TRANSLATE_PIPELINE].parse(job.data);
      await handleTranslatePipeline({ payload, data: data as never });
    },
  );

  // 4. Embed
  await boss.work(
    JOB_TYPES.EMBED_DOCUMENT,
    { teamSize: embedConcurrency, teamConcurrency: embedConcurrency },
    async (job) => {
      const data = PAYLOAD_SCHEMAS[JOB_TYPES.EMBED_DOCUMENT].parse(job.data);
      await handleEmbedDocument({ payload, data });
    },
  );

  // 5. Strategy scan — placeholder; real implementation in Task 36
  await boss.work(JOB_TYPES.STRATEGY_SCAN, async (_job) => {
    payload.logger?.info?.('strategy-scan stub — implemented in Task 36');
  });
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/worker.test.ts`

Expected: 1 test PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/agents/src/queue/handlers/pipelines.ts packages/agents/src/queue/worker.ts packages/agents/src/queue/worker.test.ts
git commit -m "feat(agents): add startWorker registering all 5 job handlers"
```

---

## Task 34: Tick-mode handler (Vercel-friendly)

**Files:**
- Create: `packages/agents/src/queue/tick.ts`
- Create: `packages/agents/src/queue/tick.test.ts`

### Context

`runTick(payload)` calls `boss.fetch()` for each job type, runs handlers inline, returns counts. Used by `/api/agents/tick` route for cron-based execution on Vercel.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/queue/tick.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const fetchMock = vi.fn();
const completeMock = vi.fn().mockResolvedValue(undefined);
const failMock = vi.fn().mockResolvedValue(undefined);

vi.mock('./client', () => ({
  createQueueClient: vi.fn(async () => ({
    fetch: fetchMock,
    complete: completeMock,
    fail: failMock,
  })),
}));

vi.mock('./handlers/embed-document', () => ({
  handleEmbedDocument: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('./handlers/pipelines', () => ({
  handleContentPipeline: vi.fn().mockResolvedValue(undefined),
  handleRepurposePipeline: vi.fn().mockResolvedValue(undefined),
  handleTranslatePipeline: vi.fn().mockResolvedValue(undefined),
}));

import { runTick } from './tick';

describe('runTick', () => {
  it('processes available jobs and reports counts', async () => {
    fetchMock.mockImplementation(async (queue: string) => {
      if (queue === 'content-pipeline') return [{ id: 'j1', data: { agentJobId: 'aj1' } }];
      if (queue === 'embed-document') return [
        { id: 'j2', data: { docId: 'd1', collection: 'posts', tenantId: 't1' } },
      ];
      return [];
    });
    const counts = await runTick({ payload: {} as never, batchSize: 5, connectionString: 'postgres://x' });
    expect(counts.contentPipeline).toBe(1);
    expect(counts.embedDocument).toBe(1);
    expect(counts.total).toBe(2);
    expect(completeMock).toHaveBeenCalledTimes(2);
  });

  it('marks job failed and continues when handler throws', async () => {
    failMock.mockClear();
    fetchMock.mockImplementation(async (queue: string) => {
      if (queue === 'embed-document') return [
        { id: 'j-bad', data: { docId: 'd1', collection: 'posts', tenantId: 't1' } },
      ];
      return [];
    });
    const handlers = await import('./handlers/embed-document');
    (handlers.handleEmbedDocument as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('boom'));

    const counts = await runTick({ payload: {} as never, batchSize: 5, connectionString: 'postgres://x' });
    expect(counts.embedDocument).toBe(0);
    expect(counts.failed).toBe(1);
    expect(failMock).toHaveBeenCalledWith('embed-document', 'j-bad', expect.any(Error));
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/tick.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/queue/tick.ts`**

```typescript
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

interface BossJob<T = unknown> { id: string; data: T }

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

  // biome-ignore lint/suspicious/noExplicitAny: pg-boss types
  const fetchOne = async (queue: string, n: number): Promise<BossJob<any>[]> =>
    ((await (boss as never as { fetch: (q: string, n: number) => Promise<BossJob[]> })
      .fetch(queue, n)) ?? []) as BossJob[];

  const completeOne = (queue: string, id: string) =>
    (boss as never as { complete: (q: string, id: string) => Promise<void> }).complete(queue, id);

  const failOne = (queue: string, id: string, err: unknown) =>
    (boss as never as { fail: (q: string, id: string, err: unknown) => Promise<void> }).fail(queue, id, err);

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

  counts.total =
    counts.contentPipeline +
    counts.repurposePipeline +
    counts.translatePipeline +
    counts.embedDocument +
    counts.strategyScan;

  return counts;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/tick.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/queue/tick.ts packages/agents/src/queue/tick.test.ts
git commit -m "feat(agents): add runTick for Vercel-cron-driven job execution"
```

---

## Task 35: Trigger functions

**Files:**
- Create: `packages/agents/src/triggers.ts`
- Create: `packages/agents/src/triggers.test.ts`

### Context

Public functions used by API routes: `triggerContentPipeline()`, `triggerRepurposePipeline()`, `triggerTranslatePipeline()`. Each creates an AgentJob, queues the pg-boss job, returns the job ID.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/triggers.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const sendMock = vi.fn().mockResolvedValue('queue-id');
vi.mock('./queue/client', () => ({
  createQueueClient: vi.fn(async () => ({ send: sendMock })),
}));

import { triggerContentPipeline, triggerRepurposePipeline, triggerTranslatePipeline } from './triggers';

function fakePayload(briefStatus = 'approved') {
  const findByID = vi.fn().mockResolvedValue({ id: 'brief-1', status: briefStatus, tenant: 'ten-1' });
  const find = vi.fn().mockResolvedValue({ docs: [{ id: 'post-1', tenant: 'ten-1', _status: 'published' }] });
  const create = vi.fn().mockResolvedValue({ id: 'job-1' });
  const update = vi.fn().mockResolvedValue({});
  return { payload: { findByID, find, create, update } as never, findByID, find, create, update };
}

describe('triggerContentPipeline', () => {
  it('rejects briefs that are not approved', async () => {
    const { payload } = fakePayload('suggested');
    await expect(
      triggerContentPipeline({ payload, briefId: 'brief-1', connectionString: 'postgres://x' }),
    ).rejects.toThrow(/approved/);
  });

  it('creates AgentJob, queues content-pipeline, returns jobId', async () => {
    sendMock.mockClear();
    const { payload, create } = fakePayload('approved');
    const jobId = await triggerContentPipeline({
      payload, briefId: 'brief-1', connectionString: 'postgres://x',
    });
    expect(jobId).toBe('job-1');
    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      collection: 'agent-jobs',
      data: expect.objectContaining({ pipeline: 'content', status: 'queued', contentBrief: 'brief-1' }),
    }));
    expect(sendMock).toHaveBeenCalledWith('content-pipeline', { agentJobId: 'job-1' });
  });
});

describe('triggerRepurposePipeline', () => {
  it('creates job and queues repurpose for a published post', async () => {
    sendMock.mockClear();
    const { payload, create } = fakePayload();
    const jobId = await triggerRepurposePipeline({
      payload, postId: 'post-1', connectionString: 'postgres://x',
    });
    expect(jobId).toBe('job-1');
    expect(create.mock.calls[0][0].data.pipeline).toBe('repurpose');
    expect(sendMock).toHaveBeenCalledWith('repurpose-pipeline', { agentJobId: 'job-1' });
  });
});

describe('triggerTranslatePipeline', () => {
  it('queues translate with optional language override', async () => {
    sendMock.mockClear();
    const { payload } = fakePayload();
    await triggerTranslatePipeline({
      payload, postId: 'post-1', languages: ['es', 'fr'], connectionString: 'postgres://x',
    });
    expect(sendMock).toHaveBeenCalledWith('translate-pipeline', {
      agentJobId: 'job-1', languages: ['es', 'fr'],
    });
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/triggers.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/triggers.ts`**

```typescript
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
    collection: 'content-briefs', id: briefId, depth: 0,
  })) as { id: string | number; status: string; tenant: string | number };

  if (brief.status !== 'approved') {
    throw new Error(`triggerContentPipeline: brief ${briefId} is not approved (status=${brief.status})`);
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
    collection: 'content-briefs', id: briefId,
    data: { agentJob: jobId },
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
    collection: 'posts', id: postId, depth: 0,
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
    collection: 'posts', id: postId, depth: 0,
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/triggers.test.ts`

Expected: 4 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/triggers.ts packages/agents/src/triggers.test.ts
git commit -m "feat(agents): add trigger functions for content/repurpose/translate pipelines"
```

---

## Task 36: Strategy — HTML scraping

**Files:**
- Create: `packages/agents/src/strategy/scrape.ts`
- Create: `packages/agents/src/strategy/scrape.test.ts`
- Modify: `packages/agents/package.json` — add `cheerio`

### Context

Fetches a competitor URL with a 10s timeout and extracts `<title>`, `<h1>`, first `<p>` using cheerio. Returns null if fetch fails.

- [ ] **Step 1: Add cheerio dep**

Modify `packages/agents/package.json`:

```json
{
  "dependencies": {
    "cheerio": "^1.0.0",
    ...existing
  }
}
```

Run: `cd /Users/abhishek/prism && pnpm install`

- [ ] **Step 2: Commit dep**

```bash
git add packages/agents/package.json pnpm-lock.yaml
git commit -m "chore(agents): add cheerio for competitor URL scraping"
```

- [ ] **Step 3: Write the failing test**

Create `packages/agents/src/strategy/scrape.test.ts`:

```typescript
import { afterEach, describe, expect, it, vi } from 'vitest';
import { scrapeCompetitorUrl } from './scrape';

const fetchMock = vi.fn();
global.fetch = fetchMock as unknown as typeof fetch;

afterEach(() => {
  fetchMock.mockReset();
});

describe('scrapeCompetitorUrl', () => {
  it('extracts title, h1, and first paragraph', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      text: () => Promise.resolve(`
        <html><head><title>Top 10 AI Tools</title></head>
        <body><h1>Top 10 AI Tools for 2026</h1>
        <p>The market for AI tools is booming.</p>
        <p>Second paragraph.</p>
        </body></html>
      `),
    } as never);

    const result = await scrapeCompetitorUrl('https://competitor.com/post');
    expect(result).toEqual({
      url: 'https://competitor.com/post',
      title: 'Top 10 AI Tools',
      h1: 'Top 10 AI Tools for 2026',
      firstParagraph: 'The market for AI tools is booming.',
    });
  });

  it('returns null when the fetch fails', async () => {
    fetchMock.mockRejectedValue(new Error('network error'));
    const result = await scrapeCompetitorUrl('https://competitor.com/x');
    expect(result).toBeNull();
  });

  it('returns null on non-OK response', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, text: async () => '' } as never);
    const result = await scrapeCompetitorUrl('https://competitor.com/y');
    expect(result).toBeNull();
  });

  it('handles missing title gracefully', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      text: () => Promise.resolve('<html><body><h1>Just an h1</h1></body></html>'),
    } as never);
    const result = await scrapeCompetitorUrl('https://x.com/');
    expect(result).toEqual({
      url: 'https://x.com/',
      title: '',
      h1: 'Just an h1',
      firstParagraph: '',
    });
  });
});
```

- [ ] **Step 4: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/strategy/scrape.test.ts`

Expected: FAIL.

- [ ] **Step 5: Implement `packages/agents/src/strategy/scrape.ts`**

```typescript
import * as cheerio from 'cheerio';

export interface ScrapedCompetitor {
  url: string;
  title: string;
  h1: string;
  firstParagraph: string;
}

const TIMEOUT_MS = 10_000;

export async function scrapeCompetitorUrl(url: string): Promise<ScrapedCompetitor | null> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; PrismStrategyBot/1.0)' },
    });

    if (!response.ok) return null;

    const html = await response.text();
    const $ = cheerio.load(html);

    return {
      url,
      title: ($('title').first().text() || '').trim(),
      h1: ($('h1').first().text() || '').trim(),
      firstParagraph: ($('p').first().text() || '').trim(),
    };
  } catch {
    return null;
  }
}
```

- [ ] **Step 6: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/strategy/scrape.test.ts`

Expected: 4 tests PASS.

- [ ] **Step 7: Commit**

```bash
git add packages/agents/src/strategy/scrape.ts packages/agents/src/strategy/scrape.test.ts
git commit -m "feat(agents): add competitor URL scraper with 10s timeout and graceful failures"
```

---

## Task 37: Strategy — gap scoring

**Files:**
- Create: `packages/agents/src/strategy/score.ts`
- Create: `packages/agents/src/strategy/score.test.ts`

### Context

`scoreGaps()` ranks scraped competitor topics by `gapScore = 0.5 × (1 − topSimilarity) + 0.3 × competitorFrequency + 0.2 × normalizedPerformanceProxy`. Top similarity comes from `semanticSearch`; performance proxy from ContentPerformance averages.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/strategy/score.test.ts`:

```typescript
import { describe, expect, it } from 'vitest';
import { scoreGaps } from './score';

describe('scoreGaps', () => {
  it('ranks low-similarity topics first', () => {
    const ranked = scoreGaps({
      topics: [
        { topic: 'AI agents', topSimilarity: 0.2, competitorFrequency: 1, performanceProxy: 0 },
        { topic: 'B2B sales', topSimilarity: 0.85, competitorFrequency: 1, performanceProxy: 0 },
        { topic: 'Devops',    topSimilarity: 0.5, competitorFrequency: 1, performanceProxy: 0 },
      ],
    });
    expect(ranked[0]?.topic).toBe('AI agents');
    expect(ranked[2]?.topic).toBe('B2B sales');
  });

  it('weights competitor frequency', () => {
    const ranked = scoreGaps({
      topics: [
        { topic: 'A', topSimilarity: 0.5, competitorFrequency: 1, performanceProxy: 0 },
        { topic: 'B', topSimilarity: 0.5, competitorFrequency: 5, performanceProxy: 0 },
      ],
    });
    expect(ranked[0]?.topic).toBe('B');
  });

  it('weights performance proxy', () => {
    const ranked = scoreGaps({
      topics: [
        { topic: 'A', topSimilarity: 0.5, competitorFrequency: 1, performanceProxy: 0 },
        { topic: 'B', topSimilarity: 0.5, competitorFrequency: 1, performanceProxy: 1 },
      ],
    });
    expect(ranked[0]?.topic).toBe('B');
  });

  it('drops topics that are not actually gaps (similarity ≥ 0.55)', () => {
    const ranked = scoreGaps({
      topics: [
        { topic: 'A', topSimilarity: 0.9, competitorFrequency: 5, performanceProxy: 1 },
      ],
    });
    expect(ranked).toEqual([]);
  });

  it('caps the result at top 5', () => {
    const ranked = scoreGaps({
      topics: Array.from({ length: 10 }).map((_, i) => ({
        topic: `T${i}`, topSimilarity: 0.1, competitorFrequency: 1, performanceProxy: 0,
      })),
    });
    expect(ranked).toHaveLength(5);
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/strategy/score.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/strategy/score.ts`**

```typescript
export interface GapInput {
  topic: string;
  topSimilarity: number;          // 0..1, max cosine similarity vs existing content
  competitorFrequency: number;    // count of competitor URLs covering this topic
  performanceProxy: number;       // 0..1 normalised performance signal
}

export interface ScoredGap extends GapInput {
  gapScore: number;
}

const GAP_THRESHOLD = 0.55;
const TOP_N = 5;

export function scoreGaps(args: { topics: GapInput[] }): ScoredGap[] {
  const eligible = args.topics.filter((t) => t.topSimilarity < GAP_THRESHOLD);

  const scored: ScoredGap[] = eligible.map((t) => {
    const freqNormalized = Math.min(t.competitorFrequency / 5, 1);
    const gapScore =
      0.5 * (1 - t.topSimilarity) +
      0.3 * freqNormalized +
      0.2 * Math.max(0, Math.min(1, t.performanceProxy));
    return { ...t, gapScore };
  });

  scored.sort((a, b) => b.gapScore - a.gapScore);
  return scored.slice(0, TOP_N);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/strategy/score.test.ts`

Expected: 5 tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/strategy/score.ts packages/agents/src/strategy/score.test.ts
git commit -m "feat(agents): add gap scoring algorithm for Strategy Agent"
```

---

## Task 38: Strategy — Brief Generator

**Files:**
- Create: `packages/agents/src/strategy/brief-generator.ts`
- Create: `packages/agents/src/strategy/brief-generator.test.ts`

### Context

Turns a scored gap + scraped competitor data into ContentBrief fields via a structured LLM call.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/strategy/brief-generator.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const generateObjectMock = vi.fn();
vi.mock('ai', async () => {
  const actual = await vi.importActual<Record<string, unknown>>('ai');
  return { ...actual, generateObject: (a: unknown) => generateObjectMock(a) };
});

vi.mock('../providers', () => ({
  getModelForAgent: vi.fn(() => ({ modelId: 'claude-haiku-4-5' })),
}));

import { generateBrief } from './brief-generator';

describe('generateBrief', () => {
  it('returns a fully-shaped ContentBrief skeleton', async () => {
    generateObjectMock.mockResolvedValue({
      object: {
        title: 'AI Agents in B2B SaaS — A 2026 Field Guide',
        topic: 'How AI agents are transforming B2B SaaS workflows in 2026.',
        keywords: ['ai agents', 'b2b saas', 'productivity'],
        targetAudience: 'B2B SaaS founders and product leaders',
        tone: 'professional',
        outlineH2s: ['What are AI agents', 'Real adoption stats', 'Implementation playbook', 'Pitfalls', 'What\'s next'],
      },
      usage: { promptTokens: 100, completionTokens: 200 },
    });

    const result = await generateBrief({
      gap: { topic: 'AI agents', topSimilarity: 0.2, competitorFrequency: 4, performanceProxy: 0.7, gapScore: 0.7 },
      scrapedCompetitors: [
        { url: 'https://comp.com/a', title: 'AI agents are eating SaaS', h1: 'AI agents', firstParagraph: 'They are.' },
      ],
      tenantConfig: null,
    });

    expect(result.title).toMatch(/AI/);
    expect(result.keywords).toContain('ai agents');
    expect(result.outlineH2s).toHaveLength(5);
    expect(result.tokensIn).toBe(100);
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/strategy/brief-generator.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/strategy/brief-generator.ts`**

```typescript
import { generateObject } from 'ai';
import { z } from 'zod';
import { getModelForAgent } from '../providers';
import type { AgentConfigMap } from '../providers/types';
import type { ScrapedCompetitor } from './scrape';
import type { ScoredGap } from './score';

const BriefSchema = z.object({
  title: z.string().max(120),
  topic: z.string().max(400),
  keywords: z.array(z.string()).min(1).max(8),
  targetAudience: z.string(),
  tone: z.enum(['professional', 'conversational', 'technical', 'storytelling']),
  outlineH2s: z.array(z.string()).min(3).max(7),
});

export type GeneratedBriefShape = z.infer<typeof BriefSchema>;

export interface GeneratedBrief extends GeneratedBriefShape {
  tokensIn: number;
  tokensOut: number;
  model: string;
}

interface Args {
  gap: ScoredGap;
  scrapedCompetitors: ScrapedCompetitor[];
  tenantConfig: AgentConfigMap | null;
}

const SYSTEM_PROMPT = `You generate a content brief targeting a content gap. Produce a clear title,
a 2-3 sentence topic, 3-8 SEO keywords, target audience, tone, and 3-7 H2 outline points.
The result will be reviewed by a human before any pipeline runs.`;

export async function generateBrief(args: Args): Promise<GeneratedBrief> {
  const model = getModelForAgent('research', args.tenantConfig);

  const result = await generateObject({
    model,
    schema: BriefSchema,
    system: SYSTEM_PROMPT,
    prompt: [
      `Content gap: "${args.gap.topic}" (score: ${args.gap.gapScore.toFixed(2)})`,
      `Competitor frequency: ${args.gap.competitorFrequency}`,
      `Existing top-similarity: ${args.gap.topSimilarity.toFixed(2)} (lower means bigger gap)`,
      '',
      'Competitor coverage examples:',
      ...args.scrapedCompetitors.map((c) => `- ${c.url} | ${c.title} | ${c.h1} | ${c.firstParagraph.slice(0, 200)}`),
      '',
      'Generate a brief.',
    ].join('\n'),
  });

  return {
    ...result.object,
    tokensIn: result.usage.promptTokens,
    tokensOut: result.usage.completionTokens,
    model: `${(model as { modelId?: string }).modelId ?? 'unknown'}`,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/strategy/brief-generator.test.ts`

Expected: 1 test PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/strategy/brief-generator.ts packages/agents/src/strategy/brief-generator.test.ts
git commit -m "feat(agents): add brief generator for Strategy Agent"
```

---

## Task 39: Strategy Agent (full scan)

**Files:**
- Create: `packages/agents/src/strategy/strategy-agent.ts`
- Create: `packages/agents/src/strategy/strategy-agent.test.ts`
- Modify: `packages/agents/src/queue/worker.ts` — replace placeholder with real handler

### Context

`runStrategyScan({ payload, tenantId })` ties everything: load tenant, scrape competitor URLs, semantic search per topic, performance proxy from ContentPerformance, score gaps, generate briefs, create them in Payload.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/strategy/strategy-agent.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const scrapeMock = vi.fn();
vi.mock('./scrape', () => ({ scrapeCompetitorUrl: (u: string) => scrapeMock(u) }));

const semanticSearchMock = vi.fn();
vi.mock('../embeddings/search', () => ({ semanticSearch: (a: unknown) => semanticSearchMock(a) }));

const generateBriefMock = vi.fn();
vi.mock('./brief-generator', () => ({ generateBrief: (a: unknown) => generateBriefMock(a) }));

import { runStrategyScan } from './strategy-agent';

function fakePayload() {
  const tenant = {
    id: 'ten-1',
    competitorUrls: [{ url: 'https://comp.com/a' }, { url: 'https://comp.com/b' }],
    agentConfig: null,
  };
  const findByID = vi.fn().mockResolvedValue(tenant);
  const find = vi.fn().mockResolvedValue({ docs: [] });
  const create = vi.fn().mockResolvedValue({ id: 'brief-new' });
  return { payload: { findByID, find, create } as never, create };
}

describe('runStrategyScan', () => {
  it('creates suggested briefs for content gaps', async () => {
    scrapeMock.mockImplementation(async (u: string) => ({
      url: u, title: `Title for ${u}`, h1: `Topic ${u}`, firstParagraph: 'p',
    }));
    semanticSearchMock.mockResolvedValue([{ docId: 'p1', collection: 'posts', score: 0.2, content: 'x' }]);
    generateBriefMock.mockResolvedValue({
      title: 'Generated Brief', topic: 'topic',
      keywords: ['k'], targetAudience: 'a', tone: 'professional',
      outlineH2s: ['h1', 'h2', 'h3'],
      tokensIn: 1, tokensOut: 1, model: 'm',
    });

    const { payload, create } = fakePayload();
    const result = await runStrategyScan({ payload, tenantId: 'ten-1' });
    expect(result.briefsCreated).toBe(2);
    expect(create).toHaveBeenCalledTimes(2);
    const firstCall = create.mock.calls[0][0];
    expect(firstCall.collection).toBe('content-briefs');
    expect(firstCall.data.source).toBe('strategy_agent');
    expect(firstCall.data.status).toBe('suggested');
  });

  it('skips topics that are not gaps', async () => {
    scrapeMock.mockImplementation(async (u: string) => ({
      url: u, title: `Existing topic`, h1: 'h', firstParagraph: 'p',
    }));
    semanticSearchMock.mockResolvedValue([{ docId: 'p1', collection: 'posts', score: 0.95, content: 'x' }]);
    const { payload, create } = fakePayload();
    const result = await runStrategyScan({ payload, tenantId: 'ten-1' });
    expect(result.briefsCreated).toBe(0);
    expect(create).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/strategy/strategy-agent.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/strategy/strategy-agent.ts`**

```typescript
import type { Payload } from 'payload';
import type { AgentConfigMap } from '../providers/types';
import { generateBrief } from './brief-generator';
import { scrapeCompetitorUrl, type ScrapedCompetitor } from './scrape';
import { scoreGaps, type GapInput } from './score';
import { semanticSearch } from '../embeddings/search';

interface RunArgs {
  payload: Payload;
  tenantId: string;
}

export interface StrategyScanResult {
  briefsCreated: number;
  topicsScanned: number;
  gapsFound: number;
}

interface TenantDoc {
  id: string | number;
  competitorUrls?: Array<{ url: string }>;
  agentConfig: AgentConfigMap | null;
}

export async function runStrategyScan(args: RunArgs): Promise<StrategyScanResult> {
  const { payload, tenantId } = args;

  const tenant = (await payload.findByID({
    collection: 'tenants', id: tenantId, depth: 0,
  })) as TenantDoc;

  const urls = (tenant.competitorUrls ?? []).map((c) => c.url);
  if (urls.length === 0) {
    return { briefsCreated: 0, topicsScanned: 0, gapsFound: 0 };
  }

  // 1. Scrape competitors (parallel, gracefully ignore failures)
  const scraped: ScrapedCompetitor[] = (
    await Promise.all(urls.map((u) => scrapeCompetitorUrl(u)))
  ).filter((s): s is ScrapedCompetitor => s !== null);

  // 2. Build candidate topics from scraped data (use h1 || title)
  const topicMap = new Map<string, ScrapedCompetitor[]>();
  for (const s of scraped) {
    const topic = (s.h1 || s.title).trim();
    if (!topic) continue;
    const existing = topicMap.get(topic) ?? [];
    existing.push(s);
    topicMap.set(topic, existing);
  }

  // 3. Get top-similarity per topic
  const gapInputs: GapInput[] = [];
  for (const [topic, sources] of topicMap) {
    const results = await semanticSearch({
      payload, query: topic, tenantId, limit: 1,
    });
    const topSimilarity = results[0]?.score ?? 0;
    gapInputs.push({
      topic,
      topSimilarity,
      competitorFrequency: sources.length,
      performanceProxy: 0,  // performance integration kept simple here; future: query content_performance
    });
  }

  // 4. Score and pick top gaps
  const gaps = scoreGaps({ topics: gapInputs });

  // 5. Generate briefs and create them
  let briefsCreated = 0;
  for (const gap of gaps) {
    const sources = topicMap.get(gap.topic) ?? [];
    const generated = await generateBrief({
      gap,
      scrapedCompetitors: sources,
      tenantConfig: tenant.agentConfig,
    });

    await payload.create({
      collection: 'content-briefs',
      data: {
        title: generated.title,
        topic: generated.topic,
        targetCollection: 'posts',
        keywords: generated.keywords.map((keyword) => ({ keyword })),
        targetAudience: generated.targetAudience,
        tone: generated.tone,
        outline: outlineToLexical(generated.outlineH2s),
        status: 'suggested',
        source: 'strategy_agent',
        performanceContext: {
          gapScore: gap.gapScore,
          topSimilarity: gap.topSimilarity,
          competitorFrequency: gap.competitorFrequency,
          sources: sources.map((s) => s.url),
        },
        tenant: tenantId,
      } as never,
    });
    briefsCreated++;
  }

  return {
    briefsCreated,
    topicsScanned: topicMap.size,
    gapsFound: gaps.length,
  };
}

function outlineToLexical(h2s: string[]): unknown {
  return {
    root: {
      type: 'root', version: 1, format: '', indent: 0, direction: 'ltr',
      children: h2s.map((text) => ({
        type: 'heading', tag: 'h2', version: 1, format: '', indent: 0, direction: 'ltr',
        children: [{ type: 'text', version: 1, format: 0, detail: 0, mode: 'normal', style: '', text }],
      })),
    },
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/strategy/strategy-agent.test.ts`

Expected: 2 tests PASS.

- [ ] **Step 5: Update worker.ts to use the real strategy-scan handler**

Modify `packages/agents/src/queue/worker.ts`:

Replace the strategy-scan placeholder block:

```typescript
  // 5. Strategy scan — placeholder; real implementation in Task 36
  await boss.work(JOB_TYPES.STRATEGY_SCAN, async (_job) => {
    payload.logger?.info?.('strategy-scan stub — implemented in Task 36');
  });
```

with:

```typescript
  // 5. Strategy scan
  await boss.work(JOB_TYPES.STRATEGY_SCAN, async (job) => {
    const { runStrategyScan } = await import('../strategy/strategy-agent');
    const data = PAYLOAD_SCHEMAS[JOB_TYPES.STRATEGY_SCAN].parse(job.data);
    await runStrategyScan({ payload, tenantId: data.tenantId });
  });
```

Also update `packages/agents/src/queue/tick.ts` to add a strategy-scan branch matching the same pattern (fetch + complete/fail).

In tick.ts, before the `counts.total = ...` line add:

```typescript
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
```

Also update the `total` calculation to include `counts.strategyScan` (already present in the type).

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test`

Expected: all tests PASS.

- [ ] **Step 6: Commit Strategy Agent**

```bash
git add packages/agents/src/strategy/strategy-agent.ts packages/agents/src/strategy/strategy-agent.test.ts
git commit -m "feat(agents): add Strategy Agent runStrategyScan with semantic search + gap scoring"
```

- [ ] **Step 7: Commit worker wiring**

```bash
git add packages/agents/src/queue/worker.ts packages/agents/src/queue/tick.ts
git commit -m "feat(agents): wire strategy-scan handler into worker and tick mode"
```

---

## Task 40: Strategy schedules

**Files:**
- Create: `packages/agents/src/queue/schedules.ts`
- Create: `packages/agents/src/queue/schedules.test.ts`
- Modify: `packages/agents/src/queue/worker.ts` — call `registerSchedules()` in `startWorker()`

### Context

For each tenant with `dailyStrategyScan: true`, register a pg-boss schedule using their `strategyScanCron`. Run on `startWorker` boot.

- [ ] **Step 1: Write the failing test**

Create `packages/agents/src/queue/schedules.test.ts`:

```typescript
import { describe, expect, it, vi } from 'vitest';

const scheduleMock = vi.fn().mockResolvedValue(undefined);
const unscheduleMock = vi.fn().mockResolvedValue(undefined);

vi.mock('./client', () => ({
  createQueueClient: vi.fn(async () => ({
    schedule: scheduleMock,
    unschedule: unscheduleMock,
  })),
}));

import { registerSchedules } from './schedules';

function fakePayload(tenants: Array<{ id: string; dailyStrategyScan: boolean; strategyScanCron: string }>) {
  const find = vi.fn().mockResolvedValue({ docs: tenants });
  return { payload: { find } as never };
}

describe('registerSchedules', () => {
  it('schedules strategy-scan for tenants with dailyStrategyScan=true', async () => {
    scheduleMock.mockClear();
    const { payload } = fakePayload([
      { id: 't1', dailyStrategyScan: true,  strategyScanCron: '0 6 * * *' },
      { id: 't2', dailyStrategyScan: false, strategyScanCron: '0 6 * * *' },
      { id: 't3', dailyStrategyScan: true,  strategyScanCron: '0 12 * * 1' },
    ]);
    await registerSchedules({ payload, connectionString: 'postgres://x' });
    expect(scheduleMock).toHaveBeenCalledTimes(2);
    expect(scheduleMock).toHaveBeenCalledWith(
      'strategy-scan',
      '0 6 * * *',
      { tenantId: 't1' },
      expect.objectContaining({ tz: 'UTC' }),
    );
    expect(scheduleMock).toHaveBeenCalledWith(
      'strategy-scan',
      '0 12 * * 1',
      { tenantId: 't3' },
      expect.objectContaining({ tz: 'UTC' }),
    );
  });
});
```

- [ ] **Step 2: Run test (FAIL)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/schedules.test.ts`

Expected: FAIL.

- [ ] **Step 3: Implement `packages/agents/src/queue/schedules.ts`**

```typescript
import type { Payload } from 'payload';
import { createQueueClient } from './client';
import { JOB_TYPES } from './jobs';

interface Args {
  payload: Payload;
  connectionString?: string;
}

interface TenantDoc {
  id: string | number;
  dailyStrategyScan?: boolean;
  strategyScanCron?: string;
}

export async function registerSchedules(args: Args): Promise<number> {
  const cs = args.connectionString ?? process.env.DATABASE_URI;
  if (!cs) return 0;
  const boss = await createQueueClient({ connectionString: cs });

  const tenants = await args.payload.find({
    collection: 'tenants',
    limit: 1000,
    depth: 0,
  });

  let scheduled = 0;
  for (const t of (tenants.docs as TenantDoc[])) {
    if (!t.dailyStrategyScan) continue;
    const cron = t.strategyScanCron ?? '0 6 * * *';
    await (boss as never as {
      schedule: (q: string, cron: string, data: object, opts: object) => Promise<void>;
    }).schedule(
      JOB_TYPES.STRATEGY_SCAN,
      cron,
      { tenantId: String(t.id) },
      { tz: 'UTC' },
    );
    scheduled++;
  }
  return scheduled;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test src/queue/schedules.test.ts`

Expected: 1 test PASS.

- [ ] **Step 5: Wire registerSchedules into startWorker**

Modify `packages/agents/src/queue/worker.ts` — after the strategy-scan handler registration, add:

```typescript
  // Register per-tenant schedules
  await import('./schedules').then(({ registerSchedules }) =>
    registerSchedules({ payload, connectionString }),
  );
```

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test`

Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/agents/src/queue/schedules.ts packages/agents/src/queue/schedules.test.ts packages/agents/src/queue/worker.ts
git commit -m "feat(agents): register per-tenant strategy-scan cron schedules at worker boot"
```

---

## Task 41: Public package barrel + types export

**Files:**
- Modify: `packages/agents/src/index.ts`
- Modify: `packages/agents/src/types.ts`

### Context

Expose the public API: `startWorker`, `runTick`, triggers, `indexDocument`, `semanticSearch`, types. This is what `apps/cms` and the API routes import.

- [ ] **Step 1: Update `packages/agents/src/types.ts`**

```typescript
export type {
  AgentName,
  AgentModelConfig,
  AgentConfigMap,
  ProviderName,
} from './providers/types';

export type { AgentJobStep } from './pipelines/step-recorder';
export type { ContentPipelineResult } from './pipelines/content-pipeline';
export type { RepurposePipelineResult } from './pipelines/repurpose-pipeline';
export type { TranslatePipelineResult } from './pipelines/translate-pipeline';
export type { StrategyScanResult } from './strategy/strategy-agent';
export type { TickResult } from './queue/tick';
```

- [ ] **Step 2: Update `packages/agents/src/index.ts`**

```typescript
export const PHASE_3_VERSION = '0.0.0';

// Worker / queue
export { startWorker } from './queue/worker';
export type { StartWorkerOptions } from './queue/worker';
export { runTick } from './queue/tick';
export { JOB_TYPES } from './queue/jobs';

// Triggers
export {
  triggerContentPipeline,
  triggerRepurposePipeline,
  triggerTranslatePipeline,
} from './triggers';

// Embeddings
export { indexDocument } from './embeddings/index-document';
export { semanticSearch } from './embeddings/search';
export { generateEmbedding, EMBEDDING_DIMENSIONS } from './embeddings/generate';
export { extractTextFromLexical } from './embeddings/extract-text';

// Strategy
export { runStrategyScan } from './strategy/strategy-agent';
export { registerSchedules } from './queue/schedules';

// Provider config (used by tests + admin UI validation)
export {
  resolveAgentConfig,
  getModelForAgent,
  HARDCODED_DEFAULTS,
  AGENT_NAMES,
} from './providers';

// Public types
export type {
  AgentName,
  AgentModelConfig,
  AgentConfigMap,
  ProviderName,
  AgentJobStep,
  ContentPipelineResult,
  RepurposePipelineResult,
  TranslatePipelineResult,
  StrategyScanResult,
  TickResult,
} from './types';
```

- [ ] **Step 3: Update `packages/agents/src/index.test.ts`**

Replace the existing test with a richer barrel test:

```typescript
import { describe, expect, it } from 'vitest';
import * as agents from './index';

describe('@prism/agents barrel', () => {
  it('exports the worker + tick API', () => {
    expect(typeof agents.startWorker).toBe('function');
    expect(typeof agents.runTick).toBe('function');
    expect(agents.JOB_TYPES).toBeDefined();
  });

  it('exports trigger functions', () => {
    expect(typeof agents.triggerContentPipeline).toBe('function');
    expect(typeof agents.triggerRepurposePipeline).toBe('function');
    expect(typeof agents.triggerTranslatePipeline).toBe('function');
  });

  it('exports embeddings + strategy', () => {
    expect(typeof agents.indexDocument).toBe('function');
    expect(typeof agents.semanticSearch).toBe('function');
    expect(typeof agents.runStrategyScan).toBe('function');
  });
});
```

- [ ] **Step 4: Run all agent tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents test`

Expected: all PASS.

Run typecheck:

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/agents typecheck`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/agents/src/index.ts packages/agents/src/types.ts packages/agents/src/index.test.ts
git commit -m "feat(agents): expose public package surface (workers, triggers, embeddings, strategy, types)"
```

---

## Task 42: Hook embed-document into publish webhook (Phase 2)

**Files:**
- Modify: `packages/collections/src/hooks/webhook-dispatcher.ts`
- Modify: `packages/collections/src/hooks/webhook-dispatcher.test.ts`

### Context

After the publish webhook fires, also queue an `embed-document` job (or run embedding inline in tick mode). This is the integration point with Phase 2.

- [ ] **Step 1: Read existing webhook-dispatcher to understand structure**

Run: `cat /Users/abhishek/prism/packages/collections/src/hooks/webhook-dispatcher.ts | head -60`

- [ ] **Step 2: Add embed-document queueing**

Modify `packages/collections/src/hooks/webhook-dispatcher.ts` — append after the `webhookSecret` HMAC dispatch, inside the `if (statusJustTransitionedToPublished)` block:

```typescript
      // Phase 3: Queue an embed-document job for semantic search indexing.
      // The agents package isn't directly imported here to keep the collections
      // package free of @prism/agents — instead we use the same DATABASE_URI to
      // talk to pg-boss directly via dynamic import. Skip silently if pg-boss
      // is unavailable (e.g. tests, or when AGENT_WORKER_MODE=disabled).
      const tenantField = (doc as { tenant?: { id?: string | number } | string | number }).tenant;
      const tenantId =
        typeof tenantField === 'object' && tenantField !== null
          ? String(tenantField.id ?? '')
          : String(tenantField ?? '');

      if (tenantId && process.env.AGENT_WORKER_MODE !== 'disabled') {
        try {
          const { triggerEmbedJob } = await import('@prism/agents/queue/triggers');
          await triggerEmbedJob({
            docId: String(doc.id),
            collection: collectionSlug,
            tenantId,
          });
        } catch (err) {
          req.payload?.logger?.warn?.({
            err,
            msg: 'Failed to queue embed-document job (non-fatal)',
          });
        }
      }
```

- [ ] **Step 3: Add the helper export `triggerEmbedJob`**

Create `packages/agents/src/queue/triggers.ts`:

```typescript
import { createQueueClient } from './client';
import { JOB_TYPES, type EmbedDocumentPayload } from './jobs';

export async function triggerEmbedJob(data: EmbedDocumentPayload): Promise<void> {
  const cs = process.env.DATABASE_URI;
  if (!cs) return;
  if (process.env.AGENT_WORKER_MODE === 'tick') {
    // Inline mode for tick deployments: skip the queue, run synchronously
    const { handleEmbedDocument } = await import('./handlers/embed-document');
    const { getPayload } = await import('payload');
    const config = await import('@payload-config');
    const payload = await getPayload({ config: config.default });
    await handleEmbedDocument({ payload, data });
    return;
  }
  const boss = await createQueueClient({ connectionString: cs });
  await boss.send(JOB_TYPES.EMBED_DOCUMENT, data);
}
```

Add to package.json exports:

```json
{
  "exports": {
    ".": "./src/index.ts",
    "./queue/triggers": "./src/queue/triggers.ts"
  }
}
```

- [ ] **Step 4: Test the hook still works**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/collections test src/hooks/webhook-dispatcher.test.ts`

Expected: existing tests still PASS (the new code is wrapped in a try/catch and skipped when pg-boss is unavailable).

- [ ] **Step 5: Commit**

```bash
git add packages/collections/src/hooks/webhook-dispatcher.ts packages/agents/src/queue/triggers.ts packages/agents/package.json
git commit -m "feat(integration): queue embed-document job from publish webhook (Phase 2 ↔ Phase 3 bridge)"
```

---

## Task 43: Wire @prism/agents into apps/cms

**Files:**
- Modify: `apps/cms/package.json` — add workspace dep
- Modify: `apps/cms/src/payload.config.ts` — onInit hook

### Context

Add the workspace dependency. Use `payload.onInit` to start the worker in daemon mode (or skip in tick mode).

- [ ] **Step 1: Add dep**

Modify `apps/cms/package.json` dependencies:

```json
{
  "dependencies": {
    "@prism/agents": "workspace:*",
    ...existing
  }
}
```

Run: `cd /Users/abhishek/prism && pnpm install`

- [ ] **Step 2: Commit dep**

```bash
git add apps/cms/package.json pnpm-lock.yaml
git commit -m "chore(cms): add @prism/agents workspace dependency"
```

- [ ] **Step 3: Add onInit hook**

Modify `apps/cms/src/payload.config.ts` — add this near the bottom of `buildConfig({...})`, before the closing `})`:

```typescript
  onInit: async (payload) => {
    if (process.env.AGENT_WORKER_MODE === 'daemon') {
      const { startWorker } = await import('@prism/agents');
      await startWorker(payload);
      payload.logger?.info?.('Phase 3 agent worker started in daemon mode');
    }
  },
```

- [ ] **Step 4: Smoke check the CMS still boots**

Run: `cd /Users/abhishek/prism/apps/cms && pnpm typecheck`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/cms/src/payload.config.ts
git commit -m "feat(cms): boot agent worker via onInit hook in daemon mode"
```

---

## Task 44: API route — `/api/agents/content/trigger`

**Files:**
- Create: `apps/cms/src/app/api/_lib/auth.ts` — shared agent route auth
- Create: `apps/cms/src/app/api/agents/content/trigger/route.ts`
- Modify: `apps/cms/src/middleware.ts` — admit `/api/agents/*`, `/api/analytics-webhook`

### Context

Trigger routes accept POST with JSON body, verify the request via `prag_*` agentApiKey OR a logged-in admin cookie, then call the trigger function.

- [ ] **Step 1: Create the shared auth helper**

Create `apps/cms/src/app/api/_lib/auth.ts`:

```typescript
import { headers } from 'next/headers';
import type { Payload } from 'payload';
import { getPayload } from 'payload';
import config from '@payload-config';

export interface AuthContext {
  payload: Payload;
  user: { id: string | number; role: string } | null;
  tenantId: string | null;
  // The agent key matched a tenant — its ID is here, otherwise null
  agentTenantId: string | null;
}

export async function authenticateAgentRoute(): Promise<AuthContext> {
  const payload = await getPayload({ config });
  const h = await headers();
  const apiKey = h.get('x-prism-api-key') ?? h.get('authorization')?.replace(/^Bearer\s+/i, '') ?? null;

  let agentTenantId: string | null = null;
  if (apiKey?.startsWith('prag_')) {
    const { docs } = await payload.find({
      collection: 'tenants',
      where: { agentApiKey: { equals: apiKey } },
      limit: 1,
      depth: 0,
    });
    const t = docs[0] as { id?: string | number } | undefined;
    if (t?.id) agentTenantId = String(t.id);
  }

  // Cookie-authed admin path
  let user: AuthContext['user'] = null;
  // Payload exposes auth via request — for App Router we read the cookie
  const cookieToken = h.get('cookie')?.split(';').find((c) => c.trim().startsWith('prism-token='));
  if (cookieToken) {
    try {
      const auth = await payload.auth({ headers: h as never });
      if (auth.user) {
        user = {
          id: (auth.user as { id: string | number }).id,
          role: (auth.user as { role: string }).role,
        };
      }
    } catch {
      // ignore
    }
  }

  const tenantId = h.get('x-prism-tenant') ?? agentTenantId;
  return { payload, user, tenantId, agentTenantId };
}

export function isAuthorized(ctx: AuthContext): boolean {
  return Boolean(ctx.agentTenantId || ctx.user);
}
```

- [ ] **Step 2: Create `apps/cms/src/app/api/agents/content/trigger/route.ts`**

```typescript
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { triggerContentPipeline } from '@prism/agents';
import { authenticateAgentRoute, isAuthorized } from '../../../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({ briefId: z.string() });

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid body', details: parsed.error.format() }, { status: 400 });
  }

  try {
    const jobId = await triggerContentPipeline({
      payload: ctx.payload,
      briefId: parsed.data.briefId,
    });
    return NextResponse.json({ jobId }, { status: 202 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error';
    if (message.includes('approved')) {
      return NextResponse.json({ error: message }, { status: 409 });
    }
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
```

- [ ] **Step 3: Update middleware to admit `/api/agents/*` and `/api/analytics-webhook`**

Modify `apps/cms/src/middleware.ts` — append the new collection paths to the API-key gate matcher (keep existing rules).

If the matcher uses an array, append:
```
'/api/agents/:path*',
'/api/analytics-webhook',
```

- [ ] **Step 4: Smoke test**

Run: `cd /Users/abhishek/prism && pnpm typecheck`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/cms/src/app/api/_lib/auth.ts apps/cms/src/app/api/agents/content/trigger/route.ts apps/cms/src/middleware.ts
git commit -m "feat(cms): add /api/agents/content/trigger route + shared agent auth helper"
```

---

## Task 45: API routes — repurpose, translate, jobs, strategy scan, tick

**Files:**
- Create: `apps/cms/src/app/api/agents/repurpose/trigger/route.ts`
- Create: `apps/cms/src/app/api/agents/translate/trigger/route.ts`
- Create: `apps/cms/src/app/api/agents/jobs/[id]/route.ts`
- Create: `apps/cms/src/app/api/agents/strategy/scan/route.ts`
- Create: `apps/cms/src/app/api/agents/tick/route.ts`

### Context

Five thin route handlers using the same auth pattern. Each follows the same shape — single commit per file for granular history.

- [ ] **Step 1: Create `repurpose/trigger/route.ts`**

```typescript
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { triggerRepurposePipeline } from '@prism/agents';
import { authenticateAgentRoute, isAuthorized } from '../../../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({ postId: z.string() });

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid body' }, { status: 400 });
  }
  try {
    const jobId = await triggerRepurposePipeline({
      payload: ctx.payload, postId: parsed.data.postId,
    });
    return NextResponse.json({ jobId }, { status: 202 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'error' }, { status: 500 });
  }
}
```

- [ ] **Step 2: Commit repurpose route**

```bash
git add apps/cms/src/app/api/agents/repurpose/trigger/route.ts
git commit -m "feat(cms): add /api/agents/repurpose/trigger route"
```

- [ ] **Step 3: Create `translate/trigger/route.ts`**

```typescript
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { triggerTranslatePipeline } from '@prism/agents';
import { authenticateAgentRoute, isAuthorized } from '../../../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({
  postId: z.string(),
  languages: z.array(z.string()).optional(),
});

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid body' }, { status: 400 });
  }
  try {
    const jobId = await triggerTranslatePipeline({
      payload: ctx.payload,
      postId: parsed.data.postId,
      languages: parsed.data.languages,
    });
    return NextResponse.json({ jobId }, { status: 202 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'error' }, { status: 500 });
  }
}
```

- [ ] **Step 4: Commit translate route**

```bash
git add apps/cms/src/app/api/agents/translate/trigger/route.ts
git commit -m "feat(cms): add /api/agents/translate/trigger route"
```

- [ ] **Step 5: Create `jobs/[id]/route.ts`**

```typescript
import { NextResponse } from 'next/server';
import { authenticateAgentRoute, isAuthorized } from '../../../_lib/auth';

export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const auth = await authenticateAgentRoute();
  if (!isAuthorized(auth)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    const job = await auth.payload.findByID({
      collection: 'agent-jobs', id, depth: 1,
    });
    return NextResponse.json(job);
  } catch {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
}
```

- [ ] **Step 6: Commit jobs route**

```bash
git add apps/cms/src/app/api/agents/jobs/
git commit -m "feat(cms): add /api/agents/jobs/[id] read route for progress polling"
```

- [ ] **Step 7: Create `strategy/scan/route.ts`**

```typescript
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createQueueClient, JOB_TYPES } from '@prism/agents';
import { authenticateAgentRoute, isAuthorized } from '../../../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({ tenantId: z.string().optional() });

// Re-export createQueueClient via @prism/agents for this route
export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const parsed = Body.safeParse(await request.json().catch(() => ({})));
  const tenantId = parsed.success ? parsed.data.tenantId ?? ctx.tenantId : ctx.tenantId;
  if (!tenantId) {
    return NextResponse.json({ error: 'tenantId required' }, { status: 400 });
  }
  try {
    const cs = process.env.DATABASE_URI;
    if (!cs) throw new Error('DATABASE_URI not set');
    const boss = await createQueueClient({ connectionString: cs });
    const id = await boss.send(JOB_TYPES.STRATEGY_SCAN, { tenantId });
    return NextResponse.json({ jobId: id }, { status: 202 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'error' }, { status: 500 });
  }
}
```

Note: this requires exporting `createQueueClient` from `@prism/agents`. Add to `packages/agents/src/index.ts`:

```typescript
export { createQueueClient } from './queue/client';
```

- [ ] **Step 8: Commit strategy scan route**

```bash
git add apps/cms/src/app/api/agents/strategy/ packages/agents/src/index.ts
git commit -m "feat(cms): add /api/agents/strategy/scan on-demand trigger route"
```

- [ ] **Step 9: Create `tick/route.ts`**

```typescript
import { NextResponse } from 'next/server';
import { runTick } from '@prism/agents';
import { authenticateAgentRoute, isAuthorized } from '../../_lib/auth';

export const runtime = 'nodejs';
export const maxDuration = 300;

export async function POST(): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  try {
    const counts = await runTick({ payload: ctx.payload });
    return NextResponse.json(counts);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'error' }, { status: 500 });
  }
}
```

- [ ] **Step 10: Commit tick route**

```bash
git add apps/cms/src/app/api/agents/tick/
git commit -m "feat(cms): add /api/agents/tick worker-tick endpoint for cron-based execution"
```

---

## Task 46: API route — `/api/analytics-webhook`

**Files:**
- Create: `apps/cms/src/app/api/analytics-webhook/route.ts`

### Context

Receives flexible analytics body, validates with zod, upserts a ContentPerformance row.

- [ ] **Step 1: Create `apps/cms/src/app/api/analytics-webhook/route.ts`**

```typescript
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateAgentRoute, isAuthorized } from '../_lib/auth';

export const runtime = 'nodejs';

const Body = z.object({
  postId:         z.union([z.string(), z.number()]),
  measuredAt:     z.string().datetime(),
  source:         z.string().default('unknown'),
  pageViews:      z.number().int().nonnegative().optional(),
  uniqueVisitors: z.number().int().nonnegative().optional(),
  avgTimeOnPage:  z.number().nonnegative().optional(),
  bounceRate:     z.number().min(0).max(100).optional(),
  conversions:    z.number().int().nonnegative().optional(),
});

export async function POST(request: Request): Promise<NextResponse> {
  const ctx = await authenticateAgentRoute();
  if (!isAuthorized(ctx) || !ctx.agentTenantId) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid body', details: parsed.error.format() }, { status: 400 });
  }

  const data = parsed.data;

  // Look up existing row (upsert keyed on post + source + measuredAt)
  const { docs } = await ctx.payload.find({
    collection: 'content-performance',
    where: {
      and: [
        { post:       { equals: data.postId } },
        { source:     { equals: data.source } },
        { measuredAt: { equals: data.measuredAt } },
      ],
    },
    limit: 1,
    depth: 0,
  });

  const fields = {
    post: data.postId,
    source: data.source,
    pageViews: data.pageViews,
    uniqueVisitors: data.uniqueVisitors,
    avgTimeOnPage: data.avgTimeOnPage,
    bounceRate: data.bounceRate,
    conversions: data.conversions,
    measuredAt: data.measuredAt,
    tenant: ctx.agentTenantId,
  };

  if (docs.length > 0) {
    await ctx.payload.update({
      collection: 'content-performance',
      id: (docs[0] as { id: string | number }).id,
      data: fields as never,
    });
  } else {
    await ctx.payload.create({
      collection: 'content-performance',
      data: fields as never,
    });
  }

  return NextResponse.json({ ok: true });
}
```

- [ ] **Step 2: Smoke-typecheck**

Run: `cd /Users/abhishek/prism && pnpm typecheck`

Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add apps/cms/src/app/api/analytics-webhook/
git commit -m "feat(cms): add /api/analytics-webhook for flexible per-post performance ingestion"
```

---

## Task 47: Vercel cron config

**Files:**
- Modify: `apps/cms/vercel.json`

### Context

Add a cron job that hits `/api/agents/tick` every minute. The tick handler is idempotent — if there's no work, it returns zero-count immediately.

- [ ] **Step 1: Read existing vercel.json**

Run: `cat /Users/abhishek/prism/apps/cms/vercel.json`

- [ ] **Step 2: Add `crons` array**

Modify `apps/cms/vercel.json` (merge with existing keys):

```json
{
  "crons": [
    { "path": "/api/agents/tick", "schedule": "* * * * *" }
  ]
}
```

If the file already has other top-level keys (functions, headers, etc.), keep them and just add `"crons"`.

- [ ] **Step 3: Commit**

```bash
git add apps/cms/vercel.json
git commit -m "feat(cms): add Vercel cron hitting /api/agents/tick every minute"
```

---

## Task 48: Admin UI — ContentBrief "Run Pipeline" button

**Files:**
- Create: `apps/cms/src/components/admin/ContentBriefRunButton.tsx`
- Modify: `packages/collections/src/content-briefs.ts` — wire `admin.components.beforeFields`

### Context

A small client component that POSTs to `/api/agents/content/trigger` and shows a toast. Visible only when `status === 'approved'`.

- [ ] **Step 1: Add SWR dep to apps/cms**

Modify `apps/cms/package.json` dependencies:

```json
{
  "dependencies": {
    "swr": "^2.2.0",
    ...existing
  }
}
```

Run: `cd /Users/abhishek/prism && pnpm install`

- [ ] **Step 2: Commit dep**

```bash
git add apps/cms/package.json pnpm-lock.yaml
git commit -m "chore(cms): add swr for admin UI live polling"
```

- [ ] **Step 3: Create the button component**

Create `apps/cms/src/components/admin/ContentBriefRunButton.tsx`:

```typescript
'use client';

import { useState } from 'react';
import { useDocumentInfo } from '@payloadcms/ui';

export default function ContentBriefRunButton(): JSX.Element | null {
  const { id, savedDocumentData } = useDocumentInfo();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const status = (savedDocumentData as { status?: string } | null)?.status;
  if (!id || status !== 'approved') return null;

  const onClick = async (): Promise<void> => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/agents/content/trigger', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ briefId: String(id) }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      const json = (await res.json()) as { jobId: string };
      setMessage(`Pipeline queued — job id ${json.jobId}`);
    } catch (err) {
      setMessage(`Error: ${err instanceof Error ? err.message : 'unknown'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ margin: '1rem 0', padding: '1rem', background: '#f5f5ff', borderRadius: 6 }}>
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        style={{
          padding: '0.6rem 1.2rem', background: '#6366f1', color: 'white',
          border: 'none', borderRadius: 4, cursor: loading ? 'wait' : 'pointer',
        }}
      >
        {loading ? 'Queueing…' : '▶ Run Content Pipeline'}
      </button>
      {message && <p style={{ marginTop: 8, fontSize: 13, color: '#444' }}>{message}</p>}
    </div>
  );
}
```

- [ ] **Step 4: Wire the component into the ContentBriefs collection**

Modify `packages/collections/src/content-briefs.ts` — add `admin.components.beforeFields`:

```typescript
admin: {
  useAsTitle: 'title',
  defaultColumns: ['title', 'status', 'source', 'targetCollection', 'updatedAt'],
  description: 'AI content pipeline briefs — manual or strategy-suggested.',
  components: {
    beforeFields: [
      '/components/admin/ContentBriefRunButton',
    ],
  },
},
```

The string is a Payload import map path resolved by `apps/cms`.

- [ ] **Step 5: Regenerate import map**

Run: `cd /Users/abhishek/prism/apps/cms && pnpm generate:importmap`

Expected: importMap.js updated.

- [ ] **Step 6: Commit**

```bash
git add packages/collections/src/content-briefs.ts apps/cms/src/components/admin/ContentBriefRunButton.tsx apps/cms/src/app
git commit -m "feat(admin-ui): add Run Pipeline button on approved ContentBriefs"
```

---

## Task 49: Admin UI — AgentJob progress timeline

**Files:**
- Create: `apps/cms/src/components/admin/AgentJobTimeline.tsx`
- Modify: `packages/collections/src/agent-jobs.ts` — wire as `beforeFields`

### Context

Polls `/api/agents/jobs/[id]` every 3s while `status === 'running'`, renders the steps[] as a vertical timeline.

- [ ] **Step 1: Create the timeline component**

Create `apps/cms/src/components/admin/AgentJobTimeline.tsx`:

```typescript
'use client';

import { useDocumentInfo } from '@payloadcms/ui';
import useSWR from 'swr';

interface Step {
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

interface Job {
  id: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  pipeline: 'content' | 'repurpose' | 'translate';
  steps?: Step[];
  resultId?: string;
  resultCollection?: string;
  errorMessage?: string;
}

const fetcher = (url: string): Promise<Job> => fetch(url).then((r) => r.json() as Promise<Job>);

const STATUS_COLOR: Record<Step['status'], string> = {
  pending: '#94a3b8',
  running: '#3b82f6',
  done:    '#22c55e',
  failed:  '#ef4444',
  skipped: '#a78bfa',
};

export default function AgentJobTimeline(): JSX.Element | null {
  const { id } = useDocumentInfo();
  const { data, error } = useSWR<Job>(id ? `/api/agents/jobs/${String(id)}` : null, fetcher, {
    refreshInterval: (latest) => (latest?.status === 'running' || latest?.status === 'queued') ? 3000 : 0,
  });

  if (!id) return null;
  if (error) return <p style={{ color: '#ef4444' }}>Error loading job: {String(error)}</p>;
  if (!data) return <p>Loading…</p>;

  return (
    <div style={{ margin: '1rem 0', padding: '1rem', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 6 }}>
      <h3 style={{ margin: 0 }}>{data.pipeline} pipeline — {data.status}</h3>
      {data.errorMessage && <p style={{ color: '#ef4444' }}>Error: {data.errorMessage}</p>}
      <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: 12 }}>
        {(data.steps ?? []).map((step, idx) => (
          <li key={`${step.agent}-${idx}`} style={{ display: 'flex', gap: 12, padding: '8px 0', borderTop: '1px solid #f3f4f6' }}>
            <span style={{
              display: 'inline-block', width: 12, height: 12, borderRadius: 6,
              background: STATUS_COLOR[step.status], marginTop: 4,
            }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{step.agent} <span style={{ fontSize: 11, color: '#6b7280' }}>({step.status}{step.model ? ` · ${step.model}` : ''})</span></div>
              {step.outputPreview && <div style={{ fontSize: 12, color: '#374151', marginTop: 4, whiteSpace: 'pre-wrap' }}>{step.outputPreview}</div>}
              {step.error && <div style={{ fontSize: 12, color: '#ef4444', marginTop: 4 }}>{step.error}</div>}
              {(step.tokensIn || step.tokensOut) && (
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                  tokens: in {step.tokensIn ?? 0}, out {step.tokensOut ?? 0}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {data.resultId && (
        <p style={{ marginTop: 12, fontSize: 13 }}>
          ✓ Result: <code>{data.resultCollection}/{data.resultId}</code>
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Wire the component**

Modify `packages/collections/src/agent-jobs.ts` admin block:

```typescript
admin: {
  useAsTitle: 'id',
  defaultColumns: ['pipeline', 'status', 'startedAt', 'completedAt'],
  description: 'Audit trail for every agent pipeline run.',
  components: {
    beforeFields: [
      '/components/admin/AgentJobTimeline',
    ],
  },
},
```

- [ ] **Step 3: Regenerate import map**

Run: `cd /Users/abhishek/prism/apps/cms && pnpm generate:importmap`

- [ ] **Step 4: Commit**

```bash
git add apps/cms/src/components/admin/AgentJobTimeline.tsx packages/collections/src/agent-jobs.ts apps/cms/src/app
git commit -m "feat(admin-ui): add AgentJobs progress timeline with SWR-based live polling"
```

---

## Task 50: Admin UI — Posts repurpose / translate buttons

**Files:**
- Create: `apps/cms/src/components/admin/PostRepurposeTranslateActions.tsx`
- Modify: `packages/collections/src/posts.ts` — wire as `beforeFields`

### Context

Two buttons on the Edit view of published Posts: "Repurpose" and "Translate". Each POSTs to the corresponding trigger route and shows a toast.

- [ ] **Step 1: Create the component**

Create `apps/cms/src/components/admin/PostRepurposeTranslateActions.tsx`:

```typescript
'use client';

import { useState } from 'react';
import { useDocumentInfo } from '@payloadcms/ui';

export default function PostRepurposeTranslateActions(): JSX.Element | null {
  const { id, savedDocumentData } = useDocumentInfo();
  const [loading, setLoading] = useState<'repurpose' | 'translate' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const status = (savedDocumentData as { _status?: string } | null)?._status;
  if (!id || status !== 'published') return null;

  const trigger = async (kind: 'repurpose' | 'translate'): Promise<void> => {
    setLoading(kind);
    setMessage(null);
    try {
      const res = await fetch(`/api/agents/${kind}/trigger`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ postId: String(id) }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      const json = (await res.json()) as { jobId: string };
      setMessage(`${kind} queued — job ${json.jobId}`);
    } catch (err) {
      setMessage(`Error: ${err instanceof Error ? err.message : 'unknown'}`);
    } finally {
      setLoading(null);
    }
  };

  const btnStyle = {
    padding: '0.5rem 1rem', borderRadius: 4, border: 'none',
    cursor: 'pointer', color: 'white', fontSize: 13, marginRight: 8,
  };

  return (
    <div style={{ margin: '0.75rem 0', padding: '0.75rem', background: '#f5f5ff', borderRadius: 6 }}>
      <button
        type="button"
        onClick={() => void trigger('repurpose')}
        disabled={loading !== null}
        style={{ ...btnStyle, background: '#6366f1' }}
      >
        {loading === 'repurpose' ? 'Queueing…' : '↻ Repurpose'}
      </button>
      <button
        type="button"
        onClick={() => void trigger('translate')}
        disabled={loading !== null}
        style={{ ...btnStyle, background: '#0ea5e9' }}
      >
        {loading === 'translate' ? 'Queueing…' : '🌐 Translate'}
      </button>
      {message && <p style={{ marginTop: 6, fontSize: 12, color: '#444' }}>{message}</p>}
    </div>
  );
}
```

- [ ] **Step 2: Wire onto Posts admin via the content-collection factory**

Modify `packages/collections/src/posts.ts` — add `components.beforeFields` to the admin block (the content-collection factory accepts custom admin overrides; if Posts uses the factory, pass through `admin.components`).

If Posts is constructed via `defineContentCollection`, find that call and add to its `admin` argument:

```typescript
admin: {
  // ... existing
  components: {
    beforeFields: [
      '/components/admin/PostRepurposeTranslateActions',
    ],
  },
},
```

- [ ] **Step 3: Regenerate import map**

Run: `cd /Users/abhishek/prism/apps/cms && pnpm generate:importmap`

- [ ] **Step 4: Commit**

```bash
git add apps/cms/src/components/admin/PostRepurposeTranslateActions.tsx packages/collections/src/posts.ts apps/cms/src/app
git commit -m "feat(admin-ui): add Repurpose + Translate action buttons on published Posts"
```

---

## Task 51: SDK — `@prism/core` agents accessor

**Files:**
- Modify: `packages/core/src/types.ts` — add Phase 3 types
- Modify: `packages/core/src/client.ts` — add `agents` resource
- Modify: `packages/core/src/index.ts` — export new types

### Context

External consumers (sites, the strategy/dashboard apps) need typed access to the agents API: trigger pipelines, poll job status.

- [ ] **Step 1: Add Phase 3 types to `packages/core/src/types.ts`**

Append to the existing types file:

```typescript
export interface ContentBrief {
  id: number | string;
  title: string;
  topic: string;
  targetCollection: 'posts' | 'newsletters' | 'case-studies' | 'docs';
  keywords?: Array<{ keyword: string }>;
  targetAudience?: string;
  tone?: 'professional' | 'conversational' | 'technical' | 'storytelling';
  status: 'suggested' | 'approved' | 'dismissed' | 'in_progress' | 'completed' | 'failed';
  source: 'manual' | 'strategy_agent';
  agentJob?: number | string;
  performanceContext?: Record<string, unknown>;
  tenant: number | string | { id: number | string };
  createdAt: string;
  updatedAt: string;
}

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

export interface AgentJob {
  id: number | string;
  contentBrief?: number | string | ContentBrief;
  sourcePost?: number | string | { id: number | string };
  pipeline: 'content' | 'repurpose' | 'translate';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  steps?: AgentJobStep[];
  resultId?: string;
  resultCollection?: string;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  tenant: number | string | { id: number | string };
}

export interface ContentPerformance {
  id: number | string;
  post: number | string | { id: number | string };
  source: string;
  pageViews?: number;
  uniqueVisitors?: number;
  avgTimeOnPage?: number;
  bounceRate?: number;
  conversions?: number;
  measuredAt: string;
  tenant: number | string | { id: number | string };
}
```

- [ ] **Step 2: Add the `agents` accessor in `packages/core/src/client.ts`**

Update the import:

```typescript
import type {
  AgentJob,
  CaseStudy,
  ContentBrief,
  ContentPerformance,
  Doc,
  ListQuery,
  ListResult,
  Newsletter,
  Page,
  Post,
  PrismClientOptions,
  RetryOptions,
  Snippet,
} from './types';
```

Inside the `return { ... }` block, before `raw:`, add:

```typescript
  contentBriefs: {
    list: (query?: ListQuery) =>
      request<ListResult<ContentBrief>>(`/api/content-briefs${buildSearchParams(query)}`),
    bySlug: async (slug: string) => {
      const result = await request<ListResult<ContentBrief>>(
        `/api/content-briefs${buildSearchParams({ where: { slug: { equals: slug } }, limit: 1 })}`,
      );
      return result.docs[0] ?? null;
    },
    byId: (id: string) =>
      request<ContentBrief>(`/api/content-briefs/${encodeURIComponent(id)}`),
  },

  agents: {
    triggerContent: (briefId: string) =>
      request<{ jobId: string }>(`/api/agents/content/trigger`, {
        method: 'POST',
        body: JSON.stringify({ briefId }),
      }),
    triggerRepurpose: (postId: string) =>
      request<{ jobId: string }>(`/api/agents/repurpose/trigger`, {
        method: 'POST',
        body: JSON.stringify({ postId }),
      }),
    triggerTranslate: (postId: string, languages?: string[]) =>
      request<{ jobId: string }>(`/api/agents/translate/trigger`, {
        method: 'POST',
        body: JSON.stringify({ postId, languages }),
      }),
    job: (id: string) =>
      request<AgentJob>(`/api/agents/jobs/${encodeURIComponent(id)}`),
    triggerStrategy: (tenantId?: string) =>
      request<{ jobId: string }>(`/api/agents/strategy/scan`, {
        method: 'POST',
        body: JSON.stringify(tenantId ? { tenantId } : {}),
      }),
  },

  contentPerformance: {
    list: (query?: ListQuery) =>
      request<ListResult<ContentPerformance>>(`/api/content-performance${buildSearchParams(query)}`),
    sendWebhook: (data: {
      postId: string | number;
      measuredAt: string;
      source?: string;
      pageViews?: number;
      uniqueVisitors?: number;
      avgTimeOnPage?: number;
      bounceRate?: number;
      conversions?: number;
    }) =>
      request<{ ok: true }>(`/api/analytics-webhook`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
```

- [ ] **Step 3: Update `packages/core/src/index.ts` exports**

```typescript
export type {
  AgentJob,
  AgentJobStep,
  CaseStudy,
  ContentBrief,
  ContentPerformance,
  Doc,
  ListQuery,
  ListResult,
  Newsletter,
  Page,
  Post,
  PrismClientOptions,
  RetryOptions,
  Snippet,
} from './types';
```

- [ ] **Step 4: Run SDK tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/core test`

Expected: existing tests still PASS.

- [ ] **Step 5: Commit types**

```bash
git add packages/core/src/types.ts
git commit -m "feat(core): add Phase 3 types (ContentBrief, AgentJob, ContentPerformance)"
```

- [ ] **Step 6: Commit accessors**

```bash
git add packages/core/src/client.ts packages/core/src/index.ts
git commit -m "feat(core): add agents/contentBriefs/contentPerformance SDK accessors"
```

---

## Task 52: SDK tests — Phase 3 endpoints

**Files:**
- Modify: `packages/core/src/client.test.ts`

### Context

Add MSW-based tests verifying the new accessors hit the right URLs and return typed responses.

- [ ] **Step 1: Append tests to `packages/core/src/client.test.ts`**

```typescript
describe('Phase 3 — agents and content briefs', () => {
  it('triggers content pipeline', async () => {
    server.use(
      http.post('https://cms.test/api/agents/content/trigger', async ({ request }) => {
        const body = (await request.json()) as { briefId: string };
        expect(body.briefId).toBe('brief-1');
        return HttpResponse.json({ jobId: 'job-1' }, { status: 202 });
      }),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.agents.triggerContent('brief-1');
    expect(result.jobId).toBe('job-1');
  });

  it('polls a job by id', async () => {
    server.use(
      http.get('https://cms.test/api/agents/jobs/job-1', () =>
        HttpResponse.json({ id: 'job-1', pipeline: 'content', status: 'running', steps: [] }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const job = await client.agents.job('job-1');
    expect(job.status).toBe('running');
  });

  it('lists content briefs', async () => {
    server.use(
      http.get('https://cms.test/api/content-briefs', () =>
        HttpResponse.json({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }),
      ),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.contentBriefs.list();
    expect(result.docs).toHaveLength(0);
  });

  it('sends an analytics webhook', async () => {
    server.use(
      http.post('https://cms.test/api/analytics-webhook', async ({ request }) => {
        const body = (await request.json()) as { postId: string; pageViews: number };
        expect(body.postId).toBe('p1');
        expect(body.pageViews).toBe(100);
        return HttpResponse.json({ ok: true });
      }),
    );
    const client = createPrismClient({ baseUrl: 'https://cms.test', apiKey: 'prk_test' });
    const result = await client.contentPerformance.sendWebhook({
      postId: 'p1', measuredAt: '2026-05-05T00:00:00Z', pageViews: 100,
    });
    expect(result.ok).toBe(true);
  });
});
```

- [ ] **Step 2: Run tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/core test`

Expected: all PASS (existing + 4 new).

- [ ] **Step 3: Commit**

```bash
git add packages/core/src/client.test.ts
git commit -m "test(core): add Phase 3 SDK tests for agents and content-briefs accessors"
```

---

## Task 53: Mock client — Phase 3 fixtures and accessors

**Files:**
- Modify: `packages/test/src/fixtures.ts`
- Modify: `packages/test/src/mock-client.ts`
- Modify: `packages/test/src/mock-client.test.ts`

### Context

Mirror the SDK additions in the mock client so downstream consumers can test agent integration without hitting the real API.

- [ ] **Step 1: Append Phase 3 fixtures to `packages/test/src/fixtures.ts`**

```typescript
export const mockContentBrief = {
  id: 'brief-1',
  title: 'AI in B2B SaaS',
  topic: 'How AI is transforming B2B SaaS workflows',
  targetCollection: 'posts' as const,
  keywords: [{ keyword: 'ai' }, { keyword: 'saas' }],
  targetAudience: 'B2B SaaS founders',
  tone: 'professional' as const,
  status: 'approved' as const,
  source: 'manual' as const,
  tenant: 'tenant-1',
  createdAt: '2026-05-05T10:00:00.000Z',
  updatedAt: '2026-05-05T10:00:00.000Z',
};

export const mockAgentJob = {
  id: 'job-1',
  contentBrief: 'brief-1',
  pipeline: 'content' as const,
  status: 'completed' as const,
  steps: [
    { agent: 'research',  status: 'done' as const, model: 'anthropic/claude-haiku-4-5', tokensIn: 50, tokensOut: 200 },
    { agent: 'writer',    status: 'done' as const, model: 'anthropic/claude-sonnet-4-6', tokensIn: 100, tokensOut: 800 },
    { agent: 'editor',    status: 'done' as const },
    { agent: 'brandVoice', status: 'done' as const },
    { agent: 'factCheck', status: 'done' as const },
    { agent: 'seo',       status: 'done' as const },
    { agent: 'headline',  status: 'done' as const },
    { agent: 'image',     status: 'done' as const },
  ],
  resultId: 'post-new-1',
  resultCollection: 'posts',
  startedAt: '2026-05-05T10:01:00.000Z',
  completedAt: '2026-05-05T10:05:00.000Z',
  tenant: 'tenant-1',
};

export const mockContentPerformance = {
  id: 'perf-1',
  post: 'post-1',
  source: 'plausible',
  pageViews: 1200,
  uniqueVisitors: 800,
  avgTimeOnPage: 120,
  bounceRate: 38.5,
  conversions: 12,
  measuredAt: '2026-05-05T00:00:00.000Z',
  tenant: 'tenant-1',
};
```

- [ ] **Step 2: Update `packages/test/src/mock-client.ts` SeedData and add agents resource**

Append to the SeedData interface:

```typescript
  contentBriefs?: Array<{ id: string; [k: string]: unknown }>;
  agentJobs?: Array<{ id: string; [k: string]: unknown }>;
  contentPerformance?: Array<{ id: string; [k: string]: unknown }>;
```

Inside `createMockPrismClient`, before `raw:` add:

```typescript
    contentBriefs: {
      list: async () => {
        incrementCount('contentBriefs.list');
        return buildList(seed.contentBriefs ?? []);
      },
      bySlug: async (_slug: string) => {
        incrementCount('contentBriefs.bySlug');
        return null;
      },
      byId: async (id: string) => {
        incrementCount('contentBriefs.byId');
        const found = (seed.contentBriefs ?? []).find((b) => b.id === id);
        if (!found) throw new Error(`Mock: contentBriefs id ${id} not found`);
        return found;
      },
    },

    agents: {
      triggerContent: async (briefId: string) => {
        incrementCount('agents.triggerContent');
        return { jobId: `mock-job-content-${briefId}` };
      },
      triggerRepurpose: async (postId: string) => {
        incrementCount('agents.triggerRepurpose');
        return { jobId: `mock-job-repurpose-${postId}` };
      },
      triggerTranslate: async (postId: string, _languages?: string[]) => {
        incrementCount('agents.triggerTranslate');
        return { jobId: `mock-job-translate-${postId}` };
      },
      job: async (id: string) => {
        incrementCount('agents.job');
        const found = (seed.agentJobs ?? []).find((j) => j.id === id);
        if (!found) throw new Error(`Mock: agentJob id ${id} not found`);
        return found;
      },
      triggerStrategy: async (tenantId?: string) => {
        incrementCount('agents.triggerStrategy');
        return { jobId: `mock-job-strategy-${tenantId ?? 'default'}` };
      },
    },

    contentPerformance: {
      list: async () => {
        incrementCount('contentPerformance.list');
        return buildList(seed.contentPerformance ?? []);
      },
      sendWebhook: async (_data: unknown) => {
        incrementCount('contentPerformance.sendWebhook');
        return { ok: true } as const;
      },
    },
```

- [ ] **Step 3: Append tests to `packages/test/src/mock-client.test.ts`**

```typescript
  it('returns mocked content briefs', async () => {
    const { mockContentBrief } = await import('./fixtures');
    const client = createMockPrismClient({ contentBriefs: [mockContentBrief] });
    const result = await client.contentBriefs.list();
    expect(result.docs).toHaveLength(1);
  });

  it('mocks agents.triggerContent and counts calls', async () => {
    const client = createMockPrismClient();
    const r = await client.agents.triggerContent('brief-1');
    expect(r.jobId).toContain('brief-1');
    expect(client.__callCount('agents.triggerContent')).toBe(1);
  });

  it('mocks agents.job lookup by id', async () => {
    const { mockAgentJob } = await import('./fixtures');
    const client = createMockPrismClient({ agentJobs: [mockAgentJob] });
    const job = await client.agents.job(mockAgentJob.id);
    expect(job).toEqual(mockAgentJob);
  });
```

- [ ] **Step 4: Run mock tests**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/test test`

Expected: all PASS.

- [ ] **Step 5: Commit fixtures**

```bash
git add packages/test/src/fixtures.ts
git commit -m "feat(test): add Phase 3 fixtures (mockContentBrief, mockAgentJob, mockContentPerformance)"
```

- [ ] **Step 6: Commit mock client**

```bash
git add packages/test/src/mock-client.ts packages/test/src/mock-client.test.ts
git commit -m "feat(test): add Phase 3 mock accessors (contentBriefs, agents, contentPerformance)"
```

---

## Task 54: Type regeneration + full build verification

**Files:**
- Regenerate: `apps/cms/src/payload-types.ts`
- Sync: `packages/types/src/index.ts`

### Context

Regenerate Payload types from the live config (now with 3 new collections + Tenants fields). Verify everything builds.

- [ ] **Step 1: Ensure Postgres + migration is applied**

Run: `docker compose -f /Users/abhishek/prism/infra/docker/docker-compose.yml up -d`

Run: `cd /Users/abhishek/prism/apps/cms && pnpm payload migrate:status`

Expected: `add_content_embeddings` is applied.

- [ ] **Step 2: Generate types**

Run: `cd /Users/abhishek/prism/apps/cms && pnpm generate:types`

Expected: `apps/cms/src/payload-types.ts` regenerated with `ContentBrief`, `AgentJob`, `ContentPerformance` types.

- [ ] **Step 3: Sync to @prism/types**

Run: `cd /Users/abhishek/prism/packages/types && pnpm sync && pnpm build`

Expected: `packages/types/src/index.ts` updated; `dist/` rebuilt.

- [ ] **Step 4: Full typecheck**

Run: `cd /Users/abhishek/prism && pnpm typecheck`

Expected: PASS.

- [ ] **Step 5: Full test run**

Run: `cd /Users/abhishek/prism && pnpm test`

Expected: all packages PASS (every Phase 3 test plus Phase 1 + 2).

- [ ] **Step 6: Full build**

Run: `cd /Users/abhishek/prism && pnpm build`

Expected: SDK packages + CMS Next build succeed.

- [ ] **Step 7: Commit type fixes (if any)**

If typecheck or build surfaced issues in earlier task code, fix them and commit each fix separately.

- [ ] **Step 8: Commit type regeneration**

```bash
git add apps/cms/src/payload-types.ts
git commit -m "chore: regenerate Payload types for Phase 3 collections"
```

```bash
git add packages/types/
git commit -m "chore: sync Phase 3 types into @prism/types"
```

---

## Task 55: Documentation update

**Files:**
- Modify: `docs/architecture.md`
- Modify: `README.md`
- Create: `docs/phase-3-runbook.md` — operational guide for AGENT_WORKER_MODE, env vars, agentConfig

### Context

Final task: bring the docs up to date with Phase 3.

- [ ] **Step 1: Update `docs/architecture.md`**

Add a new top-level section **after** the "Webhook dispatcher" section:

```markdown
## Phase 3 — Multi-Agent AI Engine

### `@prism/agents` package

A new workspace package owns the agent runtime, embeddings, queue, and orchestration:

- `providers/` — multi-provider LLM adapter (Anthropic, OpenAI, Ollama, Google, Mistral, OpenAI-compatible) via Vercel AI SDK
- `embeddings/` — pgvector index + cosine search powered by `text-embedding-3-small`
- `queue/` — pg-boss client, worker, and tick-mode runner with 5 job types
- `agents/` — 10 agent modules (Research, Writer, Editor, Brand Voice, Fact-Check, SEO, Headline, Image, Repurposer, Translator)
- `pipelines/` — Content (8 agents), Repurpose (1 agent), Translate (1 agent × N languages)
- `strategy/` — competitor scraping, gap scoring, brief generation

### New collections

- **ContentBriefs** — entry point for content pipelines (manual or strategy-suggested)
- **AgentJobs** — full audit trail with step-by-step telemetry (model, tokens in/out, output preview)
- **ContentPerformance** — analytics ingested via webhook, used by Strategy Agent for topic scoring

### Tenants — new fields

- `translationLanguages` — ISO 639-1 codes used by the Translator
- `agentConfig` — JSON code editor; per-tenant per-agent model overrides
- `dailyStrategyScan` + `strategyScanCron` — opt-in scheduled topic discovery

### Worker run modes

| Mode | Trigger | Latency | Use |
|------|---------|---------|-----|
| `daemon` | `payload.onInit` long-poll | real-time | local dev, dedicated worker host |
| `tick` | `/api/agents/tick` cron-driven | up to 60s | Vercel serverless |

Embedding jobs run inline in tick mode — publish gets +1s, no 60s delay on search index.

### Pipeline flow

```
ContentBrief approved
   → /api/agents/content/trigger
   → AgentJob created (status: queued)
   → pg-boss: 'content-pipeline'
   → Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image
   → Document created in target collection (review_required ⇒ in_review draft;
                                              auto_publish ⇒ approved + published)
   → afterChange hook: publish webhook + embed-document job
   → Optional: /api/agents/repurpose/trigger or /translate/trigger
```

### Multi-provider routing

Resolution order for every agent:
1. Per-tenant `agentConfig` JSON override
2. Environment variables (`AGENT_<NAME>_PROVIDER`, `AGENT_<NAME>_MODEL`, `_BASE_URL`, `_API_KEY`)
3. Hardcoded sensible defaults (Anthropic claude-haiku for most, claude-sonnet for Writer/Editor, OpenAI dall-e-3 for Image)
```

Update the "What's next" section:

```markdown
## What's next

**Phase 3** (complete): 10-agent AI engine, pgvector embeddings, pg-boss queue, strategy layer, analytics webhook.

**Phase 4**: Distribution (auto-post to LinkedIn/Twitter), multi-chunk embeddings, A/B headline testing, dedicated analytics dashboard.
```

- [ ] **Step 2: Update `README.md` Status section**

```markdown
✅ **Phase 3 — AI Engine** (complete)
- 10-agent multi-layer pipeline (Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image; Repurposer; Translator)
- pgvector-backed semantic search and internal linking
- pg-boss job queue with daemon + Vercel-cron `tick` modes
- Strategy Agent surfaces ContentBrief suggestions from competitor analysis
- Generic analytics webhook + per-post performance tracking
- Multi-provider LLM routing (Anthropic, OpenAI, Ollama, Google, Mistral, any OpenAI-compatible)
```

Update the Packages table:

```
| `@prism/agents`      | Multi-agent AI engine, embeddings, queue, pipelines | Internal |
```

- [ ] **Step 3: Create `docs/phase-3-runbook.md`**

```markdown
# Phase 3 Runbook

Operational guide for the multi-agent AI engine.

## Environment variables

### Required

- `DATABASE_URI` — Postgres connection string (used by pg-boss)
- At least one provider key, depending on which agents you use:
  - `ANTHROPIC_API_KEY`
  - `OPENAI_API_KEY` (required for Image agent + default embeddings)
  - `GOOGLE_GENERATIVE_AI_API_KEY`
  - `MISTRAL_API_KEY`

### Worker mode

```
AGENT_WORKER_MODE=daemon       # local dev / dedicated worker host
AGENT_WORKER_MODE=tick         # Vercel + cron
AGENT_WORKER_MODE=disabled     # skip embed-document queueing entirely
```

### Concurrency

```
AGENT_PIPELINE_CONCURRENCY=2   # content/repurpose/translate workers
AGENT_EMBED_CONCURRENCY=5      # embed-document workers
AGENT_TICK_BATCH_SIZE=5        # max jobs per tick invocation
```

### Per-agent model override (global)

```
AGENT_WRITER_PROVIDER=openai
AGENT_WRITER_MODEL=gpt-4o
AGENT_RESEARCH_PROVIDER=ollama
AGENT_RESEARCH_MODEL=llama3
AGENT_RESEARCH_BASE_URL=http://localhost:11434/api
```

Pattern: `AGENT_<UPPERCASE-NAME>_(PROVIDER|MODEL|BASE_URL|API_KEY)`. Names: `RESEARCH`, `WRITER`, `EDITOR`, `FACTCHECK`, `BRANDVOICE`, `SEO`, `HEADLINE`, `IMAGE`, `REPURPOSER`, `TRANSLATOR`.

### Per-tenant override (highest priority)

In the admin UI → Tenants → `agentConfig` JSON field:

```json
{
  "writer":     { "provider": "openai",  "model": "gpt-4o" },
  "translator": { "provider": "google",  "model": "gemini-1.5-flash" },
  "image":      { "provider": "openai",  "model": "dall-e-3" }
}
```

### Embedding model

```
EMBEDDING_PROVIDER=openai      # default
EMBEDDING_MODEL=text-embedding-3-small  # default (1536 dim)
```

To switch to local Ollama:

```
EMBEDDING_PROVIDER=ollama
EMBEDDING_MODEL=nomic-embed-text
EMBEDDING_BASE_URL=http://localhost:11434/api
```

## Backfilling embeddings for existing content

After deploying Phase 3 to a tenant with pre-existing published content:

```bash
cd apps/cms
pnpm exec tsx ../../scripts/embed-existing-content.ts
```

(One-shot script enqueues an `embed-document` job per published post/newsletter/case-study/doc.)

## Troubleshooting

### Pipeline stuck in `running`

Check `agent-jobs` admin UI for the failing step's `error`. Common:
- LLM API key invalid → verify env vars
- Schema mismatch (e.g. tenant brandVoice empty) → Brand Voice agent handles this gracefully now
- pg-boss connection lost → restart the daemon worker

### Strategy scan creates no briefs

- Tenant has no `competitorUrls` set
- All scraped topics already have similar published content (similarity ≥ 0.55)
- Check `runStrategyScan` logs

### Analytics webhook returns 401

- The header `x-prism-api-key: prag_*` must match a tenant's `agentApiKey`
- The body must include `postId` (string or number) and `measuredAt` (ISO-8601 datetime)

## Cost monitoring

Each `agent-jobs.steps[].tokensIn` and `tokensOut` is recorded per agent call. Aggregate via:

```sql
SELECT
  steps.agent,
  SUM((step->>'tokensIn')::int)  AS total_in,
  SUM((step->>'tokensOut')::int) AS total_out
FROM agent_jobs aj,
  LATERAL jsonb_array_elements(aj.steps) step,
  LATERAL (SELECT step->>'agent' AS agent) steps
WHERE aj.created_at > now() - interval '7 days'
GROUP BY steps.agent;
```
```

- [ ] **Step 4: Commit architecture doc**

```bash
git add docs/architecture.md
git commit -m "docs: extend architecture with Phase 3 sections"
```

- [ ] **Step 5: Commit README**

```bash
git add README.md
git commit -m "docs: mark Phase 3 complete and add @prism/agents to packages table"
```

- [ ] **Step 6: Commit runbook**

```bash
git add docs/phase-3-runbook.md
git commit -m "docs: add Phase 3 operational runbook"
```

---

## Done. Final verification

After Task 55:

- [ ] **Step 1: Final full check**

Run: `cd /Users/abhishek/prism && pnpm typecheck && pnpm test && pnpm build`

Expected: all green.

- [ ] **Step 2: Count commits**

Run: `cd /Users/abhishek/prism && git log --oneline 032d63a..HEAD | wc -l`

Expected: ~80–100 commits across the 55 tasks (multiple commits per task).

- [ ] **Step 3: Spawn final code review**

Use `superpowers:requesting-code-review` against the Phase 3 commit range, then `superpowers:finishing-a-development-branch` to merge.

---

## Notes for the implementer

- **Always TDD**: every task is structured as failing test → run → implement → run → commit. Don't skip the failing-test step — that's how you know the test actually verifies behavior.
- **Granular commits**: every task above lists explicit commit boundaries. Make those commits — the user wants a dense GitHub graph.
- **Type fixes get their own commits** when they touch a file outside the current task.
- **The Vercel AI SDK API can shift** between minor versions. If `generateObject` / `experimental_generateImage` arguments differ from what's documented in this plan, prefer the SDK's current shape over the plan — adjust mocks accordingly.
- **pgvector + Drizzle interaction**: Payload's auto-generated migrations don't know about the `vector` type. The `add_content_embeddings` migration is intentionally hand-written.
- **Provider tests don't actually call providers**: they only assert that the right adapter function is invoked. Real provider calls happen only in the smoke test (out of scope for the implementation plan; flagged in the spec).

---

## Self-review (writer's notes)

This plan was self-reviewed against the spec on 2026-05-05.

**Spec coverage:**
- ✓ `@prism/agents` package — Tasks 1–4, 41
- ✓ Provider adapter (5 providers) — Tasks 2–4
- ✓ pgvector embeddings (extract, generate, index, search, migration) — Tasks 5–9
- ✓ pg-boss queue + worker + tick mode — Tasks 10, 33–34, 40
- ✓ 3 new collections + Tenants fields — Tasks 12–16
- ✓ AI Author resolver — Task 17
- ✓ All 10 agents — Tasks 18–27
- ✓ Step recorder — Task 28
- ✓ 3 pipelines — Tasks 29–31
- ✓ Embed-document handler + publish-webhook integration — Tasks 32, 42
- ✓ Triggers — Task 35
- ✓ Strategy layer (scrape, score, brief gen, agent, schedules) — Tasks 36–40
- ✓ Analytics webhook — Task 46
- ✓ API routes (6) + middleware — Tasks 44–46
- ✓ Vercel cron — Task 47
- ✓ Admin UI components (3) — Tasks 48–50
- ✓ SDK + mock client updates — Tasks 51–53
- ✓ Type regeneration + build verification — Task 54
- ✓ Documentation + runbook — Task 55

**Type consistency verified:**
- `AgentName` type used identically across providers/agents/queue
- `AgentJobStep` shape matches Payload `agent-jobs.steps[]` array fields
- Pipeline result types match the trigger return shapes
- SDK types in `@prism/core` mirror the AgentJob shape used in the admin UI components
