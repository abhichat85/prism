// apps/marketing/src/components/sections/BentoFeatures.tsx
import type { ReactNode } from 'react';
import { AgentActivityMockup } from '@/components/mockups/AgentActivityMockup';
import { TenantSwitcherMockup } from '@/components/mockups/TenantSwitcherMockup';
import { SearchResultsMockup } from '@/components/mockups/SearchResultsMockup';
import { CodeSnippetMockup } from '@/components/mockups/CodeSnippetMockup';
import { ReviewQueueMockup } from '@/components/mockups/ReviewQueueMockup';
import { WebhookLogMockup } from '@/components/mockups/WebhookLogMockup';
import { AuditLogMockup } from '@/components/mockups/AuditLogMockup';

const SDK_CODE = `import { createPrismClient } from '@prism/core';

const prism = createPrismClient({
  baseUrl: 'https://cms.example.com',
  apiKey: 'prk_your_read_key',
});

const { docs } = await prism.posts.list({
  limit: 10,
  depth: 1,
});`;

const LANGUAGES = [
  { code: 'es', name: 'Spanish' }, { code: 'fr', name: 'French' }, { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' }, { code: 'zh', name: 'Chinese' }, { code: 'pt', name: 'Portuguese' },
  { code: 'it', name: 'Italian' }, { code: 'nl', name: 'Dutch' }, { code: 'ru', name: 'Russian' },
  { code: 'ko', name: 'Korean' }, { code: 'ar', name: 'Arabic' }, { code: 'hi', name: 'Hindi' },
];

interface CardProps {
  overline: string;
  title: string;
  blurb?: string;
  children: ReactNode;
  className?: string;
}

function Card({ overline, title, blurb, children, className = '' }: CardProps) {
  return (
    <div className={`p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)] flex flex-col gap-5 ${className}`}>
      <div>
        <div className="text-[10px] uppercase tracking-widest text-indigo font-bold mb-2">{overline}</div>
        <h3 className="text-[20px] font-extrabold -tracking-[0.02em] text-text-1 leading-tight">{title}</h3>
        {blurb && <p className="mt-2 text-[13px] text-text-2 leading-relaxed">{blurb}</p>}
      </div>
      <div className="mt-auto">{children}</div>
    </div>
  );
}

export function BentoFeatures() {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">The platform</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-3xl">
            Built different.
          </h2>
          <p className="mt-4 text-[16px] text-text-2 leading-relaxed max-w-2xl">
            Every layer of PRISM was designed for AI-native publishing. Not a CMS with AI bolted on — a content engine with intelligence at every step.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <Card className="md:col-span-2" overline="AI Pipeline" title="10 specialized agents. One orchestrated pipeline." blurb="Each agent has one job. They hand off through a pg-boss queue, run in parallel where possible, and record every step for full traceability. Zod-validated I/O at every boundary.">
            <AgentActivityMockup />
          </Card>
          <Card overline="Multi-Tenant" title="Infinite tenants. Zero leakage." blurb="Row-level SQL isolation. Subdomain routing. Per-tenant theming and agent config. Not application-level filtering — enforced at the database.">
            <TenantSwitcherMockup />
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <Card overline="Semantic Search" title="Ask questions, not keywords." blurb="pgvector with text-embedding-3-small. 1536 dimensions. Smart 512-token chunking with 128-token overlap. HNSW cosine index for sub-ms queries.">
            <SearchResultsMockup />
          </Card>
          <Card overline="Consumer SDK" title="Type-safe from CMS to frontend." blurb="@prism/core: 11 resource accessors, agent triggers, and analytics. Exponential backoff retry. Error hierarchy. ISR helper in @prism/next.">
            <CodeSnippetMockup title="example.ts" code={SDK_CODE} />
          </Card>
          <Card overline="Review Workflow" title="Draft → Review → Approved → Live." blurb="Publish gate hook blocks premature publishing. Review notifier emails editors via Resend on transition to in_review.">
            <ReviewQueueMockup />
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <Card className="md:col-span-2" overline="Distribution" title="Publish once. Distribute everywhere." blurb="HMAC-signed webhooks fire on publish. Repurposer generates LinkedIn + Twitter + newsletter from one article. Distributor posts to social. Tracked end-to-end.">
            <WebhookLogMockup />
          </Card>
          <Card overline="Translation" title="12 languages. One click.">
            <div className="rounded-xl border border-[var(--pulse-border)] bg-surface-1 p-5">
              <div className="text-[10px] uppercase tracking-widest text-text-3 mb-3 font-bold">12 supported languages</div>
              <ul className="grid grid-cols-3 gap-2">
                {LANGUAGES.map((l) => (
                  <li key={l.code} className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-surface-2 border border-[var(--pulse-border)]">
                    <span className="text-[9px] font-mono font-bold text-indigo uppercase">{l.code}</span>
                    <span className="text-[11px] text-text-2 truncate">{l.name}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-text-3 leading-relaxed">Translator Agent preserves Lexical structure — only translates text node contents. Sibling docs with -lang slug suffix.</p>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card overline="Audit & Security" title="Every action logged. Every agent traced." blurb="Immutable AuditEvent records. Field-level diffs. Actor attribution: human / agent / system. Per-step agent telemetry: model, tokens, duration.">
            <AuditLogMockup />
          </Card>
          <Card overline="MCP Server" title="Native Claude Desktop integration." blurb="JSON-RPC 2.0 server with 6 tools — get_posts, get_post, get_newsletters, get_tags, search_content, get_case_studies. CLI entry point at @prism/mcp wraps @prism/core.">
            <CodeSnippetMockup
              title="claude_desktop_config.json"
              code={`{\n  "mcpServers": {\n    "prism": {\n      "command": "npx",\n      "args": ["-y", "@prism/mcp"],\n      "env": {\n        "PRISM_BASE_URL": "https://cms.example.com",\n        "PRISM_API_KEY": "prk_your_key"\n      }\n    }\n  }\n}`}
              language="json"
            />
          </Card>
        </div>
      </div>
    </section>
  );
}
