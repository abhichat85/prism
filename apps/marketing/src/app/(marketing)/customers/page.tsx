import { ProjectCard } from './components/ProjectCard';
import { ClientLogos } from '@/components/sections/ClientLogos';
import { Button } from '@/components/ui/Button';
import { CMS_URL } from '@/lib/constants';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customers — PRISM',
  description: '7 products. One content engine. See how the Praxiom suite uses PRISM to power content at scale.',
};

const PROJECTS = [
  {
    name: 'Praxiom',
    what: 'Product intelligence platform',
    usage: 'Blog, docs, changelog, and research reports — all AI-generated. Heavy Strategy Agent use for competitive content. Multi-tenant: 3 workspaces sharing one PRISM instance.',
    collections: ['Posts', 'Docs', 'Pages', 'Case Studies'],
    quote: 'The Strategy Agent generates briefs while we sleep. We arrive to a prioritized content calendar every morning.',
    author: 'Abhishek Chatterjee',
    role: 'Founder, Praxiom',
  },
  {
    name: 'Polaris',
    what: 'Product analytics platform',
    usage: 'Technical docs, API reference, and integration guides. SEO Agent drives organic traffic for developer-targeted keywords. Translator Agent serves docs in 4 languages.',
    collections: ['Docs', 'Snippets', 'Newsletters'],
    quote: 'PRISM cut our content cycle from three weeks to three hours. The Brand Voice Agent matches our editorial standards better than half our writers.',
    author: 'Sasha Reyes',
    role: 'Head of Content, Polaris',
  },
  {
    name: 'Pulse',
    what: 'Design system by Praxiom',
    usage: 'Component docs, design tokens reference, changelog, and migration guides. Brand Voice Agent ensures consistent Pulse terminology across every doc.',
    collections: ['Docs', 'Snippets', 'Pages'],
    quote: "The Brand Voice Agent is the only tool we've found that actually respects our terminology rubric instead of inventing synonyms.",
    author: 'Hiroshi Tanaka',
    role: 'Design Lead, Pulse',
  },
  {
    name: 'Einstein Labs',
    what: 'Engineering studio',
    usage: 'Case studies, project showcases, and team blog. Repurposer Agent distributes every case study to LinkedIn and newsletter automatically.',
    collections: ['Posts', 'Case Studies', 'Newsletters'],
    quote: 'One published case study becomes a LinkedIn post, a Twitter thread, and a newsletter draft — all in 30 seconds, all in our voice.',
    author: 'Marcus Chen',
    role: 'Studio Lead, Einstein Labs',
  },
  {
    name: 'Pylon',
    what: 'Developer toolkit',
    usage: 'API docs, tutorials, and snippets library. @prism/core Consumer SDK powers the docs site with ISR. Content delivered in under 6 seconds after publish.',
    collections: ['Docs', 'Snippets', 'Posts'],
    quote: 'Multi-tenant out of the box meant we shipped to four customer sites in a single weekend. The semantic search alone justified the migration.',
    author: 'Daniel Kim',
    role: 'Engineering Lead, Pylon',
  },
  {
    name: 'Parallax',
    what: 'Infrastructure platform',
    usage: 'Status page content, incident post-mortems, and infrastructure blog. Fact-Check Agent validates every technical claim before publish.',
    collections: ['Posts', 'Pages'],
    quote: "Fact-Check Agent caught two outdated performance claims in our infrastructure docs before they went live. That's exactly the kind of safety net we needed.",
    author: 'Zara Ahmed',
    role: 'Platform Lead, Parallax',
  },
  {
    name: 'Abhishek.dev',
    what: "Abhishek's personal blog and portfolio",
    usage: 'Long-form technical writing, project showcases, and personal essays. Full AI pipeline on every post. Semantic search surfaces related reading for visitors.',
    collections: ['Posts', 'Case Studies', 'Pages'],
    quote: "I've published more this year than the prior three years combined. And the quality is higher. The system handles everything after the brief.",
    author: 'Abhishek Chatterjee',
    role: 'Founder, Praxiom Suite',
  },
];

export default function CustomersPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-20 text-center">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Our customers</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
            7 products.<br />
            <span className="accent">One content engine.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mx-auto">
            PRISM was built to power a multi-product suite. These are the seven Praxiom products running on PRISM today — each one is both a customer and proof of concept.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-20">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.name} {...p} />
          ))}
        </div>

        <ClientLogos />

        <div className="mt-20 text-center p-12 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
            Join them.
          </h2>
          <p className="text-[16px] text-text-2 leading-relaxed max-w-xl mx-auto mb-8">
            Get started in minutes. No credit card required. All 10 agents available from day one.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button href={CMS_URL} size="lg">Get started free →</Button>
            <Button href="/pricing" variant="ghost" size="lg">See pricing</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
