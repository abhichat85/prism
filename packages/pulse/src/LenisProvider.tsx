/**
 * LenisProvider — wraps the app with smooth scroll.
 *
 * Lenis hijacks the wheel/touch event and animates document.scrollY.
 * It doesn't move the layout — anchor links, scroll-into-view, and
 * window.scrollTo all still work; they just feel buttery.
 *
 * `prefers-reduced-motion: reduce` disables Lenis entirely so accessibility
 * preferences are respected.
 */
'use client';

import Lenis from 'lenis';
import { useEffect, type ReactNode } from 'react';

type LenisProviderProps = {
  children: ReactNode;
  /** Disable smooth scroll (e.g. inside the dashboard if it conflicts with virtualized tables). */
  disabled?: boolean;
};

export function LenisProvider({ children, disabled }: LenisProviderProps) {
  useEffect(() => {
    if (disabled) return;
    if (typeof window === 'undefined') return;

    // Respect user motion preferences.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [disabled]);

  return <>{children}</>;
}
