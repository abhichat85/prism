import { getPayload } from 'payload';
import config from '@payload-config';
import { Topbar } from '../_components/Topbar';

export const metadata = { title: 'Distribution · PRISM' };

type DistDoc = {
  id: string | number;
  channel?: string;
  status?: string;
  scheduledAt?: string;
};

async function getDistributions(): Promise<DistDoc[]> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'distributions', limit: 50 });
    return result.docs as DistDoc[];
  } catch {
    return [];
  }
}

export default async function DistributionPage() {
  const dists = await getDistributions();

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Distribution' }]}
        title="Distribution"
        actions={<button type="button" className="btn btn--primary">+ Channel</button>}
      />
      <div className="dash-content fade-in">
        {dists.length === 0 ? (
          <div className="empty-state">
            <h3>No channels configured</h3>
            <p>
              Add a channel to start shipping content. Email, RSS, webhook, or
              social — you choose where approved content goes.
            </p>
            <button type="button" className="btn btn--primary">+ Channel</button>
          </div>
        ) : (
          <div className="dash-table">
            <div className="dash-table__head">
              <div>Channel</div>
              <div>Status</div>
              <div>Type</div>
              <div>Scheduled</div>
            </div>
            {dists.map((d) => (
              <div key={d.id} className="dash-table__row">
                <div>
                  <div className="dash-table__title">{d.channel ?? '—'}</div>
                </div>
                <div>
                  <span className={`pill pill--${d.status === 'sent' ? 'approved' : 'draft'}`}>
                    {d.status ?? '—'}
                  </span>
                </div>
                <div className="dash-table__cell">—</div>
                <div className="dash-table__cell">
                  {d.scheduledAt
                    ? new Date(d.scheduledAt).toLocaleDateString()
                    : '—'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
