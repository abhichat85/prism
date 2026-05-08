import { FaqItem } from './components/FaqItem';
import { ClientLogos } from '@/components/sections/ClientLogos';
import { PricingCards } from './components/PricingCards';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing — PRISM',
  description: "Simple, transparent pricing. Start free with all 10 agents. Scale to Pro or Enterprise when you're ready.",
};

const FEATURES = [
  { label: 'Tenants', starter: '1', pro: '5', enterprise: 'Unlimited' },
  { label: 'Agent pipeline runs/mo', starter: '50', pro: 'Unlimited', enterprise: 'Unlimited' },
  { label: 'Semantic search queries/mo', starter: '1,000', pro: 'Unlimited', enterprise: 'Unlimited' },
  { label: 'All 10 agents', starter: '✓', pro: '✓', enterprise: '✓' },
  { label: 'Review workflow', starter: '✓', pro: '✓', enterprise: '✓' },
  { label: 'Custom LLM providers', starter: '—', pro: '✓', enterprise: '✓' },
  { label: 'A/B headline testing', starter: '—', pro: '✓', enterprise: '✓' },
  { label: 'Strategy Agent', starter: '—', pro: '✓', enterprise: '✓' },
  { label: 'Distribution (LinkedIn, Twitter)', starter: '—', pro: '✓', enterprise: '✓' },
  { label: 'Full audit trail', starter: 'Basic', pro: '✓', enterprise: 'API access' },
  { label: 'Worker mode', starter: 'Tick', pro: 'Daemon or Tick', enterprise: 'Daemon or Tick' },
  { label: 'SSO / SAML', starter: '—', pro: '—', enterprise: '✓' },
  { label: 'On-prem deployment', starter: '—', pro: '—', enterprise: '✓' },
  { label: 'Support', starter: 'Community', pro: 'Priority email', enterprise: 'Dedicated' },
];

const FAQS = [
  { q: 'Can I use my own LLM?', a: 'Yes. Per-tenant agentConfig JSON lets you swap any agent to any provider — Anthropic, OpenAI, Google, Mistral, Ollama, or any OpenAI-compatible endpoint (Groq, Together, Fireworks, vLLM).' },
  { q: 'How does multi-tenant billing work?', a: 'Starter: 1 tenant. Pro: up to 5. Enterprise: unlimited. Each tenant has isolated content, API keys, agent config, and branding. One PRISM instance, zero leakage.' },
  { q: 'What happens when I hit the agent run limit?', a: 'Pipeline runs queue but are not processed until the next billing cycle. You can upgrade to Pro at any time for unlimited runs.' },
  { q: 'Is there a free trial for Pro?', a: '14 days free with no credit card required. Full Pro access from day one — unlimited agents, 5 tenants, distribution integrations.' },
  { q: 'Can I self-host?', a: 'Enterprise tier includes an on-prem deployment option. The codebase is Payload v3 + Next.js 15 + PostgreSQL — standard stack, easy to host.' },
  { q: "What's the difference between daemon and tick worker modes?", a: 'Daemon: pg-boss long-poll, real-time latency, best for always-on dedicated hosts. Tick: serverless-friendly via Vercel Cron or POST /api/agents/tick, ≤60s latency. Switch between them with a single env var.' },
  { q: 'How is content isolated between tenants?', a: 'Row-level SQL WHERE clauses via tenantScopedRead / tenantScopedWrite access functions. Not application-level filtering — enforced at the database layer for every query.' },
  { q: 'What models do the agents use by default?', a: 'Writer and Editor use Claude Sonnet. All other agents use Claude Haiku. Image Agent uses DALL-E 3. All configurable per-agent, per-tenant via agentConfig JSON.' },
];

export default function PricingPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16 text-center">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Pricing</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
            Simple, transparent <span className="accent">pricing.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-xl mx-auto">
            Start free with all 10 agents. No credit card. No feature flags. Scale when you're ready.
          </p>
        </div>

        <div className="mb-16">
          <PricingCards />
        </div>

        <div className="mb-16">
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Full comparison
          </h2>
          <div className="rounded-xl border border-[var(--pulse-border)] overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[var(--pulse-border)] bg-surface-2">
                  <th className="text-left px-5 py-3 text-[10px] uppercase tracking-widest text-text-3 font-bold w-[40%]">Feature</th>
                  {['Starter', 'Pro', 'Enterprise'].map((h) => (
                    <th key={h} className="text-center px-4 py-3 text-[10px] uppercase tracking-widest text-text-3 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FEATURES.map((f) => (
                  <tr key={f.label} className="border-b border-[var(--pulse-border)] last:border-0 hover:bg-surface-2 transition-colors">
                    <td className="px-5 py-3 text-text-2">{f.label}</td>
                    <td className="px-4 py-3 text-center text-text-2">{f.starter}</td>
                    <td className="px-4 py-3 text-center text-indigo font-medium">{f.pro}</td>
                    <td className="px-4 py-3 text-center text-text-2">{f.enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mb-16 max-w-3xl">
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Frequently asked
          </h2>
          {FAQS.map((f) => <FaqItem key={f.q} q={f.q} a={f.a} />)}
        </div>

        <ClientLogos />
      </div>
    </main>
  );
}
