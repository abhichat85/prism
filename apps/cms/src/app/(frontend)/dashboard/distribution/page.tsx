import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';
import { AddChannelButton } from './DistributionActions';

export const metadata = { title: 'Distribution · PRISM' };

type DistDoc = {
  id: string | number;
  platform?: string;
  content?: string;
  status?: string;
  scheduledAt?: string;
  publishedAt?: string;
  sourcePost?: { id?: string | number; title?: string } | string | number | null;
  externalUrl?: string | null;
  errorMessage?: string;
  externalId?: string;
};

const PLATFORM_CARDS = [
  { icon: '💼', platform: 'linkedin', label: 'LinkedIn' },
  { icon: '𝕏', platform: 'twitter', label: 'Twitter/X' },
  { icon: '🦋', platform: 'bluesky', label: 'Bluesky' },
  { icon: '🐘', platform: 'mastodon', label: 'Mastodon' },
];

async function getDistributions(): Promise<DistDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'distributions',
      limit: 50,
      sort: '-scheduledAt',
      depth: 1,
    });
    return result.docs as DistDoc[];
  } catch {
    return [];
  }
}

export default async function DistributionPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const tab = resolvedParams.tab === 'schedule' ? 'schedule' : 'channels';
  const dists = await getDistributions();

  // Split into upcoming (scheduled) and published
  const upcoming = dists.filter(
    (d) => d.status !== 'published' && d.scheduledAt && new Date(d.scheduledAt) > new Date(),
  );
  const sent = dists.filter((d) => d.status === 'published');

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Distribution' }]}
        title="Distribution"
        actions={<AddChannelButton />}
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
            {/* Platform cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 12,
                marginBottom: 24,
              }}
            >
              {PLATFORM_CARDS.map((pc) => {
                const count = dists.filter((d) => d.platform === pc.platform).length;
                return (
                  <div key={pc.platform} className="card">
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
                        {pc.icon}
                      </span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)' }}>
                          {pc.label}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-4)', fontFamily: 'var(--font-mono)' }}>
                          {count} distribution{count === 1 ? '' : 's'}
                        </div>
                      </div>
                    </div>
                    <div style={{ width: '100%' }}>
                      <AddChannelButton />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Distributions table */}
            {dists.length === 0 ? (
              <div className="empty-state">
                <h3>No distributions yet</h3>
                <p>
                  Create a distribution to start shipping content to LinkedIn, Twitter/X, Bluesky,
                  or Mastodon.
                </p>
                <AddChannelButton />
              </div>
            ) : (
              <div className="dash-table">
                <div
                  className="dash-table__head"
                  style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}
                >
                  <div>Platform</div>
                  <div>Source Post</div>
                  <div>Status</div>
                  <div>Scheduled</div>
                  <div>Actions</div>
                </div>
                {dists.map((d) => (
                  <div
                    key={d.id}
                    className="dash-table__row"
                    style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}
                  >
                    <div>
                      <div className="dash-table__title">{d.platform ?? '—'}</div>
                    </div>
                    <div className="dash-table__cell">
                      {typeof d.sourcePost === 'object' && d.sourcePost !== null
                        ? (d.sourcePost as { title?: string }).title ?? '—'
                        : '—'}
                    </div>
                    <div>
                      <span
                        className={`pill ${
                          d.status === 'published'
                            ? 'pill--approved'
                            : d.status === 'scheduled'
                              ? 'pill--review'
                              : d.status === 'failed'
                                ? 'pill--failed'
                                : 'pill--idle'
                        }`}
                      >
                        {d.status ?? '—'}
                      </span>
                      {d.status === 'failed' && d.errorMessage && (
                        <div
                          style={{
                            fontSize: 10,
                            color: 'var(--error, #ff4444)',
                            marginTop: 2,
                          }}
                        >
                          {d.errorMessage.length > 80
                            ? d.errorMessage.slice(0, 80) + '…'
                            : d.errorMessage}
                        </div>
                      )}
                    </div>
                    <div className="dash-table__cell">
                      {d.scheduledAt ? new Date(d.scheduledAt).toLocaleDateString() : '—'}
                    </div>
                    <div>
                      {d.externalUrl ? (
                        <a href={d.externalUrl} style={{ fontSize: 11, color: 'var(--accent-glow)' }} target="_blank" rel="noopener">
                          View →
                        </a>
                      ) : (
                        <a href={`/admin/collections/distributions/${d.id}`} style={{ fontSize: 11, color: 'var(--accent-glow)' }} target="_blank" rel="noopener">
                          Edit →
                        </a>
                      )}
                      {d.externalId && (
                        <div style={{ fontSize: 9, color: 'var(--text-4)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                          {d.externalId}
                        </div>
                      )}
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
                      <span className="dash-feed-item__text">{d.platform ?? 'Unknown platform'}</span>
                      <span className="dash-feed-item__time">
                        {d.scheduledAt ? new Date(d.scheduledAt).toLocaleDateString() : '—'}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="card">
                <div className="card-section-label">Recently published</div>
                {sent.length === 0 ? (
                  <p className="dash-editor__text dash-editor__text--muted" style={{ marginTop: 8 }}>
                    No published distributions yet.
                  </p>
                ) : (
                  sent.slice(0, 5).map((d) => (
                    <div key={d.id} className="dash-feed-item">
                      <span
                        className="dash-feed-item__dot"
                        style={{ background: 'var(--success)' }}
                        aria-hidden
                      />
                      <span className="dash-feed-item__text">{d.platform ?? 'Unknown platform'}</span>
                      <span className="dash-feed-item__time">
                        {d.publishedAt
                          ? new Date(d.publishedAt).toLocaleDateString()
                          : d.scheduledAt
                            ? new Date(d.scheduledAt).toLocaleDateString()
                            : '—'}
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
