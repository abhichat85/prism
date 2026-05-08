import { WindowFrame } from './WindowFrame';

interface Step {
  agent: string;
  status: 'done' | 'running' | 'queued';
  detail: string;
  duration?: string;
}

const STEPS: Step[] = [
  { agent: 'Research Agent', status: 'done', detail: '8 findings · 12 sources', duration: '3.2s' },
  { agent: 'Writer Agent', status: 'done', detail: '1,432 words · technical tone', duration: '6.8s' },
  { agent: 'Editor Agent', status: 'done', detail: '17 edits applied', duration: '4.1s' },
  { agent: 'Brand Voice Agent', status: 'done', detail: 'matched rubric v3.2', duration: '2.7s' },
  { agent: 'Fact-Check Agent', status: 'done', detail: '0 unsupported claims', duration: '3.5s' },
  { agent: 'SEO Agent', status: 'running', detail: 'finding internal links via pgvector…' },
  { agent: 'Headline Agent', status: 'queued', detail: '5 variants pending' },
  { agent: 'Image Agent', status: 'queued', detail: 'DALL-E 3 · 1792×1024' },
];

const DOT: Record<Step['status'], string> = {
  done: 'bg-status-green',
  running: 'bg-status-amber animate-pulse',
  queued: 'bg-text-3',
};

export function AgentActivityMockup() {
  return (
    <WindowFrame title="agents · live">
      <div className="p-4 font-mono">
        <div className="text-[10px] uppercase tracking-widest text-text-3 mb-3">
          Pipeline · job_4f2a · started 0:48 ago
        </div>
        <ul className="space-y-2">
          {STEPS.map((s) => (
            <li key={s.agent} className="flex items-center gap-3 text-[11px]">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT[s.status]}`} />
              <span className="text-text-1 font-bold w-[140px] shrink-0">{s.agent}</span>
              <span className="text-text-3 flex-1 truncate">{s.detail}</span>
              {s.duration && <span className="text-text-3 text-[10px] tabular-nums">{s.duration}</span>}
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
