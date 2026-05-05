'use client';

import { useDocumentInfo } from '@payloadcms/ui';
import type { JSX } from 'react';
import useSWR from 'swr';

interface Step {
  agent: string;
  status: 'pending' | 'running' | 'done' | 'failed' | 'skipped';
  startedAt?: string;
  completedAt?: string;
  outputPreview?: string;
  error?: string;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
}

interface Job {
  id: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  pipeline: 'content' | 'repurpose' | 'translate';
  steps?: Step[];
  resultId?: string;
  resultCollection?: string;
  errorMessage?: string;
}

const fetcher = (url: string): Promise<Job> =>
  fetch(url).then((r) => r.json() as Promise<Job>);

const STATUS_COLOR: Record<Step['status'], string> = {
  pending: '#94a3b8',
  running: '#3b82f6',
  done: '#22c55e',
  failed: '#ef4444',
  skipped: '#a78bfa',
};

export default function AgentJobTimeline(): JSX.Element | null {
  const { id } = useDocumentInfo();
  const { data, error } = useSWR<Job>(
    id ? `/api/agents/jobs/${String(id)}` : null,
    fetcher,
    {
      refreshInterval: (latest) =>
        latest?.status === 'running' || latest?.status === 'queued' ? 3000 : 0,
    },
  );

  if (!id) return null;
  if (error) return <p style={{ color: '#ef4444' }}>Error loading job: {String(error)}</p>;
  if (!data) return <p>Loading…</p>;

  return (
    <div
      style={{
        margin: '1rem 0',
        padding: '1rem',
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: 6,
      }}
    >
      <h3 style={{ margin: 0 }}>
        {data.pipeline} pipeline — {data.status}
      </h3>
      {data.errorMessage && <p style={{ color: '#ef4444' }}>Error: {data.errorMessage}</p>}
      <ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: 12 }}>
        {(data.steps ?? []).map((step, idx) => (
          <li
            key={`${step.agent}-${idx}`}
            style={{
              display: 'flex',
              gap: 12,
              padding: '8px 0',
              borderTop: '1px solid #f3f4f6',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                width: 12,
                height: 12,
                borderRadius: 6,
                background: STATUS_COLOR[step.status],
                marginTop: 4,
              }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>
                {step.agent}{' '}
                <span style={{ fontSize: 11, color: '#6b7280' }}>
                  ({step.status}
                  {step.model ? ` · ${step.model}` : ''})
                </span>
              </div>
              {step.outputPreview && (
                <div
                  style={{
                    fontSize: 12,
                    color: '#374151',
                    marginTop: 4,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {step.outputPreview}
                </div>
              )}
              {step.error && (
                <div style={{ fontSize: 12, color: '#ef4444', marginTop: 4 }}>{step.error}</div>
              )}
              {(step.tokensIn || step.tokensOut) && (
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>
                  tokens: in {step.tokensIn ?? 0}, out {step.tokensOut ?? 0}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {data.resultId && (
        <p style={{ marginTop: 12, fontSize: 13 }}>
          ✓ Result:{' '}
          <code>
            {data.resultCollection}/{data.resultId}
          </code>
        </p>
      )}
    </div>
  );
}
