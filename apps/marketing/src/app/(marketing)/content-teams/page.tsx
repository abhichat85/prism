import { FeatureRow } from './components/FeatureRow';
import { ContentBriefMockup } from '@/components/mockups/ContentBriefMockup';
import { ReviewQueueMockup } from '@/components/mockups/ReviewQueueMockup';
import { AgentActivityMockup } from '@/components/mockups/AgentActivityMockup';
import { Button } from '@/components/ui/Button';
import { CMS_URL } from '@/lib/constants';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Content Teams — PRISM',
  description: 'Your content team just got 10 new specialists. AI pipeline, review workflows, brand voice, A/B testing.',
};

export default function ContentTeamsPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">For content teams</div>
          <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05] max-w-4xl">
            Your team just got<br />
            <span className="accent">10 new specialists.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mb-6">
            You're managing 6 tools, 3 freelancers, and a Notion board. Meanwhile, your competitors are publishing daily with AI. You need an autonomous content engine, not another editor plugin.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href={CMS_URL} size="lg">Start publishing faster →</Button>
            <Button href="/pricing" variant="ghost" size="lg">See pricing</Button>
          </div>
        </div>

        <div className="mb-20">
          <FeatureRow
            title="AI Content Pipeline"
            blurb="Brief in 30 seconds. 10 agents run autonomously — Research, Writer, Editor, Brand Voice, Fact-Check, SEO, Headline, Image. Review-ready in 48 seconds. You click publish. ISR delivers it live in 6 seconds."
          >
            <AgentActivityMockup />
          </FeatureRow>

          <FeatureRow
            title="4 Tone Modes"
            blurb="Professional (800–1200w), conversational (600–1000w), technical (1000–1500w), storytelling (1200–1800w). Each calibrated to its natural word count. Choose per brief."
          >
            <ContentBriefMockup />
          </FeatureRow>

          <FeatureRow
            title="Brand Voice Agent"
            blurb="Upload your brand rubric as rich text — vocabulary, persona, what to avoid, examples of ideal tone. Every piece of content that passes through Brand Voice Agent matches your standards. Not close. Matches."
          />

          <FeatureRow
            title="Review Workflow"
            blurb="Draft → In Review → Approved → Published. A publish gate hook blocks premature publishing — content can't go live unless reviewStatus is approved. Editors get email notifications the moment a post is ready for review."
          >
            <ReviewQueueMockup />
          </FeatureRow>

          <FeatureRow
            title="Fact-Check Agent"
            blurb="Every claim in every draft is validated against the Research Agent's findings. Four severity levels: unsupported, vague, contradicted, outdated. Catches what your readers would catch — before they see it."
          />

          <FeatureRow
            title="Headline A/B Testing"
            blurb="The Headline Agent generates 5 variants in 5 styles — curiosity, data-led, how-to, question, bold. All 5 rotate for visitors automatically. Statistical significance required: 1,000+ impressions and 10%+ CTR advantage. Winner auto-promoted. You never think about headlines again."
          />

          <FeatureRow
            title="Repurposer Agent"
            blurb="One published article becomes a LinkedIn post (1,200–1,500 chars), a Twitter thread (8–12 tweets, auto-threaded at sentence boundaries), and a newsletter draft (subject + preheader + body). No copy-pasting. No reformatting. Instant."
          />

          <FeatureRow
            title="Strategy Agent"
            blurb="Wakes up at 6am UTC every morning (configurable). Scrapes your competitor URLs. Identifies content gaps using pgvector semantic similarity — gaps score on novelty, competitor frequency, and performance proxy. Generates briefs. You arrive to a prioritized content calendar."
          />
        </div>

        {/* Testimonial */}
        <div className="my-12 p-8 rounded-2xl bg-surface-1 border border-[var(--pulse-border)] text-center max-w-3xl mx-auto">
          <blockquote>
            <p className="text-[18px] font-medium text-text-1 leading-relaxed italic mb-4">
              "We went from publishing two posts a week to twelve — same team, same headcount. PRISM handles the research, the writing, the SEO. We just review and approve."
            </p>
            <footer className="text-[13px] text-text-3">
              <cite className="not-italic font-semibold text-text-2">Sarah Chen</cite> · Content Lead, Polaris
            </footer>
          </blockquote>
        </div>

        <div className="text-center p-12 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
            Ready to publish more?
          </h2>
          <p className="text-[16px] text-text-2 max-w-lg mx-auto mb-8 leading-relaxed">
            Free to start. No credit card. All 10 agents available from day one.
          </p>
          <Button href={CMS_URL} size="lg">Get started free →</Button>
        </div>
      </div>
    </main>
  );
}
