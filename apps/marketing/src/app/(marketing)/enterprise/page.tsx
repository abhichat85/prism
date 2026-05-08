import { SecurityCard } from './components/SecurityCard';
import { AuditLogMockup } from '@/components/mockups/AuditLogMockup';
import { TenantSwitcherMockup } from '@/components/mockups/TenantSwitcherMockup';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Enterprise — PRISM',
  description: 'Enterprise content infrastructure. Multi-tenant isolation, immutable audit trails, HMAC webhooks, and on-prem deployment.',
};

const SECURITY_CARDS = [
  { title: 'HMAC-SHA256 Webhooks', body: 'Every webhook delivery signed with x-prism-signature. Exponential backoff retry: 5s, 20s, 45s. Max 3 attempts. Full delivery log.' },
  { title: 'API Key Gate', body: 'prk_* keys are read-only. prag_* keys have write and agent trigger access. Middleware gate enforced on every API route.' },
  { title: 'SSRF Protection', body: "Strategy Agent's competitor scraper is SSRF-protected. No internal network requests possible via competitor URL config." },
  { title: 'Zod Validation', body: 'All agent inputs and outputs validated with Zod schemas at runtime. Type safety enforced end-to-end, not just at compile time.' },
  { title: 'Cookie Auth Bypass', body: 'Admin UI uses cookie-authenticated requests. API key gate correctly bypassed for admin sessions without weakening the gate.' },
  { title: 'Per-Tenant Key Scoping', body: "API keys can only access their own tenant's data. A prag_* key for tenant A cannot read or write tenant B's content." },
];

export default function EnterprisePage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">For enterprise</div>
          <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05] max-w-4xl">
            Enterprise content infrastructure.<br />
            <span className="accent">Not content theater.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mb-6">
            Real multi-tenant isolation. Immutable audit trails. Row-level SQL security. Two API key types. SSO. On-prem. The guarantees you need, enforced at the database level.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href="/contact" size="lg">Talk to sales →</Button>
            <Button href="/pricing" variant="ghost" size="lg">See pricing</Button>
          </div>
        </div>

        <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Multi-tenant</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
              Infinite tenants. Zero leakage.
            </h2>
            <div className="space-y-4 text-[14px] text-text-2 leading-relaxed">
              <p>Row-level SQL WHERE clauses via <code className="font-mono text-indigo text-[12px]">tenantScopedRead</code> / <code className="font-mono text-indigo text-[12px]">tenantScopedWrite</code> access functions. Not application-level filtering. Every query is scoped at the database.</p>
              <p>Subdomain routing via tenant resolver with in-memory 60s TTL cache. Per-tenant theming, branding, and agent configuration.</p>
              <p>Two API key types: <code className="font-mono text-indigo text-[12px]">prk_*</code> (read-only) and <code className="font-mono text-indigo text-[12px]">prag_*</code> (write/agent), middleware gate on all routes.</p>
            </div>
          </div>
          <TenantSwitcherMockup />
        </div>

        <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <AuditLogMockup />
          <div>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Audit trail</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
              Every action. Every agent. Every field.
            </h2>
            <div className="space-y-3 text-[14px] text-text-2 leading-relaxed">
              <p>Immutable AuditEvent records for every action. Fields: actor (human/agent/system), action (create/update/publish/delete), field-level JSON diff (oldValue/newValue), IP address, user agent, timestamp.</p>
              <p>Agent pipeline telemetry: agent name, status (pending/running/done/failed/skipped), startedAt, completedAt, outputPreview, error, model used, tokensIn, tokensOut.</p>
              <p>Full traceability from brief to published content — every step, every decision, every edit.</p>
            </div>
          </div>
        </div>

        <div className="mb-16">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Security</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Secure by design.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SECURITY_CARDS.map((c) => <SecurityCard key={c.title} {...c} />)}
          </div>
        </div>

        <div className="mb-16 p-8 rounded-2xl bg-surface-1 border border-[var(--pulse-border)]">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Scalability</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Built to scale.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px]">
            {[
              ['Queue concurrency', 'AGENT_PIPELINE_CONCURRENCY (default 2) and AGENT_EMBED_CONCURRENCY (default 5) — both configurable via env vars.'],
              ['Worker modes', 'Daemon (pg-boss long-poll, real-time) or Tick (Vercel Cron / POST /api/agents/tick, ≤60s latency). Switch with a single env var.'],
              ['Webhook retry', 'Exponential backoff: 5s, 20s, 45s. Max 3 attempts. Full delivery log with status and error.'],
              ['Embedding index', 'HNSW approximate nearest neighbor search — sub-millisecond query times at 100k+ documents. Cosine similarity with DISTINCT ON dedup.'],
            ].map(([label, text]) => (
              <div key={label} className="p-4 rounded-lg bg-surface-2 border border-[var(--pulse-border)]">
                <div className="font-bold text-text-1 mb-1">{label}</div>
                <p className="text-text-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center p-12 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
            Let's talk.
          </h2>
          <p className="text-[16px] text-text-2 max-w-lg mx-auto mb-8 leading-relaxed">
            Custom pricing for unlimited tenants, SSO, audit API access, dedicated support, and on-prem deployment.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button href="/contact" size="lg">Talk to sales →</Button>
            <Button href="/pricing" variant="ghost" size="lg">See pricing</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
