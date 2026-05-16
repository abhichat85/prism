'use client';

import { useState, useTransition } from 'react';
import { updateNotificationPrefsAction } from './account-actions';

export function NotificationPrefs({
  notifyOnReviewReady,
  notifyOnPublished,
}: {
  notifyOnReviewReady: boolean;
  notifyOnPublished: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [reviewReady, setReviewReady] = useState(notifyOnReviewReady);
  const [published, setPublished] = useState(notifyOnPublished);
  const [saved, setSaved] = useState(false);

  const dirty =
    reviewReady !== notifyOnReviewReady || published !== notifyOnPublished;

  const handleSave = () => {
    setSaved(false);
    startTransition(async () => {
      await updateNotificationPrefsAction({
        notifyOnReviewReady: reviewReady,
        notifyOnPublished: published,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
          }}
        >
          <span
            role="checkbox"
            aria-checked={reviewReady}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setReviewReady((v) => !v);
              }
            }}
            onClick={() => setReviewReady((v) => !v)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 20,
              borderRadius: 10,
              background: reviewReady
                ? 'var(--accent-glow, #6366f1)'
                : 'var(--surface-2, #333)',
              transition: 'background 0.15s ease',
              flexShrink: 0,
              position: 'relative',
            }}
          >
            <span
              style={{
                display: 'block',
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: '#fff',
                position: 'absolute',
                left: reviewReady ? 19 : 3,
                transition: 'left 0.15s ease',
              }}
            />
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-1)' }}>
            Email me when content enters review
          </span>
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
          }}
        >
          <span
            role="checkbox"
            aria-checked={published}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setPublished((v) => !v);
              }
            }}
            onClick={() => setPublished((v) => !v)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 20,
              borderRadius: 10,
              background: published
                ? 'var(--accent-glow, #6366f1)'
                : 'var(--surface-2, #333)',
              transition: 'background 0.15s ease',
              flexShrink: 0,
              position: 'relative',
            }}
          >
            <span
              style={{
                display: 'block',
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: '#fff',
                position: 'absolute',
                left: published ? 19 : 3,
                transition: 'left 0.15s ease',
              }}
            />
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-1)' }}>
            Email me when content is published
          </span>
        </label>
      </div>

      <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          type="button"
          className="btn btn--primary"
          disabled={isPending || !dirty}
          onClick={handleSave}
        >
          {isPending ? 'Saving...' : 'Save preferences'}
        </button>
        {saved && (
          <span
            style={{
              fontSize: 11,
              color: 'var(--success, #22c55e)',
              fontWeight: 500,
            }}
          >
            Saved
          </span>
        )}
      </div>
    </div>
  );
}
