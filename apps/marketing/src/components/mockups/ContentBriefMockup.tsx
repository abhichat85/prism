import { WindowFrame } from './WindowFrame';

const TONES = [
  { name: 'professional', range: '800–1200 w', active: false },
  { name: 'conversational', range: '600–1000 w', active: false },
  { name: 'technical', range: '1000–1500 w', active: true },
  { name: 'storytelling', range: '1200–1800 w', active: false },
];

const KEYWORDS = ['pgvector', 'semantic search', 'embeddings', 'HNSW', 'cosine similarity'];

export function ContentBriefMockup() {
  return (
    <WindowFrame title="new content brief">
      <div className="p-5 space-y-4">
        <Field label="Topic">
          <div className="px-3 py-2 rounded-md bg-surface-2 border border-[var(--pulse-border)] text-[12px] text-text-1">
            How semantic search with pgvector replaces keyword search
          </div>
        </Field>
        <Field label="Target audience">
          <div className="px-3 py-2 rounded-md bg-surface-2 border border-[var(--pulse-border)] text-[12px] text-text-1">
            Backend engineers evaluating CMS infrastructure
          </div>
        </Field>
        <Field label="Tone">
          <div className="grid grid-cols-2 gap-2">
            {TONES.map((t) => (
              <div
                key={t.name}
                className={`px-3 py-2 rounded-md border text-[11px] ${
                  t.active
                    ? 'bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)] text-indigo'
                    : 'bg-surface-2 border-[var(--pulse-border)] text-text-2'
                }`}
              >
                <div className="font-bold capitalize">{t.name}</div>
                <div className="text-[9px] text-text-3 mt-0.5">{t.range}</div>
              </div>
            ))}
          </div>
        </Field>
        <Field label="Keywords">
          <div className="flex flex-wrap gap-1.5">
            {KEYWORDS.map((k) => (
              <span
                key={k}
                className="px-2 py-0.5 rounded-md bg-surface-3 border border-[var(--pulse-border)] text-[10px] text-text-2 font-mono"
              >
                {k}
              </span>
            ))}
          </div>
        </Field>
        <div className="flex justify-end pt-2">
          <span className="px-3 py-1.5 rounded-md bg-indigo text-white text-[11px] font-bold">
            Submit brief →
          </span>
        </div>
      </div>
    </WindowFrame>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-widest text-text-3 mb-1.5 font-bold">{label}</div>
      {children}
    </div>
  );
}
