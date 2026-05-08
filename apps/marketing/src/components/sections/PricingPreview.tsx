// apps/marketing/src/components/sections/PricingPreview.tsx
import Link from 'next/link';

interface Tier { name: string; price: string; per?: string; blurb: string; bullets: string[]; highlight?: boolean; ctaLabel: string; ctaHref: string; }

const TIERS: Tier[] = [
  { name: 'Starter', price: '$0', per: '/mo', blurb: 'Everything you need to evaluate PRISM end-to-end.', bullets: ['1 tenant', '50 agent runs/mo', 'Community support', 'All 10 agents'], ctaLabel: 'Start free', ctaHref: '/pricing' },
  { name: 'Pro', price: '$199', per: '/mo', blurb: 'For teams shipping content daily.', bullets: ['5 tenants', 'Unlimited agent runs', 'Priority support', 'Bring-your-own LLM providers', 'A/B testing'], highlight: true, ctaLabel: 'Start 14-day trial', ctaHref: '/pricing' },
  { name: 'Enterprise', price: 'Custom', blurb: 'Infrastructure for the whole organization.', bullets: ['Unlimited tenants', 'SSO / SAML', 'Audit API access', 'Dedicated support', 'On-prem option'], ctaLabel: 'Talk to sales', ctaHref: '/contact' },
];

export function PricingPreview() {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Pricing</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1">Simple pricing.</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {TIERS.map((t) => (
            <div key={t.name} className={`p-7 rounded-xl flex flex-col ${t.highlight ? 'bg-[var(--pulse-indigo-dim)] border-2 border-[var(--pulse-indigo-border)]' : 'bg-surface-1 border border-[var(--pulse-border)]'}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[14px] font-bold text-text-1">{t.name}</div>
                {t.highlight && <span className="text-[9px] uppercase tracking-widest font-bold text-indigo bg-canvas px-2 py-0.5 rounded">Most popular</span>}
              </div>
              <div className="flex items-baseline gap-1 mb-3">
                <span className="text-[36px] font-extrabold -tracking-[0.03em] text-text-1">{t.price}</span>
                {t.per && <span className="text-[13px] text-text-3">{t.per}</span>}
              </div>
              <p className="text-[13px] text-text-2 mb-5 leading-relaxed">{t.blurb}</p>
              <ul className="space-y-2 mb-6 flex-1">
                {t.bullets.map((b) => (
                  <li key={b} className="flex gap-2 text-[13px] text-text-2">
                    <span className="text-indigo shrink-0">✓</span><span>{b}</span>
                  </li>
                ))}
              </ul>
              <Link href={t.ctaHref} className={`block text-center px-5 py-2.5 rounded-md text-[13px] font-bold transition-colors ${t.highlight ? 'bg-indigo text-white hover:bg-indigo-hover' : 'bg-surface-2 text-text-1 border border-[var(--pulse-border)] hover:bg-surface-3'}`}>{t.ctaLabel}</Link>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link href="/pricing" className="text-[13px] text-indigo hover:underline">See full pricing →</Link>
        </div>
      </div>
    </section>
  );
}
