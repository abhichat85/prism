import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';

export const metadata = { title: 'Command · PRISM' };

async function getCommandData() {
  try {
    const payload = await getPayload({ config });
    const [briefs, posts, subscribers, agents] = await Promise.all([
      payload.find({ collection: 'content-briefs', limit: 0 }).catch(() => ({ totalDocs: 0 })),
      payload.find({ collection: 'posts', limit: 0 }).catch(() => ({ totalDocs: 0 })),
      payload.find({ collection: 'subscribers', limit: 0 }).catch(() => ({ totalDocs: 0 })),
      payload
        .find({
          collection: 'agents-config',
          where: { status: { equals: 'running' } },
          limit: 0,
        })
        .catch(() => ({ totalDocs: 0 })),
    ]);
    return {
      briefsPending: briefs.totalDocs ?? 0,
      postsPublished: posts.totalDocs ?? 0,
      subscribersTotal: subscribers.totalDocs ?? 0,
      agentsActive: agents.totalDocs ?? 0,
    };
  } catch {
    return {
      briefsPending: 0,
      postsPublished: 0,
      subscribersTotal: 0,
      agentsActive: 0,
    };
  }
}

/**
 * Command — the operator's daily landing screen.
 * KPIs at the top, activity feed and agent status below.
 */
export default async function CommandPage() {
  const data = await getCommandData();
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      <Topbar
        title="Command"
        meta={today}
        actions={
          <>
            <button type="button" className="btn btn--ghost">View all briefs</button>
            <button type="button" className="btn btn--primary">+ New brief</button>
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
          <KpiCard
            label="Published (30d)"
            value={data.postsPublished}
            delta="content shipped"
          />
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
            <ActivityItem dot="indigo" text="Welcome to the operator shell" time="just now" />
            <ActivityItem dot="green" text="Pulse design system applied" time="today" />
            <ActivityItem dot="amber" text="Configure your first agent to start surfacing briefs" time="—" />
          </div>
          <div className="card">
            <div className="card-section-label">Agents</div>
            <AgentRow icon="📝" name="Brief writer" status="idle" />
            <AgentRow icon="🔍" name="Research" status="idle" />
            <AgentRow icon="📊" name="Analytics" status="idle" />
            <AgentRow icon="📤" name="Distribution" status="idle" />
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
      <span className="dash-agent-row__icon" aria-hidden>{icon}</span>
      <span className="dash-agent-row__name">{name}</span>
      <span className={`pill pill--${status}`}>
        {status === 'running' ? '● Running' : '○ Idle'}
      </span>
    </div>
  );
}
