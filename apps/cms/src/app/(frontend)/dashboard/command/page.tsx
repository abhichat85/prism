import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';

export const metadata = { title: 'Command · PRISM' };

type AuditEvent = {
  id: number;
  action?: string;
  collection?: string;
  docTitle?: string;
  actorType?: string;
  timestamp?: string;
};

type AgentDoc = {
  id: number;
  name: string;
  type?: string;
  status?: string;
};

const TYPE_ICONS: Record<string, string> = {
  'brief-writer': '📝',
  research: '🔍',
  analytics: '📊',
  distribution: '📤',
};

async function getCommandData() {
  try {
    const payload = await getPayload({ config });
    const [briefs, posts, subscribers, activeAgents, recentEvents, allAgents] =
      await Promise.all([
        payload
          .find({
            collection: 'content-briefs',
            where: { status: { equals: 'suggested' } },
            limit: 0,
          })
          .catch(() => ({ totalDocs: 0 })),
        payload.find({ collection: 'posts', limit: 0 }).catch(() => ({ totalDocs: 0 })),
        payload
          .find({ collection: 'subscribers', limit: 0 })
          .catch(() => ({ totalDocs: 0 })),
        payload
          .find({
            collection: 'agents-config',
            where: { status: { equals: 'running' } },
            limit: 0,
          })
          .catch(() => ({ totalDocs: 0 })),
        payload
          .find({
            collection: 'audit-events',
            sort: '-timestamp',
            limit: 5,
            overrideAccess: true,
          })
          .catch(() => ({ docs: [] })),
        payload
          .find({ collection: 'agents-config', limit: 10 })
          .catch(() => ({ docs: [] })),
      ]);

    return {
      briefsPending: briefs.totalDocs ?? 0,
      postsPublished: posts.totalDocs ?? 0,
      subscribersTotal: subscribers.totalDocs ?? 0,
      agentsActive: activeAgents.totalDocs ?? 0,
      recentEvents: (recentEvents.docs ?? []) as AuditEvent[],
      agents: (allAgents.docs ?? []) as AgentDoc[],
    };
  } catch {
    return {
      briefsPending: 0,
      postsPublished: 0,
      subscribersTotal: 0,
      agentsActive: 0,
      recentEvents: [] as AuditEvent[],
      agents: [] as AgentDoc[],
    };
  }
}

function actorDot(actorType?: string): 'green' | 'amber' | 'indigo' {
  if (actorType === 'agent') return 'indigo';
  if (actorType === 'system') return 'amber';
  return 'green';
}

function relativeTime(ts?: string): string {
  if (!ts) return '—';
  const diff = Date.now() - new Date(ts).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default async function CommandPage() {
  const data = await getCommandData();
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const feedItems: Array<{ dot: 'green' | 'amber' | 'indigo'; text: string; time: string }> =
    data.recentEvents.length > 0
      ? data.recentEvents.map((e) => ({
          dot: actorDot(e.actorType),
          text: `${e.action ?? 'action'} · ${e.docTitle ?? e.collection ?? '—'}`,
          time: relativeTime(e.timestamp),
        }))
      : [
          { dot: 'indigo', text: 'Welcome to the operator shell', time: 'just now' },
          { dot: 'green', text: 'Pulse design system applied', time: 'today' },
          {
            dot: 'amber',
            text: 'Configure your first agent to start surfacing briefs',
            time: '—',
          },
        ];

  const agentRows =
    data.agents.length > 0
      ? data.agents.map((a) => ({
          icon: TYPE_ICONS[a.type ?? ''] ?? '🤖',
          name: a.name,
          status: (a.status ?? 'idle') as 'running' | 'idle',
        }))
      : [
          { icon: '📝', name: 'Brief writer', status: 'idle' as const },
          { icon: '🔍', name: 'Research', status: 'idle' as const },
          { icon: '📊', name: 'Analytics', status: 'idle' as const },
          { icon: '📤', name: 'Distribution', status: 'idle' as const },
        ];

  return (
    <>
      <Topbar
        title="Command"
        meta={today}
        actions={
          <>
            <a href="/dashboard/briefs" className="btn btn--ghost">
              View all briefs
            </a>
            <button type="button" className="btn btn--primary">
              + New brief
            </button>
          </>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-kpis">
          <KpiCard
            label="Briefs pending"
            value={data.briefsPending}
            accent
            delta={data.briefsPending > 0 ? 'needs review' : 'all caught up'}
          />
          <KpiCard label="Published (30d)" value={data.postsPublished} delta="content shipped" />
          <KpiCard
            label="Subscribers"
            value={data.subscribersTotal.toLocaleString()}
            delta="audience"
          />
          <KpiCard
            label="Agents active"
            value={data.agentsActive}
            accent
            delta={data.agentsActive > 0 ? 'running now' : 'all idle'}
            deltaNegative={data.agentsActive === 0}
          />
        </div>

        <div className="dash-lower">
          <div className="card">
            <div className="card-section-label">Activity feed</div>
            {feedItems.map((item, i) => (
              <ActivityItem key={i} dot={item.dot} text={item.text} time={item.time} />
            ))}
          </div>
          <div className="card">
            <div className="card-section-label">Agents</div>
            {agentRows.map((row, i) => (
              <AgentRow key={i} icon={row.icon} name={row.name} status={row.status} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function ActivityItem({
  dot,
  text,
  time,
}: {
  dot: 'green' | 'amber' | 'indigo';
  text: string;
  time: string;
}) {
  const dotColor =
    dot === 'green'
      ? 'var(--success)'
      : dot === 'amber'
        ? 'var(--warning)'
        : 'var(--accent-glow)';
  return (
    <div className="dash-feed-item">
      <span className="dash-feed-item__dot" style={{ background: dotColor }} aria-hidden />
      <span className="dash-feed-item__text">{text}</span>
      <span className="dash-feed-item__time">{time}</span>
    </div>
  );
}

function AgentRow({
  icon,
  name,
  status,
}: {
  icon: string;
  name: string;
  status: 'running' | 'idle';
}) {
  return (
    <div className="dash-agent-row">
      <span className="dash-agent-row__icon" aria-hidden>
        {icon}
      </span>
      <span className="dash-agent-row__name">{name}</span>
      <span className={`pill pill--${status}`}>
        {status === 'running' ? '● Running' : '○ Idle'}
      </span>
    </div>
  );
}
