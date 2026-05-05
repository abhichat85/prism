'use client';

import { useDocumentInfo } from '@payloadcms/ui';
import type { JSX } from 'react';
import { useState } from 'react';

export default function ContentBriefRunButton(): JSX.Element | null {
  const { id, savedDocumentData } = useDocumentInfo();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const status = (savedDocumentData as { status?: string } | null)?.status;
  if (!id || status !== 'approved') return null;

  const onClick = async (): Promise<void> => {
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/agents/content/trigger', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ briefId: String(id) }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      const json = (await res.json()) as { jobId: string };
      setMessage(`Pipeline queued — job id ${json.jobId}`);
    } catch (err) {
      setMessage(`Error: ${err instanceof Error ? err.message : 'unknown'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ margin: '1rem 0', padding: '1rem', background: '#f5f5ff', borderRadius: 6 }}>
      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        style={{
          padding: '0.6rem 1.2rem',
          background: '#6366f1',
          color: 'white',
          border: 'none',
          borderRadius: 4,
          cursor: loading ? 'wait' : 'pointer',
        }}
      >
        {loading ? 'Queueing…' : '▶ Run Content Pipeline'}
      </button>
      {message && <p style={{ marginTop: 8, fontSize: 13, color: '#444' }}>{message}</p>}
    </div>
  );
}
