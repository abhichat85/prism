import { PillarSection } from './components/PillarSection';
import { AgentActivityMockup } from '@/components/mockups/AgentActivityMockup';
import { TenantSwitcherMockup } from '@/components/mockups/TenantSwitcherMockup';
import { SearchResultsMockup } from '@/components/mockups/SearchResultsMockup';
import { CodeSnippetMockup } from '@/components/mockups/CodeSnippetMockup';
import { WebhookLogMockup } from '@/components/mockups/WebhookLogMockup';
import { AuditLogMockup } from '@/components/mockups/AuditLogMockup';
import { ReviewQueueMockup } from '@/components/mockups/ReviewQueueMockup';
import { Button } from '@/components/ui/Button';
import { CMS_URL } from '@/lib/constants';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Features — PRISM',
  description: '8 feature pillars that make PRISM the only AI-native CMS built for autonomous publishing at scale.',
};

const MCP_CODE = `// 6 JSON-RPC 2.0 tools
get_posts        → list published posts with filters
get_post         → fetch single post by slug or ID
get_newsletters  → list newsletters with status filter
get_tags         → list all tags for a tenant
search_content   → semantic search across collections
get_case_studies → list case studies with filters`;

export default function FeaturesPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-20 text-center">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">The platform</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
            8 pillars.<br />
            <span className="accent">One platform.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mx-auto">
            Every layer of PRISM was designed for AI-native publishing. Here's what's under the hood.
          </p>
        </div>

        <div>
          <PillarSection number={1} title="AI Content Pipeline"
            blurb="8 sequential agents orchestrated by pg-boss, each with Zod-validated I/O and configurable models per tenant. Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image. Runs end-to-end in ~48 seconds. Two publish policies: auto_publish (auto-approves on pipeline completion) or review_required (gates on human approval). Every step recorded in AuditEvent with model used, tokens consumed, and duration."
          >
            <AgentActivityMockup />
          </PillarSection>

          <PillarSection number={2} title="Multi-Tenant Architecture"
            blurb="Row-level SQL isolation via tenantScopedRead / tenantScopedWrite access functions. Not application-level if-statements — WHERE clauses enforced at the database layer for every query. Subdomain routing via tenant resolver with 60s in-memory TTL cache. Per-tenant theming, branding, brand voice rubric, agent config, competitor URL list, and publish policy. Two API key types: prk_* (read-only) and prag_* (write/agent)."
          >
            <TenantSwitcherMockup />
          </PillarSection>

          <PillarSection number={3} title="Semantic Search"
            blurb="pgvector with text-embedding-3-small (1536 dimensions). Smart chunking: 512 tokens with 128-token overlap, preferring paragraph then sentence then word boundaries. HNSW index with vector_cosine_ops for cosine similarity. Multi-chunk search with DISTINCT ON best chunk per document — always returns the closest passage for each document, not every passage. SEO Agent uses semantic search to identify and weave in 3–5 internal links automatically."
          >
            <SearchResultsMockup />
          </PillarSection>

          <PillarSection number={4} title="Consumer SDK (@prism/core)"
            blurb="Type-safe REST client with 11 resource accessors: posts, newsletters, caseStudies, docs, snippets, pages, tags, media, tenants, contentBriefs, contentPerformance. Agent trigger methods. Analytics helpers. Exponential backoff retry (3 attempts, 200ms base delay). Error hierarchy: PrismError → PrismApiError / PrismNetworkError → PrismAuthError. ISR helper in @prism/next. MCP server in @prism/mcp."
          >
            <CodeSnippetMockup
              title="@prism/core"
              code={`const prism = createPrismClient({
  baseUrl: 'https://cms.example.com',
  apiKey: 'prk_your_read_key',
});
const { docs } = await prism.posts.list({ limit: 10 });
const post = await prism.posts.bySlug('my-post');
const job = await prism.agents.triggerContent(briefId);`}
            />
          </PillarSection>

          <PillarSection number={5} title="Publishing & Distribution"
            blurb="Review workflow with publish gate hook: blocks _status: 'published' unless reviewStatus === 'approved'. HMAC-SHA256 signed webhooks (x-prism-signature) fire on publish. @prism/next handles ISR revalidation — page goes live in under 6 seconds. Repurposer Agent generates LinkedIn + Twitter thread + newsletter draft simultaneously. Distributor posts to social platforms via UGC Posts API and Twitter v2."
          >
            <WebhookLogMockup />
          </PillarSection>

          <PillarSection number={6} title="Content Collections"
            blurb="6 collection types: Posts, Newsletters, Case Studies, Docs, Snippets, Pages. Each with publishing fields (reviewStatus: draft | in_review | approved, publishedAt), tenant scoping, full-text search, and semantic search indexing. Every document is embedded on save and re-embedded on significant update. Collections surfaced in the sidebar with document counts and status filters."
          >
            <ReviewQueueMockup />
          </PillarSection>

          <PillarSection number={7} title="Audit & Compliance"
            blurb="Immutable AuditEvent records for every action: actor (human/agent/system), action (create/update/publish/delete/approve), field-level JSON diff (oldValue/newValue), IP address, user agent, timestamp. Agent pipeline telemetry for every step: agent name, status, model used, tokensIn, tokensOut, startedAt, completedAt, outputPreview, error. Full traceability from brief to live page."
          >
            <AuditLogMockup />
          </PillarSection>

          <PillarSection number={8} title="MCP Server"
            blurb="JSON-RPC 2.0 MCP server at @prism/mcp with 6 tools. CLI entry point for Claude Desktop, Cursor, and any MCP-compatible agent framework. Wraps @prism/core for consistent auth and retry behavior. Install in one line — no server to run, no API to stand up."
          >
            <CodeSnippetMockup title="@prism/mcp tools" code={MCP_CODE} />
          </PillarSection>
        </div>

        <div className="mt-20 text-center">
          <Button href={CMS_URL} size="lg">Start building free →</Button>
        </div>
      </div>
    </main>
  );
}
