'use client';

import { useState, useTransition } from 'react';
import { sendNewsletterAction } from './actions';

type SendButtonProps = {
  newsletterId: number;
  isSent: boolean;
  activeSubscribers: number;
};

export function SendButton({
  newsletterId,
  isSent,
  activeSubscribers,
}: SendButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<{
    sent: number;
    failed: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(isSent);

  const handleSend = () => {
    setError(null);
    startTransition(async () => {
      try {
        const res = await sendNewsletterAction(newsletterId);
        setResult(res);
        setSent(true);
        setConfirming(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Send failed');
        setConfirming(false);
      }
    });
  };

  if (sent && !confirming) {
    return (
      <div>
        <span className="pill pill--approved">Sent</span>
        {result && (
          <p
            style={{
              marginTop: 8,
              fontSize: 12,
              color: 'var(--text-3)',
            }}
          >
            {result.sent} delivered
            {result.failed > 0 && `, ${result.failed} failed`}
          </p>
        )}
      </div>
    );
  }

  if (confirming) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{ fontSize: 13, color: 'var(--text-2)', margin: 0 }}>
          Are you sure? This will send to{' '}
          <strong>{activeSubscribers.toLocaleString()}</strong> subscriber
          {activeSubscribers !== 1 ? 's' : ''}.
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={handleSend}
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? 'Sending...' : 'Confirm send'}
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setConfirming(false)}
            disabled={isPending}
          >
            Cancel
          </button>
        </div>
        {error && (
          <p style={{ fontSize: 12, color: 'var(--error)', margin: 0 }}>
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        className="btn btn--primary"
        onClick={() => setConfirming(true)}
      >
        Send to {activeSubscribers.toLocaleString()} subscriber
        {activeSubscribers !== 1 ? 's' : ''}
      </button>
      {error && (
        <p style={{ fontSize: 12, color: 'var(--error)', marginTop: 8 }}>
          {error}
        </p>
      )}
    </div>
  );
}
