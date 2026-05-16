'use client';

import { useState, useTransition } from 'react';
import {
  setupTotpAction,
  verifyAndEnableTotpAction,
  disableTotpAction,
} from './account-actions';

export function TotpSetup({ totpEnabled }: { totpEnabled: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [stage, setStage] = useState<'idle' | 'setup' | 'verify' | 'done'>(
    totpEnabled ? 'done' : 'idle',
  );
  const [setupData, setSetupData] = useState<{
    secret: string;
    uri: string;
    recoveryCodes: string[];
  } | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [showCodes, setShowCodes] = useState(false);

  const handleSetup = () => {
    setError('');
    startTransition(async () => {
      try {
        const data = await setupTotpAction();
        setSetupData(data);
        setStage('setup');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to set up 2FA.');
      }
    });
  };

  const handleVerify = () => {
    if (code.length !== 6) {
      setError('Enter a 6-digit code from your authenticator app.');
      return;
    }
    setError('');
    startTransition(async () => {
      try {
        const result = await verifyAndEnableTotpAction(code);
        if (result.success) {
          setStage('done');
          setCode('');
        } else {
          setError('Invalid code. Check your authenticator app and try again.');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Verification failed.');
      }
    });
  };

  const handleDisable = () => {
    setError('');
    startTransition(async () => {
      try {
        await disableTotpAction();
        setStage('idle');
        setSetupData(null);
        setCode('');
        setShowCodes(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to disable 2FA.');
      }
    });
  };

  const handleCopyUri = async () => {
    if (!setupData) return;
    await navigator.clipboard.writeText(setupData.uri);
  };

  const handleCopyCodes = async () => {
    if (!setupData) return;
    await navigator.clipboard.writeText(setupData.recoveryCodes.join('\n'));
  };

  /* 2FA is active */
  if (stage === 'done') {
    return (
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: 'var(--success, #22c55e)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 700,
            }}
            aria-hidden
          >
            &#10003;
          </span>
          <span style={{ fontWeight: 600, color: 'var(--text-1)' }}>
            Two-factor authentication is active
          </span>
        </div>
        <p
          className="dash-editor__text dash-editor__text--muted"
          style={{ marginBottom: 14 }}
        >
          Your account is protected with a TOTP authenticator app.
        </p>
        {error && (
          <p style={{ color: 'var(--danger, #ef4444)', fontSize: 12, marginBottom: 8 }}>
            {error}
          </p>
        )}
        <button
          type="button"
          className="btn btn--ghost"
          disabled={isPending}
          onClick={handleDisable}
          style={{ color: 'var(--danger, #ef4444)' }}
        >
          {isPending ? 'Disabling...' : 'Disable 2FA'}
        </button>
      </div>
    );
  }

  /* Setup flow — show URI + recovery codes */
  if (stage === 'setup' && setupData) {
    return (
      <div>
        <h4 style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 600, color: 'var(--text-1)' }}>
          1. Add to your authenticator app
        </h4>
        <p
          className="dash-editor__text dash-editor__text--muted"
          style={{ marginBottom: 10 }}
        >
          Copy the URI below and paste it into your authenticator app (Google
          Authenticator, 1Password, Authy, etc.).
        </p>
        <div
          style={{
            background: 'var(--surface-1)',
            borderRadius: 'var(--radius-md)',
            padding: '10px 12px',
            marginBottom: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <code
            style={{
              flex: 1,
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: 'var(--text-1)',
              wordBreak: 'break-all',
            }}
          >
            {setupData.uri}
          </code>
          <button
            type="button"
            className="btn btn--ghost"
            style={{ fontSize: 10, padding: '4px 8px', flexShrink: 0 }}
            onClick={handleCopyUri}
          >
            Copy
          </button>
        </div>

        <div style={{ marginBottom: 16 }}>
          <button
            type="button"
            className="btn btn--ghost"
            style={{ fontSize: 11, padding: '4px 0' }}
            onClick={() => setShowCodes((v) => !v)}
          >
            {showCodes ? 'Hide' : 'Show'} recovery codes
          </button>
          {showCodes && (
            <div
              style={{
                background: 'var(--surface-1)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 12px',
                marginTop: 6,
              }}
            >
              <p
                style={{
                  fontSize: 11,
                  color: 'var(--text-4)',
                  marginBottom: 8,
                }}
              >
                Save these codes somewhere safe. Each code can be used once if
                you lose access to your authenticator.
              </p>
              <pre
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: 'var(--text-1)',
                  margin: 0,
                  lineHeight: 1.8,
                }}
              >
                {setupData.recoveryCodes.join('\n')}
              </pre>
              <button
                type="button"
                className="btn btn--ghost"
                style={{ fontSize: 10, padding: '4px 8px', marginTop: 8 }}
                onClick={handleCopyCodes}
              >
                Copy all codes
              </button>
            </div>
          )}
        </div>

        <h4 style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 600, color: 'var(--text-1)' }}>
          2. Verify your setup
        </h4>
        <p
          className="dash-editor__text dash-editor__text--muted"
          style={{ marginBottom: 10 }}
        >
          Enter the 6-digit code from your authenticator app to complete setup.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 6);
              setCode(val);
              setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleVerify();
            }}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 16,
              letterSpacing: '0.15em',
              textAlign: 'center',
              width: 120,
              padding: '6px 10px',
              background: 'var(--surface-1)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-1)',
            }}
          />
          <button
            type="button"
            className="btn btn--primary"
            disabled={isPending || code.length !== 6}
            onClick={handleVerify}
          >
            {isPending ? 'Verifying...' : 'Verify & enable'}
          </button>
        </div>
        {error && (
          <p style={{ color: 'var(--danger, #ef4444)', fontSize: 12, marginTop: 4 }}>
            {error}
          </p>
        )}
        <button
          type="button"
          className="btn btn--ghost"
          style={{ marginTop: 8, fontSize: 11 }}
          onClick={() => {
            setStage('idle');
            setSetupData(null);
            setCode('');
            setError('');
          }}
        >
          Cancel
        </button>
      </div>
    );
  }

  /* Idle — not enabled */
  return (
    <div>
      <p
        className="dash-editor__text dash-editor__text--muted"
        style={{ marginBottom: 14 }}
      >
        Add an extra layer of security with a time-based one-time password
        (TOTP). You will need an authenticator app such as Google Authenticator,
        1Password, or Authy.
      </p>
      {error && (
        <p style={{ color: 'var(--danger, #ef4444)', fontSize: 12, marginBottom: 8 }}>
          {error}
        </p>
      )}
      <button
        type="button"
        className="btn btn--primary"
        disabled={isPending}
        onClick={handleSetup}
      >
        {isPending ? 'Setting up...' : 'Enable 2FA'}
      </button>
    </div>
  );
}
