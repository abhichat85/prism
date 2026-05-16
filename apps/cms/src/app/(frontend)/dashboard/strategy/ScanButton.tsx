'use client';

import { useState, useTransition } from 'react';
import { triggerStrategyScanAction } from './actions';

export function ScanButton() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  const handleScan = () => {
    startTransition(async () => {
      const res = await triggerStrategyScanAction();
      if (res.jobId) {
        setResult(`Strategy scan queued — job #${res.jobId}`);
      } else {
        setResult('Scan failed to queue. Check logs.');
      }
    });
  };

  return (
    <>
      <button
        type="button"
        className="btn btn--ghost"
        onClick={handleScan}
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? 'Scanning...' : '🔄 Run strategy scan'}
      </button>
      {result && (
        <div className="ai-banner" style={{ marginTop: 10 }}>
          <span className="ai-banner__dot pulse-dot" aria-hidden />
          <span className="ai-banner__text">
            {result}{' '}
            <a href="/dashboard/jobs" style={{ color: 'var(--accent-glow)' }}>
              Track in Agent runs →
            </a>
          </span>
        </div>
      )}
    </>
  );
}
