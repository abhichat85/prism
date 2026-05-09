'use client';

import type { JSX } from 'react';

/**
 * PrismLogo — replaces Payload's default mark with the PRISM wordmark.
 * Registered via admin.components.graphics.Logo in payload.config.ts.
 */
export default function PrismLogo(): JSX.Element {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        userSelect: 'none',
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 6,
          background: 'hsl(235 100% 65%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {/* Prism triangle mark */}
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          aria-hidden="true"
        >
          <polygon
            points="7,2 13,12 1,12"
            fill="white"
            opacity="0.9"
          />
        </svg>
      </div>
      <span
        style={{
          fontFamily: 'var(--font-display, system-ui, sans-serif)',
          fontWeight: 700,
          fontSize: 15,
          letterSpacing: '-0.02em',
          color: 'hsl(0 0% 95%)',
        }}
      >
        PRISM
      </span>
      <span
        style={{
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'hsl(0 0% 40%)',
          marginTop: 2,
        }}
      >
        Admin
      </span>
    </div>
  );
}
