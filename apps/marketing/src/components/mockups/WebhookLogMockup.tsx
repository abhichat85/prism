import { WindowFrame } from './WindowFrame';

interface Delivery {
  event: string;
  url: string;
  status: number | 'retrying';
  attempts: number;
  time: string;
}

const DELIVERIES: Delivery[] = [
  { event: 'post.published', url: 'https://blog.polaris.dev/api/revalidate', status: 200, attempts: 1, time: '2m ago' },
  { event: 'post.published', url: 'https://app.einsteinlabs.studio/hooks/prism', status: 200, attempts: 1, time: '14m ago' },
  { event: 'post.updated', url: 'https://docs.pylon.dev/api/revalidate', status: 'retrying', attempts: 2, time: '38m ago' },
  { event: 'post.published', url: 'https://abhishek.dev/api/revalidate', status: 200, attempts: 1, time: '1h ago' },
  { event: 'newsletter.published', url: 'https://broker.parallax.io/in', status: 500, attempts: 3, time: '2h ago' },
];

const STATUS_COLOR = (s: number | 'retrying') => {
  if (s === 'retrying') return 'text-status-amber';
  if (typeof s === 'number' && s >= 200 && s < 300) return 'text-status-green';
  return 'text-status-red';
};

export function WebhookLogMockup() {
  return (
    <WindowFrame title="webhooks · delivery log">
      <div className="p-4 font-mono">
        <div className="flex items-center gap-3 mb-3 px-3 py-2 rounded-md bg-surface-2 border border-[var(--pulse-border)] text-[10px]">
          <span className="text-text-3">x-prism-signature:</span>
          <span className="text-text-1 truncate">sha256=8f4a2c…b91d</span>
          <span className="ml-auto text-status-green text-[9px] uppercase font-bold">HMAC-SHA256</span>
        </div>
        <ul className="space-y-1.5">
          {DELIVERIES.map((d, i) => (
            <li key={i} className="flex items-center gap-3 text-[10px] p-2 rounded-md bg-surface-2 border border-[var(--pulse-border)]">
              <span className="text-text-3 tabular-nums w-[60px] shrink-0">{d.time}</span>
              <span className="text-indigo w-[140px] shrink-0">{d.event}</span>
              <span className="text-text-2 flex-1 truncate">{d.url}</span>
              <span className="text-text-3 text-[9px] shrink-0">x{d.attempts}</span>
              <span className={`font-bold w-[56px] text-right shrink-0 ${STATUS_COLOR(d.status)}`}>
                {d.status}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 text-[9px] text-text-3">
          retry policy: exponential backoff (5s, 20s, 45s) · max 3 attempts
        </div>
      </div>
    </WindowFrame>
  );
}
