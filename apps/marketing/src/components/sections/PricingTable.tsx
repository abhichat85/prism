import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface Tier {
  id: string;
  name: string;
  price: string;
  cadence: string;
  highlight?: boolean;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
}

const TIERS: Tier[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    cadence: '/month',
    features: [
      '1 tenant',
      '50 AI runs / month',
      '500 MB embeddings',
      'Community support',
    ],
    ctaLabel: 'Start free',
    ctaHref: '/contact',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$199',
    cadence: '/month',
    highlight: true,
    features: [
      'Unlimited tenants',
      '5,000 AI runs / month',
      '50 GB embeddings',
      'Custom agent config',
      'Priority email support',
    ],
    ctaLabel: 'Start Pro',
    ctaHref: '/contact',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    cadence: '',
    features: [
      'Volume AI runs',
      'On-prem option',
      'SOC 2 audit log',
      'Dedicated infra',
      'White-glove onboarding',
    ],
    ctaLabel: 'Book a call',
    ctaHref: '/contact',
  },
];

export function PricingTable() {
  return (
    <section className="px-10 py-24 max-w-6xl mx-auto">
      <div className="text-center mb-14">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Pricing
        </div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
          Three tiers. <span className="accent">No surprises.</span>
        </h2>
        <p className="text-[15px] text-text-2 max-w-xl mx-auto">
          Pick the tier that matches your scale. Upgrade in-app at any time. Solo and OSS use cases get the Starter tier free, forever.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {TIERS.map((t) => (
          <div
            key={t.id}
            data-testid={`tier-${t.id}`}
            className={[
              'rounded-xl p-7 flex flex-col',
              t.highlight
                ? 'bg-surface-2 border border-[var(--pulse-indigo-border)] ring-1 ring-[var(--pulse-indigo-border)]'
                : 'bg-surface-1 border border-[var(--pulse-border)]',
            ].join(' ')}
          >
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-[15px] font-bold text-text-1">{t.name}</h3>
              {t.highlight && <Badge tone="indigo">most popular</Badge>}
            </div>
            <div className="mb-6">
              <span className="text-[40px] font-extrabold text-text-1 -tracking-[0.03em]">{t.price}</span>
              {t.cadence && <span className="text-[13px] text-text-3 ml-1">{t.cadence}</span>}
            </div>
            <ul className="space-y-2.5 mb-8 flex-1">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px] text-text-2">
                  <span className="text-indigo mt-0.5">✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Button
              href={t.ctaHref}
              variant={t.highlight ? 'primary' : 'ghost'}
              className="w-full justify-center"
            >
              {t.ctaLabel}
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
