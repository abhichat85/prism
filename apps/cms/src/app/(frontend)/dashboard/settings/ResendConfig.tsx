'use client';

import { useState, useTransition } from 'react';
import { updateResendConfigAction } from './actions';

export function ResendConfig({
  resendApiKey,
  fromEmail,
  fromName,
  replyToEmail,
}: {
  resendApiKey?: string;
  fromEmail?: string;
  fromName?: string;
  replyToEmail?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const [key, setKey] = useState(resendApiKey ?? '');
  const [email, setEmail] = useState(fromEmail ?? '');
  const [name, setName] = useState(fromName ?? '');
  const [replyTo, setReplyTo] = useState(replyToEmail ?? '');
  const [keyRevealed, setKeyRevealed] = useState(false);

  const isConfigured = Boolean(resendApiKey);

  const masked = key
    ? `${key.slice(0, 6)}${'*'.repeat(Math.max(0, key.length - 10))}${key.slice(-4)}`
    : '';

  const handleSave = () => {
    startTransition(async () => {
      await updateResendConfigAction({
        resendApiKey: key.trim() || undefined,
        fromEmail: email.trim() || undefined,
        fromName: name.trim() || undefined,
        replyToEmail: replyTo.trim() || undefined,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <div>
      {/* Status indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <span className="dash-integration-row__icon" aria-hidden style={{ fontSize: 16 }}>
          &#128231;
        </span>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)' }}>
          Resend Email
        </span>
        <span
          className={`pill ${isConfigured ? 'pill--approved' : 'pill--failed'}`}
          style={{ fontSize: 9 }}
        >
          {isConfigured ? 'configured' : 'not configured'}
        </span>
      </div>

      {/* API Key */}
      <div
        style={{
          background: 'var(--surface-1)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 14px',
          marginBottom: 12,
        }}
      >
        <label className="dash-modal__label">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            Resend API Key
            {key && (
              <button
                type="button"
                className="btn btn--ghost"
                style={{ fontSize: 9, padding: '2px 6px' }}
                onClick={() => setKeyRevealed((r) => !r)}
              >
                {keyRevealed ? 'Hide' : 'Reveal'}
              </button>
            )}
          </span>
          <input
            className="dash-modal__input"
            type={keyRevealed ? 'text' : 'password'}
            placeholder="re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx"
            value={keyRevealed ? key : (key ? masked : '')}
            onChange={(e) => {
              setKey(e.target.value);
              if (!keyRevealed) setKeyRevealed(true);
            }}
            onFocus={() => {
              if (key && !keyRevealed) setKeyRevealed(true);
            }}
            autoComplete="off"
          />
        </label>
      </div>

      {/* From fields */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <label className="dash-modal__label" style={{ flex: '1 1 200px' }}>
          From Email
          <input
            className="dash-modal__input"
            type="email"
            placeholder="newsletter@yourdomain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="dash-modal__label" style={{ flex: '1 1 160px' }}>
          From Name
          <input
            className="dash-modal__input"
            type="text"
            placeholder="Your Company"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      </div>

      <label className="dash-modal__label" style={{ marginBottom: 16 }}>
        Reply-To Email
        <input
          className="dash-modal__input"
          type="email"
          placeholder="hello@yourdomain.com"
          value={replyTo}
          onChange={(e) => setReplyTo(e.target.value)}
        />
      </label>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={handleSave}
          disabled={isPending}
        >
          {isPending ? 'Saving...' : 'Save email settings'}
        </button>
        {saved && (
          <span
            style={{
              fontSize: 11,
              color: 'var(--success, #22c55e)',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span aria-hidden>&#10003;</span> Saved
          </span>
        )}
      </div>

      <p
        className="dash-editor__text dash-editor__text--muted"
        style={{ marginTop: 14, fontSize: 11 }}
      >
        Configure Resend to send newsletters from your own domain. You need a
        verified domain on{' '}
        <a
          href="https://resend.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'var(--accent-glow)' }}
        >
          resend.com
        </a>{' '}
        and an API key with sending permissions.
      </p>
    </div>
  );
}
