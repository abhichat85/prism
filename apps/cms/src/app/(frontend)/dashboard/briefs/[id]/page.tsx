import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';
import { Topbar } from '../../_components/Topbar';

type BriefDoc = {
  id: string | number;
  title?: string;
  status?: string;
  topic?: string;
  targetAudience?: string;
  keyPoints?: string;
  keywords?: { keyword: string }[];
  targetCollection?: string;
  generatedByAgent?: boolean | { id: string | number; name?: string } | null;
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

export default async function BriefDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const brief = await getBrief(id);

  if (!brief) notFound();

  const statusKey = (brief.status ?? 'draft').replace('_', '');
  const pillKey =
    statusKey === 'inreview'
      ? 'review'
      : (statusKey as 'draft' | 'review' | 'approved' | 'suggested');
  const isAgentSuggested = brief.status === 'suggested';

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Content' },
          { label: 'Briefs' },
          { label: brief.title ?? 'Brief' },
        ]}
        actions={
          <>
            <button type="button" className="btn btn--ghost">Reject</button>
            <button type="button" className="btn btn--ghost">Save draft</button>
            <button type="button" className="btn btn--primary">Approve & assign</button>
          </>
        }
      />
      <div className="dash-editor fade-in">
        <div className="dash-editor__main">
          {isAgentSuggested && (
            <div className="ai-banner">
              <span className="ai-banner__dot pulse-dot" aria-hidden />
              <span className="ai-banner__text">
                <strong>Brief writer agent</strong> · Suggested based on your
                strategy. Review the brief, edit if needed, then approve to
                promote it to a draft in <code>{brief.targetCollection ?? 'posts'}</code>.
              </span>
            </div>
          )}

          <h1 className="dash-editor__title">{brief.title ?? 'Untitled brief'}</h1>
          <div className="dash-editor__subtitle">
            Brief detail · review before approval
          </div>

          <section className="dash-editor__section">
            <div className="card-section-label">Topic</div>
            <p className="dash-editor__text">{brief.topic ?? '—'}</p>
          </section>

          <section className="dash-editor__section">
            <div className="card-section-label">Target audience</div>
            <p className="dash-editor__text dash-editor__text--muted">
              {brief.targetAudience ?? '—'}
            </p>
          </section>

          <section className="dash-editor__section">
            <div className="card-section-label">Key points</div>
            <p className="dash-editor__text" style={{ whiteSpace: 'pre-line' }}>
              {brief.keyPoints ?? '—'}
            </p>
          </section>

          {brief.keywords && brief.keywords.length > 0 && (
            <section className="dash-editor__section">
              <div className="card-section-label">Keywords</div>
              <div className="dash-keywords">
                {brief.keywords.map((k, i) => (
                  <span key={i} className="dash-keyword">
                    {k.keyword}
                  </span>
                ))}
              </div>
            </section>
          )}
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
          </SideSection>
          <SideSection label="Strategy fit">
            <SideRow k="Pillar" v="—" />
            <SideRow k="Audience" v="—" />
            <SideRow k="Voice" v="—" />
          </SideSection>
          <SideSection label="Source signals">
            <SideRow k="From posts" v="—" />
            <SideRow k="From docs" v="—" />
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
