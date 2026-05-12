'use client';

import { useState, useTransition } from 'react';
import { AgentConfigModal } from './AgentConfigModal';
import { runAgentAction } from './actions';
import type { AgentLastJob } from './page';

type AgentDoc = {
  id: number;
  name: string;
  type?: string;
  status?: string;
  description?: string;
  prompt?: string;
  model?: string;
  trigger?: string;
  cronSchedule?: string;
  lastRunAt?: string;
  metrics?: Record<string, unknown> | null;
};

type TemplateAgent = {
  type: string;
  name: string;
  description: string;
};

type ModalAgent = {
  id?: number;
  name?: string;
  type?: string;
  description?: string;
  prompt?: string;
  model?: string;
  trigger?: string;
  cronSchedule?: string;
};

const TYPE_ICONS: Record<string, string> = {
  'brief-writer': '📝',
  research: '🔍',
  analytics: '📊',
  distribution: '📤',
};

const TYPE_LABELS: Record<string, string> = {
  'brief-writer': 'Brief writer',
  research: 'Research',
  analytics: 'Analytics',
  distribution: 'Distribution',
};

const TYPE_STATS: Record<string, string[]> = {
  'brief-writer': ['briefs Generated', 'approval Rate', 'avg Quality'],
  research: ['sources Found', 'citations Used', 'avg Relevance'],
  analytics: ['reports Run', 'anomalies Found', 'data Points'],
  distribution: ['posts Shipped', 'channels Active', 'delivery Rate'],
};

function MetricsBlock({ metrics }: { metrics: Record<string, unknown> }) {
  const entries = Object.entries(metrics).filter(([, v]) => v !== null && v !== undefined);
  if (entries.length === 0) return null;

  return (
    <div
      style={{
        background: 'var(--surface-1)',
        borderRadius: 'var(--radius-md)',
        padding: '8px 12px',
        marginBottom: 12,
      }}
    >
      {entries.map(([k, v]) => (
        <div className="dash-side-row" key={k} style={{ padding: '3px 0' }}>
          <span className="dash-side-row__k" style={{ textTransform: 'capitalize' }}>
            {k.replace(/([A-Z])/g, ' $1').trim()}
          </span>
          <span className="dash-side-row__v">{String(v)}</span>
        </div>
      ))}
    </div>
  );
}

export function AgentsPageClient({
  configured,
  showTemplates,
  TEMPLATE_AGENTS,
  lastJobsById,
}: {
  configured: AgentDoc[];
  showTemplates: boolean;
  TEMPLATE_AGENTS: TemplateAgent[];
  lastJobsById?: Record<number, AgentLastJob | null>;
}) {
  const [modalAgent, setModalAgent] = useState<ModalAgent | null>(null);
  const [isPending, startTransition] = useTransition();

  const items: (AgentDoc | TemplateAgent)[] = showTemplates ? TEMPLATE_AGENTS : configured;

  return (
    <>
      {showTemplates && (
        <div className="ai-banner" style={{ marginBottom: 18 }}>
          <span className="ai-banner__dot pulse-dot" aria-hidden />
          <span className="ai-banner__text">
            <strong>No agents configured yet.</strong> Below are the four built-in templates.
            Click any to set it up.
          </span>
        </div>
      )}

      <div className="dash-agents-grid">
        {items.map((item, i) => {
          const doc = item as AgentDoc;
          const tmpl = item as TemplateAgent;
          const type = doc.type ?? tmpl.type;
          const status = showTemplates ? 'idle' : (doc.status ?? 'idle');
          const metrics = !showTemplates
            ? (doc.metrics as Record<string, unknown> | null | undefined)
            : null;

          return (
            <div key={doc.id ?? `template-${i}`} className="card">
              <div className="dash-agent-card__head">
                <div className="dash-agent-card__icon" aria-hidden>
                  {TYPE_ICONS[type ?? ''] ?? '🤖'}
                </div>
                <div className="dash-agent-card__info">
                  <h3>{doc.name ?? TYPE_LABELS[type ?? ''] ?? 'Agent'}</h3>
                  <p>{doc.description ?? tmpl.description ?? 'No description.'}</p>
                </div>
                <span className={`pill pill--${status === 'running' ? 'running' : 'idle'}`}>
                  {status === 'running' ? '● Running' : '○ Idle'}
                </span>
              </div>

              {!showTemplates && (
                <div style={{ background: 'var(--surface-1)', borderRadius: 'var(--radius-md)', padding: '8px 12px', marginBottom: 12 }}>
                  {(TYPE_STATS[type ?? ''] ?? ['runs', 'output', 'success Rate']).map((stat) => {
                    const key = stat.replace(/\s+/g, '');
                    const val = metrics?.[key] ?? metrics?.[stat] ?? '—';
                    return (
                      <div className="dash-side-row" key={stat} style={{ padding: '3px 0' }}>
                        <span className="dash-side-row__k" style={{ textTransform: 'capitalize' }}>{stat}</span>
                        <span className="dash-side-row__v">{String(val)}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {!showTemplates && doc.lastRunAt && (
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--text-4)',
                    fontFamily: 'var(--font-mono)',
                    marginBottom: 10,
                  }}
                >
                  Last run: {new Date(doc.lastRunAt).toLocaleString()}
                </div>
              )}

              {!showTemplates && (() => {
                const lj = lastJobsById?.[doc.id];
                if (!lj) return null;
                return (
                  <div
                    style={{
                      background: 'var(--surface-1)',
                      borderRadius: 'var(--radius-md)',
                      padding: '8px 12px',
                      marginBottom: 10,
                    }}
                  >
                    <div className="card-section-label" style={{ marginBottom: 6, fontSize: 9 }}>
                      Last output
                    </div>
                    {lj.status === 'running' && (
                      <div style={{ fontSize: 12, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span
                          className="pulse-dot"
                          style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-glow)', display: 'inline-block' }}
                          aria-hidden
                        />
                        Running…
                      </div>
                    )}
                    {lj.status === 'failed' && (
                      <div style={{ fontSize: 11, color: '#ff5555' }}>
                        <span className="pill pill--failed" style={{ fontSize: 9, marginRight: 6 }}>failed</span>
                        {lj.error?.slice(0, 180) ?? 'Unknown error'}
                      </div>
                    )}
                    {lj.status === 'completed' && lj.outputPreview && (
                      <>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 11,
                            color: 'var(--text-2)',
                            whiteSpace: 'pre-wrap',
                            lineHeight: 1.5,
                          }}
                        >
                          {lj.outputPreview}
                          {lj.outputPreview.length >= 200 ? '…' : ''}
                        </div>
                        <a
                          href={`/admin/collections/agent-jobs/${lj.id}`}
                          style={{ display: 'inline-block', marginTop: 6, fontSize: 10, color: 'var(--accent-glow)' }}
                        >
                          View full run →
                        </a>
                      </>
                    )}
                  </div>
                );
              })()}

              <div className="dash-agent-card__foot">
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() =>
                    setModalAgent(
                      showTemplates
                        ? { type: tmpl.type, name: tmpl.name, description: tmpl.description }
                        : {
                            id: doc.id,
                            name: doc.name,
                            type: doc.type,
                            description: doc.description,
                            prompt: doc.prompt,
                            model: doc.model,
                            trigger: doc.trigger,
                            cronSchedule: doc.cronSchedule,
                          },
                    )
                  }
                >
                  {showTemplates ? 'Set up' : 'Configure'}
                </button>
                {!showTemplates && (
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => startTransition(() => runAgentAction(doc.id))}
                    disabled={isPending}
                  >
                    {isPending ? '…' : 'Run now'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {modalAgent !== null && (
        <AgentConfigModal agent={modalAgent} onClose={() => setModalAgent(null)} />
      )}
    </>
  );
}
