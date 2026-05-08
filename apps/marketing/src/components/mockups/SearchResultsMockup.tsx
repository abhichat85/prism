import { WindowFrame } from './WindowFrame';

interface Result {
  title: string;
  collection: string;
  excerpt: string;
  cos: number;
}

const RESULTS: Result[] = [
  {
    title: 'Building semantic search with pgvector',
    collection: 'posts',
    excerpt: "pgvector's HNSW index handles approximate nearest neighbor search in sub-millisecond time even at 100k+ documents…",
    cos: 0.91,
  },
  {
    title: 'pgvector indexing strategies',
    collection: 'docs',
    excerpt: 'We use HNSW with vector_cosine_ops for cosine similarity. The index scales logarithmically with document count…',
    cos: 0.84,
  },
  {
    title: 'Embedding chunking: 512 tokens with 128-token overlap',
    collection: 'snippets',
    excerpt: 'Smart boundary detection prefers paragraphs, then sentences, then word boundaries. Multi-chunk search dedupes via DISTINCT ON…',
    cos: 0.77,
  },
  {
    title: 'Choosing text-embedding-3-small over Ada-002',
    collection: 'posts',
    excerpt: '1536 dimensions, 5x cheaper, and outperforms Ada-002 on MTEB. We migrated 47k documents in under an hour…',
    cos: 0.71,
  },
];

export function SearchResultsMockup() {
  return (
    <WindowFrame title="GET /api/search">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-md bg-surface-2 border border-[var(--pulse-border)]">
          <span className="text-text-3 text-[11px] font-mono">q=</span>
          <span className="text-[12px] text-text-1 font-mono">how does pgvector handle 100k documents</span>
        </div>
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2">4 results · 8.2ms</div>
        <ul className="space-y-2">
          {RESULTS.map((r) => (
            <li
              key={r.title}
              className="p-3 rounded-md bg-surface-2 border border-[var(--pulse-border)]"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="text-[12px] font-bold text-text-1 truncate">{r.title}</div>
                <span className="text-[10px] font-mono text-indigo shrink-0">cos {r.cos.toFixed(2)}</span>
              </div>
              <div className="text-[10px] text-text-3 mb-1.5">/{r.collection}</div>
              <p className="text-[11px] text-text-2 line-clamp-2 leading-relaxed">{r.excerpt}</p>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
