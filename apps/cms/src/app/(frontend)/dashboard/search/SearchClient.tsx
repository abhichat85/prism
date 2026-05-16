'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { searchAction, type SearchResult } from './actions';

/** Collections that have operator dashboard detail pages. */
const DASHBOARD_COLLECTIONS = new Set([
  'posts',
  'case-studies',
  'newsletters',
  'briefs',
  'pages',
  'snippets',
  'tags',
]);

function resultHref(collection: string, docId: string): string {
  if (DASHBOARD_COLLECTIONS.has(collection)) {
    return `/dashboard/${collection}/${docId}`;
  }
  return `/admin/collections/${collection}/${docId}`;
}

function truncate(text: string, max = 200): string {
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + '…';
}

export function SearchClient() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    startTransition(async () => {
      const hits = await searchAction(query);
      setResults(hits);
    });
  };

  return (
    <div>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <input
          type="text"
          className="dash-modal__input"
          placeholder="Search your content…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1 }}
          autoFocus
        />
        <button type="submit" className="btn btn--primary" disabled={isPending || !query.trim()}>
          {isPending ? 'Searching…' : 'Search'}
        </button>
      </form>

      {isPending && (
        <div style={{ fontSize: 13, color: 'var(--text-3)', padding: '20px 0' }}>
          Searching by meaning…
        </div>
      )}

      {!isPending && results !== null && results.length === 0 && (
        <div className="empty-state">
          <h3>No results</h3>
          <p>No content matched your query. Try rephrasing or using different terms.</p>
        </div>
      )}

      {!isPending && results !== null && results.length > 0 && (
        <div className="dash-table">
          <div
            className="dash-table__head"
            style={{ gridTemplateColumns: '1fr 4fr 1fr' }}
          >
            <div>Collection</div>
            <div>Content</div>
            <div>Relevance</div>
          </div>
          {results.map((hit, i) => (
            <Link
              key={`${hit.collection}-${hit.docId}-${i}`}
              href={resultHref(hit.collection, hit.docId)}
              className="dash-table__row"
              style={{ gridTemplateColumns: '1fr 4fr 1fr' }}
            >
              <div>
                <span className="pill pill--draft">{hit.collection}</span>
              </div>
              <div>
                <div
                  style={{
                    fontSize: 13,
                    color: 'var(--text-2)',
                    lineHeight: 1.5,
                  }}
                >
                  {truncate(hit.content)}
                </div>
              </div>
              <div className="dash-table__cell">
                {(hit.score * 100).toFixed(1)}%
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
