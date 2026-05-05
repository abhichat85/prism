'use client';

import { useDocumentInfo } from '@payloadcms/ui';
import type { JSX } from 'react';
import { useState } from 'react';

export default function PostRepurposeTranslateActions(): JSX.Element | null {
  const { id, savedDocumentData } = useDocumentInfo();
  const [loading, setLoading] = useState<'repurpose' | 'translate' | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const status = (savedDocumentData as { _status?: string } | null)?._status;
  if (!id || status !== 'published') return null;

  const trigger = async (kind: 'repurpose' | 'translate'): Promise<void> => {
    setLoading(kind);
    setMessage(null);
    try {
      const res = await fetch(`/api/agents/${kind}/trigger`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ postId: String(id) }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }
      const json = (await res.json()) as { jobId: string };
      setMessage(`${kind} queued — job ${json.jobId}`);
    } catch (err) {
      setMessage(`Error: ${err instanceof Error ? err.message : 'unknown'}`);
    } finally {
      setLoading(null);
    }
  };

  const btnStyle = {
    padding: '0.5rem 1rem',
    borderRadius: 4,
    border: 'none',
    cursor: 'pointer',
    color: 'white',
    fontSize: 13,
    marginRight: 8,
  } as const;

  return (
    <div
      style={{
        margin: '0.75rem 0',
        padding: '0.75rem',
        background: '#f5f5ff',
        borderRadius: 6,
      }}
    >
      <button
        type="button"
        onClick={() => void trigger('repurpose')}
        disabled={loading !== null}
        style={{ ...btnStyle, background: '#6366f1' }}
      >
        {loading === 'repurpose' ? 'Queueing…' : '↻ Repurpose'}
      </button>
      <button
        type="button"
        onClick={() => void trigger('translate')}
        disabled={loading !== null}
        style={{ ...btnStyle, background: '#0ea5e9' }}
      >
        {loading === 'translate' ? 'Queueing…' : '🌐 Translate'}
      </button>
      {message && <p style={{ marginTop: 6, fontSize: 12, color: '#444' }}>{message}</p>}
    </div>
  );
}
