import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { AgentsPageClient } from './AgentsPageClient';

export const metadata = { title: 'Agents · PRISM' };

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
          <button type="button" className="btn btn--primary">
            + New agent
          </button>
        }
      />
      <div className="dash-content fade-in">
        <AgentsPageClient
          configured={configured}
          showTemplates={showTemplates}
          TEMPLATE_AGENTS={TEMPLATE_AGENTS}
        />
      </div>
    </>
  );
}
