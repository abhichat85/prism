'use client';

import type { JSX } from 'react';
import Link from 'next/link';

/**
 * BackToDashboard — renders "← Dashboard" in the Payload admin header.
 * Registered via admin.components.actions in payload.config.ts.
 * Styled with .pulse-back-link from custom.scss.
 */
export default function BackToDashboard(): JSX.Element {
  return (
    <Link href="/dashboard/command" className="pulse-back-link">
      ← Dashboard
    </Link>
  );
}
