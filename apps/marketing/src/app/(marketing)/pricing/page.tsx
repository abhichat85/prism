import type { Metadata } from 'next';
import { PricingTable } from '@/components/sections/PricingTable';
import { CtaBand } from '@/components/sections/CtaBand';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'PRISM pricing — Starter free, Pro at $199/mo, Enterprise custom. Pick the tier that matches your scale.',
};

const FAQ = [
  {
    q: 'What counts as an "AI run"?',
    a: 'One full content pipeline (Research → Writer → Editor → SEO → Image → Publish) on a single brief counts as one AI run. Repurpose and Translate pipelines each count as one additional run.',
  },
  {
    q: 'Can I bring my own model keys?',
    a: 'Yes. Pro and Enterprise tenants can plug in OpenAI, Anthropic, Google, Mistral, or any OpenAI-compatible endpoint via the per-tenant agent config.',
  },
  {
    q: 'Do you offer self-hosting?',
    a: 'On the Enterprise tier. PRISM ships with a Docker-Compose setup and a one-shot Postgres + pgvector seed for production deployments.',
  },
  {
    q: 'Is there a free trial of Pro?',
    a: '14-day Pro trial — no credit card required. Downgrades to Starter at the end if you do not upgrade.',
  },
];

export default function PricingPage() {
  return (
    <>
      <PricingTable />
      <section className="px-10 pb-24 max-w-3xl mx-auto">
        <h3 className="text-[22px] font-bold text-text-1 mb-8 -tracking-[0.02em]">Frequently asked</h3>
        <div className="space-y-3">
          {FAQ.map((item) => (
            <details
              key={item.q}
              className="bg-surface-1 border border-[var(--pulse-border)] rounded-lg p-5 group open:bg-surface-2"
            >
              <summary className="cursor-pointer text-[14px] font-semibold text-text-1 flex items-center justify-between">
                {item.q}
                <span className="text-indigo group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="mt-3 text-[13px] text-text-3 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
