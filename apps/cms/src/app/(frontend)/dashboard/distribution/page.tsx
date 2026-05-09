import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Distribution · PRISM' };

type DistDoc = {
  id: string | number;
  channel?: string;
  status?: string;
  scheduledAt?: string;
  type?: string;
};

const CHANNEL_TYPES = [
  { icon: '📧', type: 'email', label: 'Email newsletter' },
  { icon: '📡', type: 'rss', label: 'RSS feed' },
  { icon: '🔗', type: 'webhook', label: 'Webhook' },
  { icon: '📣', type: 'social', label: 'Social syndication' },
];

async function getDistributions(): Promise<DistDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'distributions',
      limit: 50,
      sort: '-scheduledAt',
    });
    return result.docs as DistDoc[];
  } catch {
    return [];
  }
}

export default async function DistributionPage({
  searchParams,
}: {
  searchParams?: { tab?: string };
}) {
  const tab = searchParams?.tab === 'schedule' ? 'schedule' : 'channels';
  const dists = await getDistributions();

  // Split into upcoming (scheduled) and sent
  const upcoming = dists.filter(
    (d) => d.status !== 'sent' && d.scheduledAt && new Date(d.scheduledAt) > new Date(),
  );
  const sent = dists.filter((d) => d.status === 'sent');

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Distribution' }]}
        title="Distribution"
        actions={
          <button type="button" className="btn btn--primary">
            + Channel
          </button>
        }
      />
      <div className="dash-content fade-in">
        {/* Tabs */}
        <div className="dash-filter-bar" style={{ marginBottom: 18 }}>
          <a
            href="/dashboard/distribution?tab=channels"
            className={`dash-chip ${tab === 'channels' ? 'is-active' : ''}`}
          >
            Channels
          </a>
          <a
            href="/dashboard/distribution?tab=schedule"
            className={`dash-chip ${tab === 'schedule' ? 'is-active' : ''}`}
          >
            Schedule
          </a>
        </div>

        {tab === 'channels' ? (
          // ─── Channels tab ────────────────────────────────────────────────
          <div>
            {/* Channel type cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 12,
                marginBottom: 24,
              }}
            >
              {CHANNEL_TYPES.map((ch) => {
                const configured = dists.filter((d) => d.type === ch.type);
                return (
                  <div key={ch.type} className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <span
                        style={{
                          fontSize: 18,
                          width: 36,
                          height: 36,
                          background: 'var(--accent-soft)',
                          borderRadius: 'var(--radius-md)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                        aria-hidden
                      >
                        {ch.icon}
                      </span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)' }}>
                          {ch.label}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-4)', fontFamily: 'var(--font-mono)' }}>
                          {configured.length} configured
                        </div>
                      </div>
                    </div>
                    <button type="button" className="btn btn--ghost" style={{ width: '100%', fontSize: 11 }}>
                      + Add
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Channels table */}
            {dists.length === 0 ? (
              <div className="empty-state">
                <h3>No channels configured</h3>
                <p>
                  Add a channel to start shipping content. Email, RSS, webhook, or social — you
                  choose where approved content goes.
                </p>
                <button type="button" className="btn btn--primary">
                  + Channel
                </button>
              </div>
            ) : (
              <div className="dash-table">
                <div
                  className="dash-table__head"
                  style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}
                >
                  <div>Channel</div>
                  <div>Type</div>
                  <div>Status</div>
                  <div>Last send</div>
                  <div>Actions</div>
                </div>
                {dists.map((d) => (
                  <div
                    key={d.id}
                    className="dash-table__row"
                    style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}
                  >
                    <div>
                      <div className="dash-table__title">{d.channel ?? '—'}</div>
                    </div>
                    <div className="dash-table__cell">{d.type ?? '—'}</div>
                    <div>
                      <span
                        className={`pill ${
                          d.status === 'sent'
                            ? 'pill--approved'
                            : d.status === 'scheduled'
                              ? 'pill--review'
                              : 'pill--draft'
                        }`}
                      >
                        {d.status ?? '—'}
                      </span>
                    </div>
                    <div className="dash-table__cell">
                      {d.scheduledAt ? new Date(d.scheduledAt).toLocaleDateString() : '—'}
                    </div>
                    <div>
                      <button type="button" className="btn btn--ghost" style={{ fontSize: 11 }}>
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          // ─── Schedule tab ─────────────────────────────────────────────────
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="card">
                <div className="card-section-label">Upcoming</div>
                {upcoming.length === 0 ? (
                  <p className="dash-editor__text dash-editor__text--muted" style={{ marginTop: 8 }}>
                    No sends scheduled. Approve content and schedule a send to see it here.
                  </p>
                ) : (
                  upcoming.map((d) => (
                    <div key={d.id} className="dash-feed-item">
                      <span
                        className="dash-feed-item__dot"
                        style={{ background: 'var(--accent-glow)' }}
                        aria-hidden
                      />
                      <span className="dash-feed-item__text">{d.channel ?? 'Unnamed channel'}</span>
                      <span className="dash-feed-item__time">
                        {d.scheduledAt ? new Date(d.scheduledAt).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="card">
                <div className="card-section-label">Recently sent</div>
                {sent.length === 0 ? (
                  <p className="dash-editor__text dash-editor__text--muted" style={{ marginTop: 8 }}>
                    No sent distributions yet.
                  </p>
                ) : (
                  sent.slice(0, 5).map((d) => (
                    <div key={d.id} className="dash-feed-item">
                      <span
                        className="dash-feed-item__dot"
                        style={{ background: 'var(--success)' }}
                        aria-hidden
                      />
                      <span className="dash-feed-item__text">{d.channel ?? 'Unnamed channel'}</span>
                      <span className="dash-feed-item__time">
                        {d.scheduledAt ? new Date(d.scheduledAt).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div
              className="card"
              style={{
                marginTop: 16,
                minHeight: 200,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div className="card-section-label">Calendar view</div>
              <p style={{ color: 'var(--text-3)', fontSize: 13 }}>
                Full calendar coming in a future release.
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
