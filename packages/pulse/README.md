# @prism/pulse

The Praxiom Pulse design system. Used by PRISM today, Parallax/Pylon next.

## Usage

In your `app/layout.tsx`:

```tsx
import '@prism/pulse/tokens.css';
import '@prism/pulse/reset.css';
import '@prism/pulse/animations.css';
import { pulseFonts } from '@prism/pulse/fonts';
import { LenisProvider } from '@prism/pulse/LenisProvider';

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={pulseFonts.className}>
      <body>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
```

See `docs/superpowers/specs/2026-05-09-prism-design-system-ux-design.md` for the full token table.

## What's in here

- `tokens.css` — CSS variables, single source of truth
- `tokens.ts` — same values as TS exports for inline styles & charts
- `reset.css` — the no-borders rule, base typography, focus rings
- `animations.css` — five keyframes (pulse-dot, shimmer, streaming-cursor, fade-in, slide-in-right)
- `fonts.ts` — Outfit / Inter / JetBrains Mono via `next/font/google`
- `LenisProvider.tsx` — smooth scroll with reduced-motion respect
