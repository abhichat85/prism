import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Strategy · PRISM' };

type LexicalNode = {
  type?: string;
  text?: string;
  children?: LexicalNode[];
};

function lexicalToText(node: LexicalNode | unknown): string {
  if (!node || typeof node !== 'object') return '';
  const n = node as LexicalNode;
  if (n.type === 'text' && n.text) return n.text;
  if (!Array.isArray(n.children)) return '';
  return n.children.map(lexicalToText).join(' ');
}

type StrategyDoc = {
  brandStatement?: { root?: LexicalNode };
  pillars?: { name: string; weight: number; description?: string }[];
  voiceTraits?: { trait: string }[];
};

async function getStrategy(): Promise<StrategyDoc | null> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'strategy', limit: 1 });
    return (result.docs[0] as StrategyDoc) ?? null;
  } catch {
    return null;
  }
}

export default async function StrategyPage() {
  const strategy = await getStrategy();
  const pillars = strategy?.pillars ?? [];
  const traits = strategy?.voiceTraits ?? [];
  const brandText = strategy?.brandStatement?.root
    ? lexicalToText(strategy.brandStatement.root).trim()
    : '';

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Operator' }, { label: 'Strategy' }]}
        title="Strategy"
        actions={
          <>
            <button type="button" className="btn btn--ghost">Edit voice</button>
            <button type="button" className="btn btn--primary">+ Pillar</button>
          </>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-strategy">
          {/* Brand statement — spans full width when present */}
          {brandText && (
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="card-section-label">Brand statement</div>
              <p
                className="dash-editor__text"
                style={{ fontStyle: 'italic', lineHeight: 1.65 }}
              >
                &ldquo;{brandText}&rdquo;
              </p>
            </div>
          )}

          {/* Pillars */}
          <div className="card">
            <div className="card-section-label">Content pillars</div>
            {pillars.length === 0 ? (
              <p className="dash-editor__text dash-editor__text--muted">
                No pillars set yet. Add one to start guiding your content mix.
              </p>
            ) : (
              pillars.map((p, i) => (
                <div key={i} className="dash-pillar">
                  <div className="dash-pillar__bar" />
                  <div className="dash-pillar__name">{p.name}</div>
                  <div className="dash-pillar__pct">{p.weight}%</div>
                </div>
              ))
            )}
          </div>

          {/* Voice & tone */}
          <div className="card">
            <div className="card-section-label">Voice &amp; tone</div>
            {traits.length === 0 ? (
              <p className="dash-editor__text dash-editor__text--muted">
                No voice traits set yet. Define a few words that shape every brief.
              </p>
            ) : (
              <div>
                {traits.map((t, i) => (
                  <span key={i} className="dash-trait">
                    {t.trait}
                  </span>
                ))}
              </div>
            )}
            <p
              style={{
                fontSize: 11,
                color: 'var(--text-4)',
                marginTop: 14,
                lineHeight: 1.5,
              }}
            >
              Agents reference this when generating briefs. Edit to retune the whole pipeline.
            </p>
          </div>

          {/* Calendar */}
          <div className="card">
            <div className="card-section-label">This month</div>
            <p className="dash-editor__text dash-editor__text--muted">
              Calendar view coming soon. Until then, the briefs queue is your map.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
