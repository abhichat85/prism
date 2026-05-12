import { getPayload } from 'payload';
import config from '@payload-config';

type DeliveryRow = {
  id: number;
  event?: string;
  status?: string;
  responseCode?: number | null;
  error?: string | null;
  deliveredAt?: string;
  webhook?: { url?: string } | number | null;
};

async function getDeliveries(tenantId: number): Promise<DeliveryRow[]> {
  try {
    const payload = await getPayload({ config });
    const webhookList = await payload.find({
      collection: 'webhooks',
      where: { tenant: { equals: tenantId } },
      limit: 100,
      depth: 0,
      overrideAccess: true,
    });
    const ids = webhookList.docs.map((w) => w.id);
    if (ids.length === 0) return [];
    const result = await payload.find({
      collection: 'webhook-deliveries',
      where: { webhook: { in: ids } },
      sort: '-deliveredAt',
      limit: 20,
      depth: 1,
      overrideAccess: true,
    });
    return result.docs as DeliveryRow[];
  } catch {
    return [];
  }
}

export async function DeliveryLog({ tenantId }: { tenantId: number }) {
  const deliveries = await getDeliveries(tenantId);

  if (deliveries.length === 0) {
    return (
      <details style={{ marginTop: 24 }}>
        <summary className="card-section-label" style={{ cursor: 'pointer' }}>
          Recent deliveries
        </summary>
        <p
          className="dash-editor__text dash-editor__text--muted"
          style={{ marginTop: 10 }}
        >
          No deliveries yet. Once content is published, attempts will be logged here.
        </p>
      </details>
    );
  }

  return (
    <details style={{ marginTop: 24 }} open>
      <summary
        className="card-section-label"
        style={{ cursor: 'pointer', userSelect: 'none' }}
      >
        Recent deliveries ({deliveries.length})
      </summary>
      <div className="dash-integration-list" style={{ marginTop: 10 }}>
        {deliveries.map((d) => {
          const url =
            typeof d.webhook === 'object' && d.webhook ? (d.webhook.url ?? '—') : '—';
          const ok = d.status === 'delivered';
          return (
            <div key={d.id} className="dash-integration-row">
              <span
                className={`pill pill--${ok ? 'approved' : 'failed'}`}
                style={{ fontSize: 10 }}
              >
                {d.status}
              </span>
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--text-3)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {d.event}
              </span>
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: 'var(--text-2)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {url}
              </span>
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--text-3)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {d.responseCode ?? d.error?.slice(0, 20) ?? '—'}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-4)' }}>
                {d.deliveredAt ? new Date(d.deliveredAt).toLocaleString() : '—'}
              </span>
            </div>
          );
        })}
      </div>
    </details>
  );
}
