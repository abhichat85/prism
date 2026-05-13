'use client';

import { useState } from 'react';

export function ApiKeyDisplay({
  label,
  keyValue,
  description,
}: {
  label: string;
  keyValue?: string;
  description?: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const masked = keyValue
    ? `${keyValue.slice(0, 8)}${'•'.repeat(Math.max(0, keyValue.length - 12))}${keyValue.slice(-4)}`
    : null;

  const handleCopy = async () => {
    if (!keyValue) return;
    await navigator.clipboard.writeText(keyValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        background: 'var(--surface-1)',
        borderRadius: 'var(--radius-md)',
        padding: '12px 14px',
        marginBottom: 12,
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-2)', marginBottom: 4 }}>
        {label}
      </div>
      {description && (
        <div style={{ fontSize: 11, color: 'var(--text-4)', marginBottom: 8 }}>
          {description}
        </div>
      )}
      {keyValue ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <code
            style={{
              flex: 1,
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              background: 'var(--surface-2)',
              borderRadius: 4,
              padding: '4px 8px',
              color: 'var(--text-1)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {revealed ? keyValue : masked}
          </code>
          <button
            type="button"
            className="btn btn--ghost"
            style={{ fontSize: 10, padding: '4px 8px', flexShrink: 0 }}
            onClick={() => setRevealed((r) => !r)}
          >
            {revealed ? 'Hide' : 'Reveal'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            style={{ fontSize: 10, padding: '4px 8px', flexShrink: 0 }}
            onClick={handleCopy}
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>
      ) : (
        <div style={{ fontSize: 11, color: 'var(--text-4)', fontFamily: 'var(--font-mono)' }}>
          Not set — create a tenant record first.
        </div>
      )}
    </div>
  );
}
