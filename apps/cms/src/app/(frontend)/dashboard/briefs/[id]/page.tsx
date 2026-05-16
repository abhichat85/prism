import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import { Topbar } from '../../_components/Topbar';
import { BriefActions } from './BriefActions';
import { BriefDetailClient } from './BriefDetailClient';

type BriefDoc = {
  id: string | number;
  title?: string;
  status?: string;
  topic?: string;
  targetAudience?: string;
  keyPoints?: string;
  keywords?: { keyword: string }[];
  targetCollection?: string;
  tone?: string;
  source?: string;
  generatedByAgent?: boolean | { id: string | number; name?: string } | null;
  outline?: unknown;
  performanceContext?: unknown;
};

type StrategyDoc = {
  pillars?: { name: string; weight: number; description?: string }[];
  voiceTraits?: { trait: string }[];
};

async function getBrief(id: string): Promise<BriefDoc | null> {
  try {
    const payload = await getPayload({ config });
    const doc = (await payload.findByID({
      collection: 'content-briefs',
      id,
    })) as BriefDoc | null;
    return doc ?? null;
  } catch {
    return null;
  }
}

async function getStrategy(): Promise<StrategyDoc | null> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'strategy', limit: 1 });
    return (result.docs[0] as StrategyDoc | undefined) ?? null;
  } catch {
    return null;
  }
}

async function getSourceSignals(): Promise<{
  postsTotal: number;
  docsTotal: number;
}> {
  try {
    const payload = await getPayload({ config });
    const [postsResult, docsResult] = await Promise.all([
      payload.find({ collection: 'posts', limit: 0 }),
      payload.find({ collection: 'docs', limit: 0 }),
    ]);
    return {
      postsTotal: postsResult.totalDocs,
      docsTotal: docsResult.totalDocs,
    };
  } catch {
    return { postsTotal: 0, docsTotal: 0 };
  }
}

function matchPillar(
  pillars: StrategyDoc['pillars'],
  topic: string | undefined,
): string {
  if (!pillars || !topic) return '—';
  const topicLower = topic.toLowerCase();
  const match = pillars.find((p) => topicLower.includes(p.name.toLowerCase()));
  return match?.name ?? '—';
}

export default async function BriefDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [brief, strategy, signals] = await Promise.all([
    getBrief(id),
    getStrategy(),
    getSourceSignals(),
  ]);

  if (!brief) notFound();

  const statusKey = (brief.status ?? 'draft').replace('_', '');
  const pillKey =
    statusKey === 'inreview'
      ? 'review'
      : (statusKey as 'draft' | 'review' | 'approved' | 'suggested');
  const isAgentSuggested = brief.status === 'suggested';

  const pillarMatch = matchPillar(strategy?.pillars, brief.topic);
  const audienceMatch = brief.targetAudience ?? '—';
  const voiceMatch = brief.tone ?? '—';

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Content' },
          { label: 'Briefs' },
          { label: brief.title ?? 'Brief' },
        ]}
        actions={
          <BriefActions id={brief.id as number} status={brief.status ?? 'suggested'} />
        }
      />
      <div className="dash-editor fade-in">
        <div className="dash-editor__main">
          <BriefDetailClient
            id={brief.id as number}
            title={brief.title ?? ''}
            topic={brief.topic ?? ''}
            targetAudience={brief.targetAudience ?? ''}
            keyPoints={brief.keyPoints ?? ''}
            keywords={brief.keywords ?? []}
            isAgentSuggested={isAgentSuggested}
            targetCollection={brief.targetCollection ?? 'posts'}
            tone={brief.tone ?? 'professional'}
            outline={brief.outline ?? null}
            performanceContext={brief.performanceContext ?? null}
          />
        </div>

        <aside className="dash-editor__side">
          <SideSection label="Status">
            <SideRow
              k="Stage"
              v={
                <span className={`pill pill--${pillKey}`}>
                  {brief.status ?? 'draft'}
                </span>
              }
            />
            <SideRow
              k="Created by"
              v={isAgentSuggested ? 'Brief agent' : 'Human'}
            />
            <SideRow k="Target" v={brief.targetCollection ?? 'posts'} />
          </SideSection>
          <SideSection label="Strategy fit">
            <SideRow k="Pillar" v={pillarMatch} />
            <SideRow k="Audience" v={audienceMatch} />
            <SideRow k="Voice" v={voiceMatch} />
          </SideSection>
          <SideSection label="Source signals">
            <SideRow k="From posts" v={String(signals.postsTotal)} />
            <SideRow k="From docs" v={String(signals.docsTotal)} />
          </SideSection>
        </aside>
      </div>
    </>
  );
}

function SideSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="dash-side-section">
      <div className="card-section-label">{label}</div>
      {children}
    </div>
  );
}

function SideRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="dash-side-row">
      <span className="dash-side-row__k">{k}</span>
      <span className="dash-side-row__v">{v}</span>
    </div>
  );
}
