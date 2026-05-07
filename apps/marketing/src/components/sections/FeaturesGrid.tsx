import { Card } from '@/components/ui/Card';

const FEATURES = [
  {
    icon: '🤖',
    title: 'AI Pipeline',
    body: '10 agents — Research → Writer → Editor → SEO → Image — run end-to-end on every brief.',
    accent: true,
  },
  {
    icon: '🏢',
    title: 'Multi-tenant',
    body: 'Unlimited tenants, isolated content scopes, per-tenant agent config and brand voice.',
  },
  {
    icon: '🔍',
    title: 'Semantic Search',
    body: 'pgvector multi-chunk embeddings. Find any content by meaning, not just keywords.',
  },
  {
    icon: '📦',
    title: 'Consumer SDK',
    body: '@prism/core · @prism/react · @prism/next · @prism/mcp. Ship sites in minutes.',
  },
  {
    icon: '📡',
    title: 'Distribution',
    body: 'Auto-post to LinkedIn and Twitter. A/B headline testing. HMAC-signed webhooks.',
  },
  {
    icon: '🔒',
    title: 'Audit & Security',
    body: 'Immutable audit log, TOTP 2FA, SSRF protection, per-tenant rate limiting.',
  },
];

export function FeaturesGrid() {
  return (
    <section className="px-10 py-24 max-w-6xl mx-auto">
      <div className="mb-12">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Six pillars
        </div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
          Built for AI-first teams, <span className="accent">end to end.</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map((f) => (
          <Card key={f.title} title={f.title} icon={f.icon} accent={f.accent}>
            {f.body}
          </Card>
        ))}
      </div>
    </section>
  );
}
