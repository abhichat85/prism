'use client';

import { useState, useTransition } from 'react';

export function TickButton() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  const handleTick = () => {
    startTransition(async () => {
      try {
        const res = await fetch('/api/agents/tick', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });
        if (res.ok) {
          setResult('Tick dispatched — refresh in a moment to see new runs.');
        } else {
          const err = await res.text();
          setResult(`Tick failed: ${err.slice(0, 100)}`);
        }
      } catch {
        setResult('Tick failed — check console.');
      }
    });
  };

  return (
    <>
      <button
        type="button"
        className="btn btn--ghost"
        onClick={handleTick}
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? 'Ticking…' : '⚡ Run tick'}
      </button>
      {result && (
        <div className="ai-banner" style={{ marginTop: 10 }}>
          <span className="ai-banner__dot" aria-hidden />
          <span className="ai-banner__text">{result}</span>
        </div>
      )}
    </>
  );
}
