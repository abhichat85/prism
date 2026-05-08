import { WindowFrame } from './WindowFrame';

interface Event {
  actor: 'human' | 'agent' | 'system';
  actorName: string;
  action: string;
  resource: string;
  diff?: string;
  time: string;
}

const EVENTS: Event[] = [
  { actor: 'human', actorName: 'sasha@polaris.dev', action: 'publish', resource: 'posts/47', time: '2m ago' },
  { actor: 'agent', actorName: 'SEO Agent', action: 'update', resource: 'posts/47', diff: 'seoTitle, seoDescription, slug', time: '2m ago' },
  { actor: 'agent', actorName: 'Headline Agent', action: 'update', resource: 'posts/47', diff: 'title (won 4/5 variants)', time: '3m ago' },
  { actor: 'system', actorName: 'webhook.dispatch', action: 'create', resource: 'webhooks/892', time: '2m ago' },
  { actor: 'agent', actorName: 'Image Agent', action: 'create', resource: 'media/231', time: '4m ago' },
  { actor: 'human', actorName: 'priya@praxiom.dev', action: 'approve', resource: 'posts/46', time: '14m ago' },
];

const ACTOR_STYLE: Record<Event['actor'], string> = {
  human: 'text-status-green',
  agent: 'text-indigo',
  system: 'text-text-3',
};

export function AuditLogMockup() {
  return (
    <WindowFrame title="audit log · last 24h">
      <div className="p-4 font-mono">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3">
          immutable · field-level diffs · actor-attributed
        </div>
        <ul className="space-y-1.5">
          {EVENTS.map((e, i) => (
            <li key={i} className="flex items-start gap-2 text-[10px] py-1 border-b border-[var(--pulse-border)] last:border-0">
              <span className="text-text-3 tabular-nums w-[60px] shrink-0">{e.time}</span>
              <span className={`uppercase font-bold w-[52px] shrink-0 ${ACTOR_STYLE[e.actor]}`}>
                {e.actor}
              </span>
              <span className="text-text-2 w-[170px] truncate shrink-0">{e.actorName}</span>
              <span className="text-status-amber w-[60px] shrink-0">{e.action}</span>
              <span className="text-text-1 truncate">
                {e.resource}
                {e.diff && <span className="text-text-3"> · {e.diff}</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
