import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { PillarsEditor, VoiceTraitEditor } from './StrategyClient';
import { InitStrategyButton } from './InitStrategyButton';
import { BrandStatementEditor } from './BrandStatementEditor';
import { ScanButton } from './ScanButton';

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
  id: number;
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
  const strategyId = strategy?.id ?? null;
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
          strategyId !== null ? (
            <>
              <ScanButton />
              <button type="button" className="btn btn--primary">+ Pillar</button>
            </>
          ) : null
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-strategy">
          {/* Brand statement — spans full width when present */}
          {strategyId !== null && (
            <div className="card" style={{ gridColumn: '1 / -1' }}>
              <div className="card-section-label">Brand statement</div>
              <BrandStatementEditor strategyId={strategyId} initialText={brandText} />
            </div>
          )}

          {/* Pillars */}
          <div className="card">
            <div className="card-section-label">Content pillars</div>
            {strategyId !== null ? (
              <PillarsEditor strategyId={strategyId} pillars={pillars} />
            ) : (
              <div className="empty-state">
                <div style={{ fontSize: 32, marginBottom: 12 }}>💡</div>
                <h3>No strategy set up yet</h3>
                <p>
                  Define content pillars and voice traits to guide your entire content pipeline.
                </p>
                <InitStrategyButton />
              </div>
            )}
          </div>

          {/* Voice & tone */}
          <div className="card">
            <div className="card-section-label">Voice &amp; tone</div>
            {strategyId !== null ? (
              <VoiceTraitEditor strategyId={strategyId} traits={traits} />
            ) : (
              <p className="dash-editor__text dash-editor__text--muted">
                Initialize strategy to enable voice editing.
              </p>
            )}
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
