'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const VERSION = 'v1';
const KEY = 'prism-banner-dismissed';

export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState<boolean | null>(null);

  useEffect(() => {
    setDismissed(window.localStorage.getItem(KEY) === VERSION);
  }, []);

  if (dismissed) return null;

  // SSR + first paint: render the banner (avoid layout shift). Hydration corrects if dismissed.
  return (
    <div className="bg-[var(--pulse-indigo-dim)] border-b border-[var(--pulse-indigo-border)]">
      <div className="max-w-6xl mx-auto px-10 h-9 flex items-center gap-3 text-[12px]">
        <span className="pulse-dot inline-block w-1.5 h-1.5 bg-status-green rounded-full shrink-0" />
        <Link href="/customers" className="text-text-1 hover:text-indigo transition-colors flex-1 truncate">
          <span className="font-semibold">Now powering 7 products across the Praxiom suite</span>
          <span className="text-text-2 ml-2 hidden sm:inline">— see the lineup →</span>
        </Link>
        <button
          type="button"
          aria-label="Dismiss announcement"
          onClick={() => {
            window.localStorage.setItem(KEY, VERSION);
            setDismissed(true);
          }}
          className="text-text-3 hover:text-text-1 transition-colors text-base leading-none p-1 -m-1 shrink-0"
        >
          ×
        </button>
      </div>
    </div>
  );
}
