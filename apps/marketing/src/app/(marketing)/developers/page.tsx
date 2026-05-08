import { ModelTable } from './components/ModelTable';
import { CodeSnippetMockup } from '@/components/mockups/CodeSnippetMockup';
import { SearchResultsMockup } from '@/components/mockups/SearchResultsMockup';
import { Button } from '@/components/ui/Button';
import { CMS_URL } from '@/lib/constants';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Developers — PRISM',
  description: 'The CMS that speaks your language. SDK, API, pgvector, MCP server, pg-boss queue — all real primitives.',
};

const MODEL_ROWS = [
  { agent: 'research', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'writer', provider: 'Anthropic', model: 'claude-sonnet-4-6' },
  { agent: 'editor', provider: 'Anthropic', model: 'claude-sonnet-4-6' },
  { agent: 'factCheck', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'brandVoice', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'seo', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'headline', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'image', provider: 'OpenAI', model: 'dall-e-3' },
  { agent: 'repurposer', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'translator', provider: 'Anthropic', model: 'claude-haiku-4-5' },
];

const SDK_CODE = `import { createPrismClient } from '@prism/core';

const prism = createPrismClient({
  baseUrl: 'https://cms.example.com',
  apiKey: 'prk_your_read_key', // prk_* = read-only, prag_* = write/agent
});

// Fetch published posts with ISR
const { docs, totalPages } = await prism.posts.list({
  page: 1, limit: 10, depth: 1,
});

// Fetch by slug
const post = await prism.posts.bySlug('semantic-search-guide');

// Trigger the 10-agent content pipeline
const job = await prism.agents.triggerContent(briefId);

// Check pipeline status
const status = await prism.agents.job(job.id);
// status.steps: [{agent, status, tokensIn, tokensOut, duration}]

// Semantic search
const results = await prism.raw(
  '/api/search?q=pgvector+embeddings&limit=5'
);`;

const MCP_CODE = `// claude_desktop_config.json
{
  "mcpServers": {
    "prism": {
      "command": "npx",
      "args": ["-y", "@prism/mcp"],
      "env": {
        "PRISM_BASE_URL": "https://cms.example.com",
        "PRISM_API_KEY": "prk_your_key"
      }
    }
  }
}

// 6 available tools:
// get_posts, get_post, get_newsletters,
// get_tags, search_content, get_case_studies`;

const ISR_CODE = `// apps/frontend/src/app/blog/[slug]/page.tsx
import { prism } from '@/lib/prism-client'; // @prism/next

export const revalidate = 60; // ISR: re-render every 60s

// Or trigger revalidation on publish via webhook:
// POST /api/revalidate with x-prism-signature HMAC header`;

export default function DevelopersPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">For developers</div>
          <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05] max-w-4xl">
            The CMS that speaks<br />
            <span className="accent">your language.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mb-6">
            Type-safe SDK. Semantic search API. pg-boss job queue. MCP server. pgvector with HNSW indexes. Real primitives — not low-code abstractions.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href={CMS_URL} size="lg">Get started free →</Button>
            <Button href="https://docs.praxiomai.xyz" variant="ghost" size="lg">Read the docs</Button>
          </div>
        </div>

        <div className="mb-16">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">@prism/core</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Type-safe from CMS to frontend.
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            11 resource accessors (posts, newsletters, caseStudies, docs, snippets, pages, tags, media, tenants, contentBriefs, contentPerformance). Agent triggers. Exponential backoff retry (3 attempts, 200ms base). Error hierarchy: PrismError → PrismApiError / PrismNetworkError → PrismAuthError.
          </p>
          <CodeSnippetMockup title="@prism/core — usage" code={SDK_CODE} />
        </div>

        <div className="mb-16">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">pgvector</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Semantic search at every layer.
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            text-embedding-3-small (1536 dimensions). Smart chunking: 512 tokens with 128-token overlap, preferring paragraph → sentence → word boundaries. HNSW cosine index for sub-ms queries at 100k+ docs. Multi-chunk search with DISTINCT ON best chunk per document.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SearchResultsMockup />
            <div className="space-y-4 text-[13px] text-text-2">
              <div className="p-4 rounded-lg bg-surface-1 border border-[var(--pulse-border)]">
                <div className="font-bold text-text-1 mb-1">Endpoint</div>
                <code className="font-mono text-indigo">GET /api/search?q=&lt;query&gt;&amp;limit=&lt;n&gt;&amp;collection=&lt;col&gt;</code>
              </div>
              <div className="p-4 rounded-lg bg-surface-1 border border-[var(--pulse-border)]">
                <div className="font-bold text-text-1 mb-1">Auth</div>
                <p><code className="font-mono text-indigo">prk_*</code> (read-only) or <code className="font-mono text-indigo">prag_*</code> (write/agent)</p>
              </div>
              <div className="p-4 rounded-lg bg-surface-1 border border-[var(--pulse-border)]">
                <div className="font-bold text-text-1 mb-1">Pipeline</div>
                <p>Lexical JSON → plain text → 512-token chunks → text-embedding-3-small → HNSW cosine → dedup → results</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">@prism/mcp</div>
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
              Native Claude Desktop integration.
            </h2>
            <p className="text-[14px] text-text-2 leading-relaxed mb-4">
              JSON-RPC 2.0 MCP server with 6 tools. CLI entry point wraps @prism/core. Drop into any Claude Desktop config.
            </p>
            <CodeSnippetMockup title="mcp config" code={MCP_CODE} language="json" />
          </div>
          <div>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">@prism/next</div>
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
              ISR revalidation on publish.
            </h2>
            <p className="text-[14px] text-text-2 leading-relaxed mb-4">
              HMAC-signed webhook fires on publish. @prism/next handles revalidation. Page goes live in under 6 seconds.
            </p>
            <CodeSnippetMockup title="Next.js ISR setup" code={ISR_CODE} />
          </div>
        </div>

        <div className="mb-16">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Agent config</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Default model assignments.
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            All configurable per-tenant via agentConfig JSON. Resolution chain: tenant agentConfig → env vars → defaults. Unknown providers treated as OpenAI-compatible (Groq, Together, Fireworks, vLLM).
          </p>
          <ModelTable rows={MODEL_ROWS} />
        </div>

        <div className="text-center p-12 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
            Ready to build?
          </h2>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button href={CMS_URL} size="lg">Get started free →</Button>
            <Button href="https://docs.praxiomai.xyz" variant="ghost" size="lg">Read the docs</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
