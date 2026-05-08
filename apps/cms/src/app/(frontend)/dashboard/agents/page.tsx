import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Agents · PRISM' };

type AgentDoc = {
  id: string | number;
  name: string;
  type?: string;
  status?: string;
  description?: string;
  lastRunAt?: string;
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

const TEMPLATE_AGENTS = [
  {
    type: 'brief-writer',
    name: 'Brief writer',
    description: 'Generates content briefs from strategy pillars and recent activity.',
  },
  {
    type: 'research',
    name: 'Research agent',
    description: 'Pulls relevant references and sources for upcoming briefs.',
  },
  {
    type: 'analytics',
    name: 'Analytics agent',
    description: 'Surfaces patterns and anomalies in published content performance.',
  },
  {
    type: 'distribution',
    name: 'Distribution agent',
    description: 'Schedules and ships approved content across configured channels.',
  },
];

async function getAgents(): Promise<AgentDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'agents-config', limit: 50 });
    return result.docs as AgentDoc[];
  } catch {
    return [];
  }
}

export default async function AgentsPage() {
  const configured = await getAgents();
  const showTemplates = configured.length === 0;

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Operator' }, { label: 'Agents' }]}
        title="Agents"
        actions={
          <>
            <button type="button" className="btn btn--ghost">Templates</button>
            <button type="button" className="btn btn--primary">+ New agent</button>
          </>
        }
      />
      <div className="dash-content fade-in">
        {showTemplates && (
          <div className="ai-banner" style={{ marginBottom: 18 }}>
            <span className="ai-banner__dot pulse-dot" aria-hidden />
            <span className="ai-banner__text">
              <strong>No agents configured yet.</strong> Below are the four
              built-in templates. Click any to set it up.
            </span>
          </div>
        )}

        <div className="dash-agents-grid">
          {(showTemplates ? TEMPLATE_AGENTS : configured).map((agent, i) => {
            const type = (agent as AgentDoc).type ?? (agent as { type: string }).type;
            const status =
              (agent as AgentDoc).status ?? (showTemplates ? 'idle' : 'idle');
            return (
              <div
                key={(agent as AgentDoc).id ?? `template-${i}`}
                className="card"
              >
                <div className="dash-agent-card__head">
                  <div className="dash-agent-card__icon" aria-hidden>
                    {TYPE_ICONS[type ?? ''] ?? '🤖'}
                  </div>
                  <div className="dash-agent-card__info">
                    <h3>{(agent as AgentDoc).name ?? TYPE_LABELS[type ?? ''] ?? 'Agent'}</h3>
                    <p>{(agent as AgentDoc).description ?? 'No description.'}</p>
                  </div>
                  <span className={`pill pill--${status === 'running' ? 'running' : 'idle'}`}>
                    {status === 'running' ? '● Running' : '○ Idle'}
                  </span>
                </div>
                <div className="dash-agent-card__foot">
                  <button type="button" className="btn btn--ghost">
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
      </div>
    </>
  );
}
