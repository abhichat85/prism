'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CMS_URL } from '@/lib/constants';

const TIERS = [
  {
    id: 'starter',
    name: 'Starter',
    monthlyPrice: 0,
    annualPrice: 0,
    description: '1 tenant, 50 agent runs/mo, 1,000 semantic search queries/mo, all 10 agents, review workflow, basic audit log.',
    cta: 'Get started free',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    monthlyPrice: 199,
    annualPrice: 166,
    description: '5 tenants, unlimited agent runs, unlimited search, priority email support, custom LLM providers, A/B headline testing, Strategy Agent, distribution integrations, full audit trail.',
    cta: 'Start free trial',
    highlighted: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    monthlyPrice: null,
    annualPrice: null,
    description: 'Unlimited tenants, SSO/SAML, audit API access, dedicated support, on-prem deployment, custom SLAs, bulk volume discounts, white-label options.',
    cta: 'Book a demo',
    highlighted: false,
  },
];

export function PricingCards() {
  const [annual, setAnnual] = useState(false);

  return (
    <div>
      {/* Billing Toggle */}
      <div className="flex items-center justify-center gap-3 mb-12">
        <span className={`text-[14px] font-medium ${!annual ? 'text-text-1' : 'text-text-3'}`}>Monthly</span>
        <button
          type="button"
          role="switch"
          aria-label="Billing period"
          aria-checked={annual}
          onClick={() => setAnnual((v) => !v)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo ${annual ? 'bg-indigo' : 'bg-surface-3'}`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${annual ? 'translate-x-6' : 'translate-x-1'}`}
          />
        </button>
        <span className={`text-[14px] font-medium ${annual ? 'text-text-1' : 'text-text-3'}`}>
          Annual
          <span className="ml-2 inline-flex items-center rounded-full bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-indigo">
            Save 17%
          </span>
        </span>
      </div>

      {/* Tier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TIERS.map((tier) => {
          const price = annual ? tier.annualPrice : tier.monthlyPrice;
          return (
            <div
              key={tier.id}
              className={`flex flex-col p-8 rounded-2xl border ${tier.highlighted ? 'border-2 border-[var(--pulse-indigo-border)] bg-[var(--pulse-indigo-dim)]' : 'border-[var(--pulse-border)] bg-surface-1'}`}
            >
              {tier.highlighted && (
                <div className="text-[10px] font-bold tracking-widest uppercase text-indigo mb-4">Most popular</div>
              )}
              <div className="mb-6">
                <div className="text-[22px] font-extrabold text-text-1 mb-1">{tier.name}</div>
                <div className="flex items-end gap-1">
                  {price !== null ? (
                    <>
                      <span className="text-[42px] font-extrabold text-text-1 leading-none">${price}</span>
                      <span className="text-[14px] text-text-3 mb-1">/mo</span>
                    </>
                  ) : (
                    <span className="text-[42px] font-extrabold text-text-1 leading-none">Custom</span>
                  )}
                </div>
                {annual && tier.annualPrice !== null && tier.annualPrice > 0 && (
                  <p className="text-[12px] text-text-3 mt-1">Billed annually (${tier.annualPrice * 12}/yr)</p>
                )}
              </div>
              <p className="text-[13px] text-text-2 leading-relaxed mb-8 flex-1">{tier.description}</p>
              <Button
                href={tier.id === 'enterprise' ? '/contact' : CMS_URL}
                variant={tier.highlighted ? 'primary' : 'outline'}
                size="sm"
              >
                {tier.cta} →
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
