'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

export interface MobileNavLink {
  href: string;
  label: string;
  external?: boolean;
}

export interface MobileNavProps {
  links: MobileNavLink[];
  ctaHref: string;
}

export function MobileNav({ links, ctaHref }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    // Move focus into dialog on open
    closeBtnRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      // Return focus to trigger on close
      triggerRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="md:hidden ml-auto text-text-1 p-2 -mr-2"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Mobile navigation" className="md:hidden fixed inset-0 z-[100]">
          <div
            aria-hidden
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute top-0 right-0 h-full w-[80%] max-w-[320px] bg-surface-1 border-l border-[var(--pulse-border)] flex flex-col">
            <div className="flex items-center justify-between px-5 h-14 border-b border-[var(--pulse-border)]">
              <span className="text-[13px] font-bold text-text-1">Menu</span>
              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="text-text-2 hover:text-text-1 text-2xl leading-none p-1 -m-1"
              >
                ×
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-6">
              <ul className="space-y-4">
                {links.map((l) =>
                  l.external ? (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setOpen(false)}
                        className="block text-[16px] font-semibold text-text-1 hover:text-indigo transition-colors"
                      >
                        {l.label}
                      </a>
                    </li>
                  ) : (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={() => setOpen(false)}
                        className="block text-[16px] font-semibold text-text-1 hover:text-indigo transition-colors"
                      >
                        {l.label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </nav>
            <div className="p-5 border-t border-[var(--pulse-border)]">
              <a
                href={ctaHref}
                onClick={() => setOpen(false)}
                className="block w-full text-center px-5 py-3 rounded-md bg-indigo text-white text-[14px] font-bold hover:bg-indigo-hover transition-colors"
              >
                Get started →
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
