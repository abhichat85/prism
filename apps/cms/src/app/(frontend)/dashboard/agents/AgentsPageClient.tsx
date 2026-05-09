'use client';

import { useState } from 'react';
import { AgentConfigModal } from './AgentConfigModal';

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
}: {
  configured: AgentDoc[];
  showTemplates: boolean;
  TEMPLATE_AGENTS: TemplateAgent[];
}) {
  const [modalAgent, setModalAgent] = useState<ModalAgent | null>(null);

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

              {metrics && Object.keys(metrics).length > 0 && (
                <MetricsBlock metrics={metrics} />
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
                  <button type="button" className="btn btn--ghost">
                    Run now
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
