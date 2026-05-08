# PRISM Design System & UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Praxiom Pulse design system as a shared package, migrate the marketing site to it, and replace the bare PRISM `/dashboard` stub with a full operator shell (Command, Strategy, Agents, Briefs, Distribution, Analytics, Settings) backed by themed Payload `/admin` for editors. Smooth-scroll everything via Lenis.

**Architecture:**
- New shared package `packages/pulse` exports CSS tokens, fonts, reset, animations, and a `<LenisProvider>` React component. Both marketing and CMS apps consume it.
- Operator dashboard is built as a Next.js App Router route group at `apps/cms/src/app/(frontend)/dashboard/*` with its own nested layout (sidebar + topbar + content).
- Two new Payload collections (`Strategy`, `Agents`) back the new screens; existing collections (`ContentBriefs`, `Distributions`, `Subscribers`, `ContentPerformance`) cover the rest.
- Payload `/admin` keeps Payload's shipped UI but its CSS is overridden via `apps/cms/src/app/(payload)/custom.scss` to use Pulse tokens, plus a "Back to dashboard" link.

**Tech Stack:**
- Next.js 15 (App Router), React 19, TypeScript 5.5
- Payload 3.84.1 (postgres adapter)
- Lenis 1.1.18 for smooth scroll
- `next/font/google` for Outfit, Inter, JetBrains Mono
- Vitest for tests
- pnpm workspaces, Turbo

---

## File structure

### New package: `packages/pulse/`

```
packages/pulse/
  src/
    tokens.css              # CSS variables — single source of truth
    tokens.ts               # Same values exported as TS objects (for inline styles, charts)
    reset.css               # The "no borders" reset + base body styles
    animations.css          # 5 keyframe animations
    fonts.ts                # next/font setup, exports `pulseFonts` object with className strings
    LenisProvider.tsx       # Client component wrapping the app with Lenis smooth scroll
    index.ts                # Barrel re-exports tokens.ts + fonts + LenisProvider
    tokens.test.ts          # Verifies token values match the spec
  package.json
  tsconfig.json
  README.md
```

### Marketing app changes

```
apps/marketing/src/
  app/
    layout.tsx              # MODIFY: replace Geist with pulseFonts, wrap in LenisProvider
    globals.css             # MODIFY: import @prism/pulse tokens/reset/animations, drop hardcoded vars
  lib/
    pulse.ts                # MODIFY: re-export from @prism/pulse for backwards-compat
    pulse.test.ts           # MODIFY: assert against new token values
```

### CMS app changes

```
apps/cms/src/
  app/
    (frontend)/
      layout.tsx            # MODIFY: import Pulse fonts + tokens, wrap in LenisProvider
      globals.css           # CREATE: import Pulse + define dashboard-specific overrides
      dashboard/
        layout.tsx          # CREATE: route-group layout (sidebar + topbar + content)
        page.tsx            # MODIFY: replace stub with redirect to /dashboard/command
        command/page.tsx    # CREATE
        strategy/page.tsx   # CREATE
        agents/page.tsx     # CREATE
        briefs/page.tsx     # CREATE
        briefs/[id]/page.tsx # CREATE
        distribution/page.tsx # CREATE
        analytics/page.tsx  # CREATE
        settings/page.tsx   # CREATE
        _components/
          Sidebar.tsx       # CREATE
          Topbar.tsx        # CREATE
          TenantSwitcher.tsx # CREATE
          KpiCard.tsx       # CREATE
          StatusPill.tsx    # CREATE
          AgentBanner.tsx   # CREATE
          DataTable.tsx     # CREATE
          PageHeader.tsx    # CREATE
    (payload)/
      custom.scss           # MODIFY: full Pulse theme override
      admin/
        page.tsx            # check if exists; nothing to change here
  payload.config.ts         # MODIFY: register Strategy + Agents collections
```

### Collections package changes

```
packages/collections/src/
  strategy.ts               # CREATE: tenant-scoped, single-doc-per-tenant, pillars/voice/calendar
  agents.ts                 # CREATE: tenant-scoped, multiple agents per tenant, config + status
  strategy.test.ts          # CREATE
  agents.test.ts            # CREATE
  index.ts                  # MODIFY: export Strategy + Agents
```

---

## Phase 1 — Foundation: `packages/pulse`

### Task 1: Scaffold `packages/pulse`

**Files:**
- Create: `packages/pulse/package.json`
- Create: `packages/pulse/tsconfig.json`
- Create: `packages/pulse/README.md`

- [ ] **Step 1: Create the package directory and `package.json`**

```json
{
  "name": "@prism/pulse",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "description": "Praxiom Pulse design system — tokens, fonts, motion. Shared across PRISM, Parallax, Pylon.",
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": {
    ".": "./src/index.ts",
    "./tokens.css": "./src/tokens.css",
    "./reset.css": "./src/reset.css",
    "./animations.css": "./src/animations.css",
    "./fonts": "./src/fonts.ts",
    "./LenisProvider": "./src/LenisProvider.tsx"
  },
  "scripts": {
    "lint": "biome check src",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "lenis": "^1.1.18",
    "next": "15.4.11",
    "react": "19.1.1"
  },
  "devDependencies": {
    "@prism/tsconfig": "workspace:*",
    "@types/react": "19.1.0",
    "vitest": "2.1.4"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "extends": "@prism/tsconfig/base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "lib": ["DOM", "DOM.Iterable", "ESNext"],
    "module": "ESNext",
    "moduleResolution": "bundler"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 3: Create `README.md`**

```markdown
# @prism/pulse

The Praxiom Pulse design system. Used by PRISM today, Parallax/Pylon next.

## Usage

In your `app/layout.tsx`:

\`\`\`tsx
import '@prism/pulse/tokens.css';
import '@prism/pulse/reset.css';
import '@prism/pulse/animations.css';
import { pulseFonts } from '@prism/pulse/fonts';
import { LenisProvider } from '@prism/pulse/LenisProvider';

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={pulseFonts.variable}>
      <body>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
\`\`\`

See `docs/superpowers/specs/2026-05-09-prism-design-system-ux-design.md` for the full token table.
```

- [ ] **Step 4: Install via pnpm so the workspace picks it up**

Run: `pnpm install`
Expected: `+ @prism/pulse` appears in workspace, no errors.

- [ ] **Step 5: Commit**

```bash
git add packages/pulse/
git commit -m "feat(pulse): scaffold @prism/pulse package"
```

---

### Task 2: Implement `tokens.css`

**Files:**
- Create: `packages/pulse/src/tokens.css`

- [ ] **Step 1: Write the CSS variables**

```css
/*
 * Praxiom Pulse — design tokens
 * The single source of truth. CSS variables only. No selectors beyond :root and .light.
 * The hsl() form makes light-theme inversion clean.
 */

:root {
  /* Surfaces (5-step depth scale) */
  --surface-0: hsl(0 0% 4%);   /* canvas */
  --surface-1: hsl(0 0% 6%);   /* sidebar, header */
  --surface-2: hsl(0 0% 9%);   /* content cards */
  --surface-3: hsl(0 0% 12%);  /* nested cards */
  --surface-4: hsl(0 0% 15%);  /* hover, elevated */

  /* Accent */
  --accent: hsl(235 100% 65%);            /* #4C5BFF */
  --accent-glow: hsl(231 100% 74%);       /* #7B8AFF */
  --accent-soft: hsl(235 100% 65% / 0.12);
  --accent-line: hsl(235 100% 65% / 0.3);

  /* Text */
  --text-1: hsl(0 0% 95%);                /* primary */
  --text-2: hsl(220 9% 64%);              /* secondary */
  --text-3: hsl(0 0% 40%);                /* captions */
  --text-4: hsl(0 0% 27%);                /* disabled */

  /* Semantic */
  --success: hsl(142 71% 45%);
  --success-soft: hsl(142 71% 45% / 0.15);
  --warning: hsl(38 92% 50%);
  --warning-soft: hsl(38 92% 50% / 0.15);
  --danger: hsl(0 84% 60%);
  --danger-soft: hsl(0 84% 60% / 0.15);

  /* Spacing (4px base) */
  --space-0_5: 2px;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;

  /* Radii */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 10px;
  --radius-2xl: 12px;

  /* Type — sizes only; families come from --font-* set by next/font */
  --text-display: 48px;
  --text-h1: 32px;
  --text-h2: 24px;
  --text-h3: 18px;
  --text-h4: 14px;
  --text-body: 14px;
  --text-small: 12px;
  --text-micro: 11px;
  --text-mono: 13px;
  --text-mono-stat: 28px;
}

/* Light theme — inverts the surface stack and text scale, accent unchanged */
.light {
  --surface-0: hsl(0 0% 98%);
  --surface-1: hsl(0 0% 96%);
  --surface-2: hsl(0 0% 93%);
  --surface-3: hsl(0 0% 90%);
  --surface-4: hsl(0 0% 87%);

  --text-1: hsl(0 0% 9%);
  --text-2: hsl(220 9% 36%);
  --text-3: hsl(0 0% 50%);
  --text-4: hsl(0 0% 70%);
}
```

- [ ] **Step 2: Commit**

```bash
git add packages/pulse/src/tokens.css
git commit -m "feat(pulse): add tokens.css with surface/accent/text/spacing scales"
```

---

### Task 3: Implement `tokens.ts` and its test

**Files:**
- Create: `packages/pulse/src/tokens.ts`
- Create: `packages/pulse/src/tokens.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// packages/pulse/src/tokens.test.ts
import { describe, expect, it } from 'vitest';
import { surface, accent, text, semantic } from './tokens';

describe('Pulse tokens', () => {
  it('surface scale uses 4/6/9/12/15 lightness', () => {
    expect(surface[0]).toBe('hsl(0 0% 4%)');
    expect(surface[1]).toBe('hsl(0 0% 6%)');
    expect(surface[2]).toBe('hsl(0 0% 9%)');
    expect(surface[3]).toBe('hsl(0 0% 12%)');
    expect(surface[4]).toBe('hsl(0 0% 15%)');
  });

  it('accent is Electric Indigo', () => {
    expect(accent.base).toBe('hsl(235 100% 65%)');
    expect(accent.glow).toBe('hsl(231 100% 74%)');
  });

  it('text scale has 4 steps from primary to disabled', () => {
    expect(text[1]).toBe('hsl(0 0% 95%)');
    expect(text[2]).toBe('hsl(220 9% 64%)');
    expect(text[3]).toBe('hsl(0 0% 40%)');
    expect(text[4]).toBe('hsl(0 0% 27%)');
  });

  it('semantic colors include success, warning, danger', () => {
    expect(semantic.success).toBe('hsl(142 71% 45%)');
    expect(semantic.warning).toBe('hsl(38 92% 50%)');
    expect(semantic.danger).toBe('hsl(0 84% 60%)');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @prism/pulse test`
Expected: FAIL — `Cannot find module './tokens'`

- [ ] **Step 3: Implement `tokens.ts`**

```ts
// packages/pulse/src/tokens.ts
/**
 * Praxiom Pulse tokens — TypeScript export.
 * Mirrors `tokens.css`. Use this for inline styles, chart libraries, or anywhere
 * a JS value is needed. CSS-first by default; reach for these only when CSS won't do.
 */

export const surface = [
  'hsl(0 0% 4%)',
  'hsl(0 0% 6%)',
  'hsl(0 0% 9%)',
  'hsl(0 0% 12%)',
  'hsl(0 0% 15%)',
] as const;

export const accent = {
  base: 'hsl(235 100% 65%)',
  glow: 'hsl(231 100% 74%)',
  soft: 'hsl(235 100% 65% / 0.12)',
  line: 'hsl(235 100% 65% / 0.3)',
} as const;

export const text = {
  1: 'hsl(0 0% 95%)',
  2: 'hsl(220 9% 64%)',
  3: 'hsl(0 0% 40%)',
  4: 'hsl(0 0% 27%)',
} as const;

export const semantic = {
  success: 'hsl(142 71% 45%)',
  successSoft: 'hsl(142 71% 45% / 0.15)',
  warning: 'hsl(38 92% 50%)',
  warningSoft: 'hsl(38 92% 50% / 0.15)',
  danger: 'hsl(0 84% 60%)',
  dangerSoft: 'hsl(0 84% 60% / 0.15)',
} as const;

export const radius = {
  sm: '4px',
  md: '6px',
  lg: '8px',
  xl: '10px',
  '2xl': '12px',
} as const;

export const space = {
  0.5: '2px',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  12: '48px',
} as const;
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm --filter @prism/pulse test`
Expected: PASS — 4/4 tests pass.

- [ ] **Step 5: Commit**

```bash
git add packages/pulse/src/tokens.ts packages/pulse/src/tokens.test.ts
git commit -m "feat(pulse): add tokens.ts TS export with parity test"
```

---

### Task 4: Implement `reset.css`

**Files:**
- Create: `packages/pulse/src/reset.css`

- [ ] **Step 1: Write the reset**

```css
/*
 * Praxiom Pulse — reset.
 * The "no borders" rule lives here. Borders are opted in for inputs and focus rings.
 * Box-sizing border-box and zero margin/padding are conventional.
 */

*,
*::before,
*::after {
  box-sizing: border-box;
  border-color: transparent;
}

* {
  margin: 0;
  padding: 0;
}

html {
  background: var(--surface-0);
  color: var(--text-1);
  font-family: var(--font-body, system-ui, sans-serif);
  font-size: 14px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

body {
  min-height: 100vh;
  background: var(--surface-0);
  color: var(--text-1);
}

/* Headings use the display family by default. Override per-component as needed. */
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-display, system-ui, sans-serif);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-1);
}

h1 { font-size: var(--text-h1); line-height: 1.15; }
h2 { font-size: var(--text-h2); line-height: 1.2; }
h3 { font-size: var(--text-h3); line-height: 1.3; font-weight: 600; }

code, pre, kbd, samp {
  font-family: var(--font-mono, ui-monospace, monospace);
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  background: none;
  border: none;
  font-family: inherit;
  cursor: pointer;
}

input, select, textarea {
  font-family: inherit;
  font-size: inherit;
  color: inherit;
  background: var(--surface-2);
  border: 1px solid var(--surface-4);
  border-radius: var(--radius-md);
  padding: 8px 12px;
  outline: none;
}

input:focus-visible,
select:focus-visible,
textarea:focus-visible,
button:focus-visible,
a:focus-visible {
  border-color: transparent;
  box-shadow: 0 0 0 2px var(--accent-line);
}

/* Selection */
::selection {
  background: var(--accent-soft);
  color: var(--accent-glow);
}

/* Scrollbars (webkit only — Firefox uses scrollbar-color via defaults) */
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: var(--surface-4);
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--text-4);
}
```

- [ ] **Step 2: Commit**

```bash
git add packages/pulse/src/reset.css
git commit -m "feat(pulse): add reset.css with no-borders rule and base typography"
```

---

### Task 5: Implement `animations.css`

**Files:**
- Create: `packages/pulse/src/animations.css`

- [ ] **Step 1: Write the keyframes and utility classes**

```css
/*
 * Praxiom Pulse — motion.
 * Five animations. Each utility class encapsulates duration and easing.
 */

/* 1 — pulse-dot: live status indicator */
@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(0.85); }
}
.pulse-dot {
  animation: pulse-dot 2s ease-in-out infinite;
}

/* 2 — shimmer: loading skeleton */
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.shimmer {
  background: linear-gradient(
    90deg,
    var(--surface-2) 0%,
    var(--surface-3) 50%,
    var(--surface-2) 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.4s linear infinite;
}

/* 3 — streaming-cursor: AI is writing caret */
@keyframes streaming-cursor {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
.streaming-cursor::after {
  content: '▎';
  margin-left: 2px;
  color: var(--accent);
  animation: streaming-cursor 0.9s step-end infinite;
}

/* 4 — fade-in: page/modal entrance */
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
.fade-in {
  animation: fade-in 200ms ease-out;
}

/* 5 — slide-in-right: side panel/drawer entrance */
@keyframes slide-in-right {
  from { opacity: 0; transform: translateX(16px); }
  to { opacity: 1; transform: translateX(0); }
}
.slide-in-right {
  animation: slide-in-right 240ms cubic-bezier(0.16, 1, 0.3, 1);
}

/* Reduced motion respect */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add packages/pulse/src/animations.css
git commit -m "feat(pulse): add 5 motion keyframes with reduced-motion support"
```

---

### Task 6: Implement `fonts.ts`

**Files:**
- Create: `packages/pulse/src/fonts.ts`

- [ ] **Step 1: Write the font setup**

```ts
// packages/pulse/src/fonts.ts
/**
 * Praxiom Pulse fonts.
 *
 * Three families loaded via next/font/google with separate CSS variables:
 *   --font-display  → Outfit (headings, UI labels, KPI numbers)
 *   --font-body     → Inter (body, paragraphs, table content)
 *   --font-mono     → JetBrains Mono (code, IDs, tabular numbers)
 *
 * Apps spread `pulseFonts.className` onto <html> to set all three variables at once.
 */

import { Outfit, Inter, JetBrains_Mono } from 'next/font/google';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const pulseFonts = {
  /** Spread onto <html> to set all three CSS variables. */
  className: `${outfit.variable} ${inter.variable} ${jetbrainsMono.variable}`,
  /** Individual font objects, in case a component needs the className for a specific family. */
  outfit,
  inter,
  jetbrainsMono,
};
```

- [ ] **Step 2: Commit**

```bash
git add packages/pulse/src/fonts.ts
git commit -m "feat(pulse): add Outfit + Inter + JetBrains Mono via next/font"
```

---

### Task 7: Implement `LenisProvider.tsx`

**Files:**
- Create: `packages/pulse/src/LenisProvider.tsx`

- [ ] **Step 1: Write the provider**

```tsx
// packages/pulse/src/LenisProvider.tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add packages/pulse/src/LenisProvider.tsx
git commit -m "feat(pulse): add LenisProvider with reduced-motion respect"
```

---

### Task 8: Add `index.ts` barrel and verify build

**Files:**
- Create: `packages/pulse/src/index.ts`

- [ ] **Step 1: Write the barrel**

```ts
// packages/pulse/src/index.ts
export * from './tokens';
export { pulseFonts } from './fonts';
export { LenisProvider } from './LenisProvider';
```

- [ ] **Step 2: Run typecheck**

Run: `pnpm --filter @prism/pulse typecheck`
Expected: PASS — no errors.

- [ ] **Step 3: Run tests**

Run: `pnpm --filter @prism/pulse test`
Expected: PASS — tokens test passes.

- [ ] **Step 4: Commit**

```bash
git add packages/pulse/src/index.ts
git commit -m "feat(pulse): export barrel and verify typecheck"
```

---

## Phase 2 — Marketing migration

### Task 9: Wire `@prism/pulse` into marketing

**Files:**
- Modify: `apps/marketing/package.json`
- Modify: `apps/marketing/src/app/layout.tsx`
- Modify: `apps/marketing/src/app/globals.css`

- [ ] **Step 1: Add `@prism/pulse` to marketing deps**

Edit `apps/marketing/package.json` — add `"@prism/pulse": "workspace:*"` to `dependencies`. Then:

Run: `pnpm install`
Expected: `@prism/pulse` linked into `apps/marketing/node_modules`.

- [ ] **Step 2: Update `apps/marketing/src/app/layout.tsx`**

Replace the existing layout. Read the file first to preserve metadata, but the structure becomes:

```tsx
import '@prism/pulse/tokens.css';
import '@prism/pulse/reset.css';
import '@prism/pulse/animations.css';
import './globals.css';

import type { Metadata } from 'next';
import { pulseFonts } from '@prism/pulse/fonts';
import { LenisProvider } from '@prism/pulse/LenisProvider';

export const metadata: Metadata = {
  title: 'PRISM — AI-native content operating system',
  description: 'Multi-tenant AI-native content operating system by Praxiom.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={pulseFonts.className} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Reduce `apps/marketing/src/app/globals.css`**

Read the current file first. The new globals only contains marketing-app-specific overrides. The shared tokens/reset/animations now come from `@prism/pulse`. Keep any Tailwind directives the marketing site uses; remove any token redefinitions that now live in pulse.

The new `globals.css` should be:

```css
@import 'tailwindcss';

/* Marketing-specific tweaks. Pulse tokens are imported in layout.tsx. */

html {
  scroll-behavior: smooth;
}

/* Marketing site uses a slightly larger body font than dashboard */
body {
  font-size: 16px;
  line-height: 1.65;
}
```

- [ ] **Step 4: Run typecheck**

Run: `pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 5: Run tests**

Run: `pnpm --filter @prism/marketing test`
Expected: PASS (pulse.test.ts may fail until next task — that's OK if so).

- [ ] **Step 6: Commit**

```bash
git add apps/marketing/package.json apps/marketing/src/app/layout.tsx apps/marketing/src/app/globals.css
git commit -m "feat(marketing): adopt @prism/pulse tokens, fonts, and Lenis smooth scroll"
```

---

### Task 10: Migrate `apps/marketing/src/lib/pulse.ts` to re-export

**Files:**
- Modify: `apps/marketing/src/lib/pulse.ts`
- Modify: `apps/marketing/src/lib/pulse.test.ts`

- [ ] **Step 1: Read the current `pulse.ts` to understand consumers**

Run: `cat apps/marketing/src/lib/pulse.ts`
Note what it exports so we keep backwards compatibility.

- [ ] **Step 2: Replace `pulse.ts` with a re-export plus any extras the marketing site needs**

```ts
// apps/marketing/src/lib/pulse.ts
/**
 * Marketing-app facade over the shared @prism/pulse package.
 * Existing components import from this path; we keep the path stable
 * but the values now come from the shared design system.
 */

export { surface, accent, text, semantic, radius, space } from '@prism/pulse';

// Marketing-specific aliases retained for backwards compatibility:
import { surface, accent, text } from '@prism/pulse';

export const pulse = {
  canvas: surface[0],
  surface1: surface[1],
  surface2: surface[2],
  surface3: surface[3],
  surface4: surface[4],
  indigo: accent.base,
  indigoHover: accent.glow,
  text1: text[1],
  text2: text[2],
} as const;
```

- [ ] **Step 3: Update the test to assert new values**

Replace `pulse.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { pulse } from './pulse';

describe('marketing pulse facade', () => {
  it('uses Pulse monochromatic surface scale', () => {
    expect(pulse.canvas).toBe('hsl(0 0% 4%)');
    expect(pulse.surface1).toBe('hsl(0 0% 6%)');
    expect(pulse.surface2).toBe('hsl(0 0% 9%)');
  });

  it('uses Electric Indigo accent', () => {
    expect(pulse.indigo).toBe('hsl(235 100% 65%)');
    expect(pulse.indigoHover).toBe('hsl(231 100% 74%)');
  });
});
```

- [ ] **Step 4: Run tests**

Run: `pnpm --filter @prism/marketing test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/lib/pulse.ts apps/marketing/src/lib/pulse.test.ts
git commit -m "refactor(marketing): pulse.ts now re-exports from @prism/pulse"
```

---

### Task 11: Sweep marketing components for hardcoded old colors

**Files:**
- Modify: any components referencing the old hex codes `#0d0d15`, `#12121c`, `#18182a`, `#1e1e33`, `#252540`, `#4f46e5`, `#4338ca`

- [ ] **Step 1: Find usages**

Run: `cd /Users/abhishek/prism && grep -r --include='*.tsx' --include='*.ts' --include='*.css' -E '(#0d0d15|#12121c|#18182a|#1e1e33|#252540|#4f46e5|#4338ca)' apps/marketing/src`

For each match:
- If in CSS: replace with `var(--surface-N)` or `var(--accent)` per the mapping in §1.2 of the spec
- If in TS/TSX inline styles: import the appropriate `pulse.surfaceN` / `pulse.indigo` from `@/lib/pulse`

- [ ] **Step 2: Build to verify nothing broke**

Run: `pnpm --filter @prism/marketing build`
Expected: BUILD SUCCESS.

- [ ] **Step 3: Commit**

```bash
git add apps/marketing/src/
git commit -m "chore(marketing): replace hardcoded old palette with Pulse tokens"
```

---

## Phase 3 — Operator shell foundation

### Task 12: Create dashboard route-group layout

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/layout.tsx`
- Create: `apps/cms/src/app/(frontend)/globals.css` (if not present)
- Modify: `apps/cms/src/app/(frontend)/layout.tsx`

- [ ] **Step 1: Update the frontend root layout to import Pulse + wrap in Lenis**

Replace `apps/cms/src/app/(frontend)/layout.tsx`:

```tsx
import '@prism/pulse/tokens.css';
import '@prism/pulse/reset.css';
import '@prism/pulse/animations.css';
import './globals.css';

import { ClerkProvider } from '@clerk/nextjs';
import { pulseFonts } from '@prism/pulse/fonts';
import { LenisProvider } from '@prism/pulse/LenisProvider';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'PRISM',
  description: 'Multi-tenant AI-native content operating system',
};

const CLERK_KEY = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';
const CLERK_ENABLED = CLERK_KEY.startsWith('pk_') && !CLERK_KEY.includes('REPLACE_ME');

export default function RootLayout({ children }: { children: ReactNode }) {
  const tree = (
    <html lang="en" className={pulseFonts.className} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );

  return CLERK_ENABLED ? <ClerkProvider>{tree}</ClerkProvider> : tree;
}
```

- [ ] **Step 2: Add `apps/cms/src/app/(frontend)/globals.css`**

```css
/* Frontend-app overrides. Pulse tokens come from layout.tsx imports. */

html, body {
  height: 100%;
}

#__next {
  min-height: 100vh;
}
```

- [ ] **Step 3: Add `@prism/pulse` to CMS deps**

Edit `apps/cms/package.json` — add `"@prism/pulse": "workspace:*"` to `dependencies`. Run:
`pnpm install`

- [ ] **Step 4: Build to confirm nothing regressed**

Run: `pnpm --filter @prism/cms typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/layout.tsx apps/cms/src/app/\(frontend\)/globals.css apps/cms/package.json
git commit -m "feat(cms): wire @prism/pulse + Lenis into frontend route group"
```

---

### Task 13: Build the operator shell layout

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/layout.tsx`
- Create: `apps/cms/src/app/(frontend)/dashboard/_components/Sidebar.tsx`
- Create: `apps/cms/src/app/(frontend)/dashboard/_components/Topbar.tsx`
- Create: `apps/cms/src/app/(frontend)/dashboard/_components/TenantSwitcher.tsx`

- [ ] **Step 1: Create the sidebar component**

```tsx
// apps/cms/src/app/(frontend)/dashboard/_components/Sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TenantSwitcher } from './TenantSwitcher';

type NavItem = { href: string; icon: string; label: string; badge?: string };
type NavSection = { title: string; items: NavItem[] };

const sections: NavSection[] = [
  {
    title: 'Operator',
    items: [
      { href: '/dashboard/command', icon: '⚡', label: 'Command' },
      { href: '/dashboard/strategy', icon: '💡', label: 'Strategy' },
      { href: '/dashboard/agents', icon: '🤖', label: 'Agents' },
    ],
  },
  {
    title: 'Content',
    items: [
      { href: '/dashboard/briefs', icon: '📝', label: 'Briefs' },
      { href: '/dashboard/distribution', icon: '📤', label: 'Distribution' },
    ],
  },
  {
    title: 'Insights',
    items: [{ href: '/dashboard/analytics', icon: '📈', label: 'Analytics' }],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="dash-sidebar">
      <div className="dash-sidebar__top">
        <TenantSwitcher />
      </div>
      <nav className="dash-sidebar__nav">
        {sections.map((section) => (
          <div key={section.title}>
            <div className="dash-sidebar__section-label">{section.title}</div>
            {section.items.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dash-sidebar__item ${active ? 'is-active' : ''}`}
                >
                  <span className="dash-sidebar__icon">{item.icon}</span>
                  <span className="dash-sidebar__label">{item.label}</span>
                  {item.badge && <span className="dash-sidebar__badge">{item.badge}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="dash-sidebar__bottom">
        <Link href="/dashboard/settings" className="dash-sidebar__item">
          <span className="dash-sidebar__icon">⚙️</span>
          <span className="dash-sidebar__label">Settings</span>
        </Link>
        <Link href="/admin" className="dash-sidebar__item" target="_blank">
          <span className="dash-sidebar__icon">📚</span>
          <span className="dash-sidebar__label">Switch to admin</span>
        </Link>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Create the tenant switcher**

```tsx
// apps/cms/src/app/(frontend)/dashboard/_components/TenantSwitcher.tsx
'use client';

export function TenantSwitcher() {
  // v1: static placeholder. Wire to /api/tenants once multi-tenant data is available client-side.
  return (
    <button type="button" className="dash-tenant-switcher">
      <span className="dash-tenant-switcher__avatar">A</span>
      <span className="dash-tenant-switcher__name">Acme Corp</span>
      <span className="dash-tenant-switcher__chevron">⌄</span>
    </button>
  );
}
```

- [ ] **Step 3: Create the topbar**

```tsx
// apps/cms/src/app/(frontend)/dashboard/_components/Topbar.tsx
import type { ReactNode } from 'react';

type TopbarProps = {
  crumbs?: { label: string; href?: string }[];
  title?: string;
  meta?: string;
  actions?: ReactNode;
};

export function Topbar({ crumbs, title, meta, actions }: TopbarProps) {
  return (
    <header className="dash-topbar">
      <div className="dash-topbar__left">
        {crumbs && (
          <div className="dash-topbar__crumbs">
            {crumbs.map((c, i) => (
              <span key={i}>
                {i > 0 && <span className="dash-topbar__crumb-sep"> / </span>}
                <span className={i === crumbs.length - 1 ? 'is-current' : ''}>{c.label}</span>
              </span>
            ))}
          </div>
        )}
        {title && <h1 className="dash-topbar__title">{title}</h1>}
        {meta && <div className="dash-topbar__meta">{meta}</div>}
      </div>
      {actions && <div className="dash-topbar__actions">{actions}</div>}
    </header>
  );
}
```

- [ ] **Step 4: Create the dashboard layout that frames every page**

```tsx
// apps/cms/src/app/(frontend)/dashboard/layout.tsx
import type { ReactNode } from 'react';
import { Sidebar } from './_components/Sidebar';
import './dashboard.css';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="dash-shell">
      <Sidebar />
      <main className="dash-main">{children}</main>
    </div>
  );
}
```

- [ ] **Step 5: Create `dashboard.css` with all shell styles**

```css
/* apps/cms/src/app/(frontend)/dashboard/dashboard.css */

/* Shell ----------------------------------------------------------------- */
.dash-shell {
  display: flex;
  min-height: 100vh;
  background: var(--surface-0);
  color: var(--text-1);
}

.dash-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

/* Sidebar --------------------------------------------------------------- */
.dash-sidebar {
  width: 220px;
  flex-shrink: 0;
  background: var(--surface-1);
  display: flex;
  flex-direction: column;
}

.dash-sidebar__top {
  padding: 16px;
}

.dash-sidebar__nav {
  flex: 1;
  padding: 8px 8px 16px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
}

.dash-sidebar__section-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-4);
  padding: 12px 12px 4px;
  font-family: var(--font-display);
}

.dash-sidebar__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 12px;
  height: 34px;
  border-radius: var(--radius-lg);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-3);
  cursor: pointer;
  transition: background 100ms ease, color 100ms ease;
}

.dash-sidebar__item:hover {
  background: var(--surface-2);
  color: var(--text-2);
}

.dash-sidebar__item.is-active {
  background: var(--accent-soft);
  color: var(--accent-glow);
}

.dash-sidebar__icon {
  width: 16px;
  text-align: center;
  font-size: 14px;
}

.dash-sidebar__label {
  flex: 1;
}

.dash-sidebar__badge {
  font-size: 10px;
  font-weight: 700;
  background: var(--accent-soft);
  color: var(--accent-glow);
  padding: 1px 6px;
  border-radius: 10px;
}

.dash-sidebar__bottom {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* Tenant switcher */
.dash-tenant-switcher {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  background: var(--surface-2);
  border-radius: var(--radius-lg);
  padding: 8px 10px;
  cursor: pointer;
  transition: background 100ms ease;
}
.dash-tenant-switcher:hover {
  background: var(--surface-3);
}
.dash-tenant-switcher__avatar {
  width: 26px;
  height: 26px;
  border-radius: var(--radius-md);
  background: var(--accent-soft);
  color: var(--accent-glow);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  font-family: var(--font-display);
  flex-shrink: 0;
}
.dash-tenant-switcher__name {
  flex: 1;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-1);
}
.dash-tenant-switcher__chevron {
  font-size: 10px;
  color: var(--text-4);
}

/* Topbar ---------------------------------------------------------------- */
.dash-topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 24px;
  background: var(--surface-0);
  flex-shrink: 0;
}

.dash-topbar__crumbs {
  font-size: 11px;
  color: var(--text-3);
  font-family: var(--font-body);
}

.dash-topbar__crumbs .is-current {
  color: var(--text-2);
}

.dash-topbar__title {
  font-size: var(--text-h2);
  font-weight: 700;
  color: var(--text-1);
  margin-top: 2px;
  letter-spacing: -0.02em;
}

.dash-topbar__meta {
  font-size: 11px;
  color: var(--text-3);
  margin-top: 2px;
}

.dash-topbar__actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}

/* Page content ---------------------------------------------------------- */
.dash-content {
  padding: 8px 24px 32px;
  flex: 1;
  overflow-y: auto;
}

/* Buttons --------------------------------------------------------------- */
.btn {
  font-size: 12px;
  font-weight: 600;
  font-family: var(--font-display);
  padding: 7px 14px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 120ms ease;
}
.btn--primary { background: var(--accent); color: #fff; }
.btn--primary:hover { background: var(--accent-glow); }
.btn--secondary { background: var(--surface-3); color: var(--text-1); }
.btn--secondary:hover { background: var(--surface-4); }
.btn--ghost { background: transparent; color: var(--text-2); }
.btn--ghost:hover { background: var(--surface-2); color: var(--text-1); }

/* Cards ---------------------------------------------------------------- */
.card {
  background: var(--surface-2);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
}
.card-section-label {
  font-size: var(--text-micro);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-3);
  margin-bottom: 8px;
  font-family: var(--font-display);
}

/* KPI cards */
.kpi-card {
  background: var(--surface-2);
  border-radius: var(--radius-xl);
  padding: 14px 18px;
}
.kpi-card__label {
  font-size: var(--text-micro);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-4);
  font-family: var(--font-display);
  margin-bottom: 6px;
}
.kpi-card__value {
  font-size: var(--text-mono-stat);
  font-weight: 700;
  font-family: var(--font-mono);
  color: var(--text-1);
  line-height: 1;
  letter-spacing: -0.02em;
}
.kpi-card__value--accent { color: var(--accent-glow); }
.kpi-card__delta {
  font-size: 11px;
  margin-top: 4px;
  color: var(--success);
}
.kpi-card__delta--neg { color: var(--text-3); }

/* Status pill */
.pill {
  display: inline-block;
  font-size: var(--text-micro);
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  text-transform: capitalize;
  font-family: var(--font-display);
}
.pill--draft { background: var(--surface-3); color: var(--text-2); }
.pill--review { background: var(--warning-soft); color: var(--warning); }
.pill--approved { background: var(--success-soft); color: var(--success); }
.pill--suggested { background: var(--accent-soft); color: var(--accent-glow); }
.pill--running { background: var(--success-soft); color: var(--success); }
.pill--idle { background: var(--surface-3); color: var(--text-3); }

/* AI banner */
.ai-banner {
  background: var(--accent-soft);
  border-radius: var(--radius-lg);
  padding: 10px 14px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
  margin-bottom: 18px;
}
.ai-banner__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-glow);
  flex-shrink: 0;
  margin-top: 6px;
  box-shadow: 0 0 8px var(--accent-line);
}
.ai-banner__text {
  font-size: 12px;
  color: var(--text-2);
  line-height: 1.5;
}
.ai-banner__text strong { color: var(--accent-glow); }
```

- [ ] **Step 6: Replace `dashboard/page.tsx` with redirect to /command**

```tsx
// apps/cms/src/app/(frontend)/dashboard/page.tsx
import { redirect } from 'next/navigation';

export default function DashboardIndex() {
  redirect('/dashboard/command');
}
```

- [ ] **Step 7: Build to confirm**

Run: `pnpm --filter @prism/cms typecheck`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/
git commit -m "feat(dashboard): operator shell layout with sidebar, topbar, and tokens-based CSS"
```

---

## Phase 4 — New collections (Strategy + Agents)

### Task 14: Create `Strategy` collection

**Files:**
- Create: `packages/collections/src/strategy.ts`
- Create: `packages/collections/src/strategy.test.ts`
- Modify: `packages/collections/src/index.ts`

- [ ] **Step 1: Write the failing test**

```ts
// packages/collections/src/strategy.test.ts
import { describe, expect, it } from 'vitest';
import { Strategy } from './strategy';

describe('Strategy collection', () => {
  it('has slug "strategy"', () => {
    expect(Strategy.slug).toBe('strategy');
  });

  it('has pillars array field', () => {
    const fields = Strategy.fields as Array<{ name: string; type: string }>;
    const pillars = fields.find((f) => f.name === 'pillars');
    expect(pillars).toBeDefined();
    expect(pillars!.type).toBe('array');
  });

  it('has voiceTraits array field', () => {
    const fields = Strategy.fields as Array<{ name: string; type: string }>;
    const traits = fields.find((f) => f.name === 'voiceTraits');
    expect(traits).toBeDefined();
    expect(traits!.type).toBe('array');
  });

  it('has brandStatement richText field', () => {
    const fields = Strategy.fields as Array<{ name: string; type: string }>;
    const stmt = fields.find((f) => f.name === 'brandStatement');
    expect(stmt).toBeDefined();
    expect(stmt!.type).toBe('richText');
  });

  it('uses tenant-scoped access controls', () => {
    expect(Strategy.access?.read).toBeDefined();
    expect(Strategy.access?.create).toBeDefined();
    expect(Strategy.access?.update).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @prism/collections test strategy`
Expected: FAIL — `Cannot find module './strategy'`

- [ ] **Step 3: Implement `strategy.ts`**

```ts
// packages/collections/src/strategy.ts
import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

/**
 * Strategy — one document per tenant. Captures the editorial direction:
 * content pillars (with target weight), voice traits, and a brand statement.
 * Drives agent prompts and informs operator decisions.
 */
export const Strategy: CollectionConfig = {
  slug: 'strategy',
  admin: {
    useAsTitle: 'name',
    description: 'Editorial strategy — pillars, voice, and brand statement.',
    defaultColumns: ['name', 'updatedAt'],
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      defaultValue: 'Strategy',
      admin: { description: 'Just a label so the doc is easy to find.' },
    },
    {
      name: 'pillars',
      type: 'array',
      labels: { singular: 'Pillar', plural: 'Pillars' },
      fields: [
        { name: 'name', type: 'text', required: true },
        {
          name: 'weight',
          type: 'number',
          required: true,
          min: 0,
          max: 100,
          defaultValue: 25,
          admin: { description: 'Target percentage of content (0-100).' },
        },
        { name: 'description', type: 'textarea' },
      ],
    },
    {
      name: 'voiceTraits',
      type: 'array',
      labels: { singular: 'Voice trait', plural: 'Voice traits' },
      fields: [{ name: 'trait', type: 'text', required: true }],
    },
    {
      name: 'brandStatement',
      type: 'richText',
    },
  ],
};
```

- [ ] **Step 4: Export from `packages/collections/src/index.ts`**

Add: `export { Strategy } from './strategy';`

- [ ] **Step 5: Run tests to verify pass**

Run: `pnpm --filter @prism/collections test strategy`
Expected: PASS — 5/5.

- [ ] **Step 6: Commit**

```bash
git add packages/collections/src/strategy.ts packages/collections/src/strategy.test.ts packages/collections/src/index.ts
git commit -m "feat(collections): add Strategy collection with pillars + voice + brand statement"
```

---

### Task 15: Create `Agents` collection

**Files:**
- Create: `packages/collections/src/agents.ts`
- Create: `packages/collections/src/agents.test.ts`
- Modify: `packages/collections/src/index.ts`

- [ ] **Step 1: Write the failing test**

```ts
// packages/collections/src/agents.test.ts
import { describe, expect, it } from 'vitest';
import { Agents } from './agents';

describe('Agents collection', () => {
  it('has slug "agents"', () => {
    expect(Agents.slug).toBe('agents');
  });

  it('has type field with 4 options', () => {
    const fields = Agents.fields as Array<{ name: string; type: string; options?: unknown[] }>;
    const type = fields.find((f) => f.name === 'type');
    expect(type).toBeDefined();
    expect(type!.type).toBe('select');
    expect(type!.options).toHaveLength(4);
  });

  it('has status field with running/idle options', () => {
    const fields = Agents.fields as Array<{ name: string; type: string; options?: unknown[] }>;
    const status = fields.find((f) => f.name === 'status');
    expect(status).toBeDefined();
    expect(status!.options).toHaveLength(2);
  });

  it('has prompt textarea field', () => {
    const fields = Agents.fields as Array<{ name: string; type: string }>;
    const prompt = fields.find((f) => f.name === 'prompt');
    expect(prompt).toBeDefined();
    expect(prompt!.type).toBe('textarea');
  });

  it('has model field defaulting to claude-sonnet', () => {
    const fields = Agents.fields as Array<{ name: string; defaultValue?: unknown }>;
    const model = fields.find((f) => f.name === 'model');
    expect(model!.defaultValue).toBe('claude-sonnet');
  });

  it('uses tenant-scoped access controls', () => {
    expect(Agents.access?.read).toBeDefined();
    expect(Agents.access?.create).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @prism/collections test agents`
Expected: FAIL.

- [ ] **Step 3: Implement `agents.ts`**

```ts
// packages/collections/src/agents.ts
import type { CollectionConfig } from 'payload';
import { tenantScopedRead, tenantScopedWrite } from './access/tenant-scoped';

/**
 * Agents — configurable workers per tenant.
 * In v1 there are four built-in types: brief-writer, research, analytics, distribution.
 * Each agent has a prompt, model, trigger config, and a status.
 */
export const Agents: CollectionConfig = {
  slug: 'agents',
  admin: {
    useAsTitle: 'name',
    description: 'AI agents that suggest briefs, research, analyze, and distribute content.',
    defaultColumns: ['name', 'type', 'status', 'lastRunAt'],
  },
  access: {
    read: tenantScopedRead,
    create: tenantScopedWrite,
    update: tenantScopedWrite,
    delete: tenantScopedWrite,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Brief writer', value: 'brief-writer' },
        { label: 'Research', value: 'research' },
        { label: 'Analytics', value: 'analytics' },
        { label: 'Distribution', value: 'distribution' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'idle',
      options: [
        { label: 'Running', value: 'running' },
        { label: 'Idle', value: 'idle' },
      ],
    },
    { name: 'description', type: 'textarea' },
    {
      name: 'prompt',
      type: 'textarea',
      admin: { description: 'System prompt used when the agent runs.' },
    },
    {
      name: 'model',
      type: 'select',
      required: true,
      defaultValue: 'claude-sonnet',
      options: [
        { label: 'Claude Sonnet 4', value: 'claude-sonnet' },
        { label: 'Claude Opus 4', value: 'claude-opus' },
        { label: 'Claude Haiku 4', value: 'claude-haiku' },
      ],
    },
    {
      name: 'trigger',
      type: 'select',
      required: true,
      defaultValue: 'manual',
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Cron', value: 'cron' },
        { label: 'Event', value: 'event' },
      ],
    },
    { name: 'cronSchedule', type: 'text', admin: { condition: (d) => d?.trigger === 'cron' } },
    { name: 'lastRunAt', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'metrics', type: 'json', admin: { description: 'Computed counters (runs, output, success rate).' } },
  ],
};
```

- [ ] **Step 4: Export from `packages/collections/src/index.ts`**

Add: `export { Agents } from './agents';`

- [ ] **Step 5: Run tests**

Run: `pnpm --filter @prism/collections test agents`
Expected: PASS — 6/6.

- [ ] **Step 6: Commit**

```bash
git add packages/collections/src/agents.ts packages/collections/src/agents.test.ts packages/collections/src/index.ts
git commit -m "feat(collections): add Agents collection with type/status/prompt/model fields"
```

---

### Task 16: Register Strategy + Agents in `payload.config.ts`

**Files:**
- Modify: `apps/cms/src/payload.config.ts`

- [ ] **Step 1: Add to imports**

Read the current config, then add to the import block:

```ts
import { Agents, Strategy } from '@prism/collections';
```

(combine with the existing destructured import).

- [ ] **Step 2: Register in `collections: []`**

Add `Strategy` and `Agents` to the collections array (before `AuditEvents`).

- [ ] **Step 3: Add to multi-tenant plugin's `collections` map**

In the `multiTenantPlugin({ collections: { ... } })` config, add:

```ts
strategy: {},
agents: {},
```

- [ ] **Step 4: Generate types**

Run: `pnpm --filter @prism/cms exec payload generate:types`
Expected: `payload-types.ts` updated with `Strategy` and `Agent` types.

- [ ] **Step 5: Run migrations**

Run: `pnpm --filter @prism/cms exec payload migrate`
Expected: New `strategy` and `agents` tables created.

- [ ] **Step 6: Commit**

```bash
git add apps/cms/src/payload.config.ts apps/cms/src/payload-types.ts apps/cms/src/migrations/
git commit -m "feat(cms): register Strategy + Agents collections and migrate db"
```

---

## Phase 5 — Operator screens

### Task 17: Build the Command page

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/command/page.tsx`
- Create: `apps/cms/src/app/(frontend)/dashboard/_components/KpiCard.tsx`

- [ ] **Step 1: Create `KpiCard.tsx`**

```tsx
// apps/cms/src/app/(frontend)/dashboard/_components/KpiCard.tsx
type KpiCardProps = {
  label: string;
  value: string | number;
  delta?: string;
  deltaNegative?: boolean;
  accent?: boolean;
};

export function KpiCard({ label, value, delta, deltaNegative, accent }: KpiCardProps) {
  return (
    <div className="kpi-card">
      <div className="kpi-card__label">{label}</div>
      <div className={`kpi-card__value ${accent ? 'kpi-card__value--accent' : ''}`}>{value}</div>
      {delta && (
        <div className={`kpi-card__delta ${deltaNegative ? 'kpi-card__delta--neg' : ''}`}>
          {delta}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Create the Command page**

```tsx
// apps/cms/src/app/(frontend)/dashboard/command/page.tsx
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';
import { getPayload } from 'payload';
import config from '@payload-config';

async function getCommandData() {
  const payload = await getPayload({ config });
  const [briefs, posts, subscribers, agents] = await Promise.all([
    payload.find({ collection: 'content-briefs', limit: 0 }).catch(() => ({ totalDocs: 0 })),
    payload.find({ collection: 'posts', limit: 0 }).catch(() => ({ totalDocs: 0 })),
    payload.find({ collection: 'subscribers', limit: 0 }).catch(() => ({ totalDocs: 0 })),
    payload.find({ collection: 'agents', where: { status: { equals: 'running' } }, limit: 0 })
      .catch(() => ({ totalDocs: 0 })),
  ]);
  return {
    briefsPending: briefs.totalDocs ?? 0,
    postsPublished: posts.totalDocs ?? 0,
    subscribersTotal: subscribers.totalDocs ?? 0,
    agentsActive: agents.totalDocs ?? 0,
  };
}

export default async function CommandPage() {
  const data = await getCommandData();
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      <Topbar
        title="Command"
        meta={today}
        actions={
          <>
            <button type="button" className="btn btn--ghost">View all briefs</button>
            <button type="button" className="btn btn--primary">+ New brief</button>
          </>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-kpis">
          <KpiCard label="Briefs pending" value={data.briefsPending} accent delta="needs review" />
          <KpiCard label="Published (30d)" value={data.postsPublished} delta="↑ since last month" />
          <KpiCard label="Subscribers" value={data.subscribersTotal.toLocaleString()} delta="growing" />
          <KpiCard label="Agents active" value={data.agentsActive} accent delta="running now" />
        </div>

        <div className="dash-lower">
          <div className="card">
            <div className="card-section-label">Activity feed</div>
            <ActivityItem dot="green" text="Brief agent generated 3 briefs" time="2m ago" />
            <ActivityItem dot="amber" text="3 briefs await your review" time="14m ago" />
            <ActivityItem dot="indigo" text="Newsletter sent · 412 opens" time="1h ago" />
            <ActivityItem dot="indigo" text="3 new subscribers joined" time="3h ago" />
          </div>
          <div className="card">
            <div className="card-section-label">Agents</div>
            <AgentRow icon="📝" name="Brief writer" status="running" />
            <AgentRow icon="🔍" name="Research" status="running" />
            <AgentRow icon="📊" name="Analytics" status="idle" />
            <AgentRow icon="📤" name="Distribution" status="idle" />
          </div>
        </div>
      </div>
    </>
  );
}

function ActivityItem({ dot, text, time }: { dot: 'green' | 'amber' | 'indigo'; text: string; time: string }) {
  const dotColor =
    dot === 'green' ? 'var(--success)' : dot === 'amber' ? 'var(--warning)' : 'var(--accent-glow)';
  return (
    <div className="dash-feed-item">
      <span className="dash-feed-item__dot" style={{ background: dotColor }} />
      <span className="dash-feed-item__text">{text}</span>
      <span className="dash-feed-item__time">{time}</span>
    </div>
  );
}

function AgentRow({ icon, name, status }: { icon: string; name: string; status: 'running' | 'idle' }) {
  return (
    <div className="dash-agent-row">
      <span className="dash-agent-row__icon">{icon}</span>
      <span className="dash-agent-row__name">{name}</span>
      <span className={`pill pill--${status}`}>{status === 'running' ? '● Running' : '○ Idle'}</span>
    </div>
  );
}
```

- [ ] **Step 3: Add page-specific styles to `dashboard.css`**

Append to `dashboard.css`:

```css
/* Command page */
.dash-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 18px;
}
.dash-lower {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

/* Activity feed */
.dash-feed-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}
.dash-feed-item + .dash-feed-item {
  border-top: 1px solid var(--surface-3);
}
.dash-feed-item__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}
.dash-feed-item__text {
  flex: 1;
  font-size: 12px;
  color: var(--text-2);
}
.dash-feed-item__time {
  font-size: 11px;
  color: var(--text-4);
  font-family: var(--font-mono);
}

/* Agent row in Command */
.dash-agent-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}
.dash-agent-row + .dash-agent-row {
  border-top: 1px solid var(--surface-3);
}
.dash-agent-row__icon {
  width: 24px;
  height: 24px;
  border-radius: var(--radius-md);
  background: var(--accent-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
}
.dash-agent-row__name {
  flex: 1;
  font-size: 12px;
  color: var(--text-2);
}
```

- [ ] **Step 4: Confirm typecheck**

Run: `pnpm --filter @prism/cms typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/command/ apps/cms/src/app/\(frontend\)/dashboard/_components/KpiCard.tsx apps/cms/src/app/\(frontend\)/dashboard/dashboard.css
git commit -m "feat(dashboard): Command page with KPIs, activity feed, and agent status"
```

---

### Task 18: Build the Briefs index page

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/briefs/page.tsx`

- [ ] **Step 1: Build the page**

```tsx
// apps/cms/src/app/(frontend)/dashboard/briefs/page.tsx
import { Topbar } from '../_components/Topbar';
import { getPayload } from 'payload';
import config from '@payload-config';
import Link from 'next/link';

async function getBriefs() {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'content-briefs',
      limit: 50,
      sort: '-updatedAt',
    });
    return result.docs;
  } catch {
    return [];
  }
}

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  review: 'In review',
  approved: 'Approved',
  suggested: 'Suggested',
};

export default async function BriefsPage() {
  const briefs = await getBriefs();

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Briefs' }]}
        title="Content briefs"
        actions={
          <>
            <button type="button" className="btn btn--ghost">Filter</button>
            <button type="button" className="btn btn--primary">+ New brief</button>
          </>
        }
      />
      <div className="dash-content fade-in">
        {briefs.length === 0 ? (
          <div className="empty-state">
            <h3>No briefs yet</h3>
            <p>Configure the brief agent to start receiving suggestions, or create one manually.</p>
            <button type="button" className="btn btn--primary">+ New brief</button>
          </div>
        ) : (
          <div className="dash-table">
            <div className="dash-table__head">
              <div>Title</div>
              <div>Status</div>
              <div>Author</div>
              <div>Updated</div>
            </div>
            {briefs.map((brief: { id: string; title?: string; status?: string; updatedAt?: string }) => (
              <Link key={brief.id} href={`/dashboard/briefs/${brief.id}`} className="dash-table__row">
                <div>
                  <div className="dash-table__title">{brief.title ?? 'Untitled'}</div>
                </div>
                <div>
                  <span className={`pill pill--${brief.status ?? 'draft'}`}>
                    {STATUS_LABELS[brief.status ?? 'draft'] ?? brief.status}
                  </span>
                </div>
                <div className="dash-table__cell">—</div>
                <div className="dash-table__cell">
                  {brief.updatedAt ? new Date(brief.updatedAt).toLocaleDateString() : '—'}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
```

- [ ] **Step 2: Add table + empty-state styles to `dashboard.css`**

Append:

```css
/* Empty state */
.empty-state {
  text-align: center;
  padding: 64px 20px;
  background: var(--surface-2);
  border-radius: var(--radius-2xl);
}
.empty-state h3 {
  font-size: var(--text-h3);
  color: var(--text-1);
  margin-bottom: 8px;
}
.empty-state p {
  font-size: 13px;
  color: var(--text-3);
  margin-bottom: 20px;
}

/* Table */
.dash-table {
  background: var(--surface-2);
  border-radius: var(--radius-xl);
  overflow: hidden;
}
.dash-table__head,
.dash-table__row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 16px;
  padding: 12px 18px;
  align-items: center;
}
.dash-table__head {
  font-size: var(--text-micro);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-4);
  background: rgba(0, 0, 0, 0.2);
  font-family: var(--font-display);
}
.dash-table__row {
  background: var(--surface-2);
  transition: background 100ms ease;
  cursor: pointer;
}
.dash-table__row:hover {
  background: var(--surface-3);
}
.dash-table__row + .dash-table__row {
  border-top: 1px solid var(--surface-3);
}
.dash-table__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-1);
}
.dash-table__cell {
  font-size: 12px;
  color: var(--text-3);
  font-family: var(--font-mono);
}
```

- [ ] **Step 3: Confirm typecheck**

Run: `pnpm --filter @prism/cms typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/briefs/ apps/cms/src/app/\(frontend\)/dashboard/dashboard.css
git commit -m "feat(dashboard): Briefs index with empty state and table"
```

---

### Task 19: Build Brief detail (split editor)

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/briefs/[id]/page.tsx`

- [ ] **Step 1: Build the page**

```tsx
// apps/cms/src/app/(frontend)/dashboard/briefs/[id]/page.tsx
import { Topbar } from '../../_components/Topbar';
import { getPayload } from 'payload';
import config from '@payload-config';
import { notFound } from 'next/navigation';

async function getBrief(id: string) {
  try {
    const payload = await getPayload({ config });
    return await payload.findByID({ collection: 'content-briefs', id });
  } catch {
    return null;
  }
}

export default async function BriefDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const brief = (await getBrief(id)) as
    | {
        id: string;
        title?: string;
        status?: string;
        topic?: string;
        targetAudience?: string;
        keyPoints?: string;
        keywords?: { keyword: string }[];
      }
    | null;

  if (!brief) notFound();

  return (
    <>
      <Topbar
        crumbs={[
          { label: 'Content' },
          { label: 'Briefs' },
          { label: brief.title ?? 'Brief' },
        ]}
        actions={
          <>
            <button type="button" className="btn btn--ghost">Reject</button>
            <button type="button" className="btn btn--ghost">Save draft</button>
            <button type="button" className="btn btn--primary">Approve & assign</button>
          </>
        }
      />
      <div className="dash-editor fade-in">
        <div className="dash-editor__main">
          {brief.status === 'suggested' && (
            <div className="ai-banner">
              <span className="ai-banner__dot pulse-dot" />
              <span className="ai-banner__text">
                <strong>Brief writer agent</strong> · Suggested based on your strategy. Review and approve to promote to a draft.
              </span>
            </div>
          )}

          <h1 className="dash-editor__title">{brief.title ?? 'Untitled brief'}</h1>
          <div className="dash-editor__subtitle">Brief detail · review before approval</div>

          <section className="dash-editor__section">
            <div className="card-section-label">Topic</div>
            <p className="dash-editor__text">{brief.topic ?? '—'}</p>
          </section>

          <section className="dash-editor__section">
            <div className="card-section-label">Target audience</div>
            <p className="dash-editor__text dash-editor__text--muted">{brief.targetAudience ?? '—'}</p>
          </section>

          <section className="dash-editor__section">
            <div className="card-section-label">Key points</div>
            <p className="dash-editor__text" style={{ whiteSpace: 'pre-line' }}>
              {brief.keyPoints ?? '—'}
            </p>
          </section>

          {brief.keywords && brief.keywords.length > 0 && (
            <section className="dash-editor__section">
              <div className="card-section-label">Keywords</div>
              <div className="dash-keywords">
                {brief.keywords.map((k, i) => (
                  <span key={i} className="dash-keyword">{k.keyword}</span>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="dash-editor__side">
          <SideSection label="Status">
            <SideRow k="Stage" v={<span className={`pill pill--${brief.status ?? 'draft'}`}>{brief.status ?? 'draft'}</span>} />
          </SideSection>
          <SideSection label="Strategy fit">
            <SideRow k="Pillar" v="—" />
            <SideRow k="Audience" v="—" />
          </SideSection>
        </aside>
      </div>
    </>
  );
}

function SideSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="dash-side-section">
      <div className="card-section-label">{label}</div>
      {children}
    </div>
  );
}

function SideRow({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="dash-side-row">
      <span className="dash-side-row__k">{k}</span>
      <span className="dash-side-row__v">{v}</span>
    </div>
  );
}
```

- [ ] **Step 2: Add editor styles to `dashboard.css`**

Append:

```css
/* Brief editor (split) */
.dash-editor {
  display: grid;
  grid-template-columns: 1fr 320px;
  flex: 1;
  min-height: 0;
}
.dash-editor__main {
  padding: 24px 28px;
  overflow-y: auto;
}
.dash-editor__title {
  font-size: var(--text-h1);
  font-weight: 700;
  font-family: var(--font-display);
  letter-spacing: -0.025em;
  color: var(--text-1);
  margin-bottom: 4px;
}
.dash-editor__subtitle {
  font-size: 12px;
  color: var(--text-3);
  margin-bottom: 24px;
}
.dash-editor__section {
  margin-bottom: 22px;
}
.dash-editor__text {
  font-size: 14px;
  color: var(--text-1);
  line-height: 1.7;
}
.dash-editor__text--muted {
  color: var(--text-2);
}
.dash-keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.dash-keyword {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  background: var(--surface-3);
  color: var(--text-2);
}

.dash-editor__side {
  background: var(--surface-1);
  padding: 24px 22px;
  overflow-y: auto;
}
.dash-side-section + .dash-side-section { margin-top: 24px; }
.dash-side-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  font-size: 12px;
}
.dash-side-row__k { color: var(--text-3); }
.dash-side-row__v { color: var(--text-1); font-weight: 500; }
```

- [ ] **Step 3: Confirm typecheck**

Run: `pnpm --filter @prism/cms typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/briefs/\[id\]/ apps/cms/src/app/\(frontend\)/dashboard/dashboard.css
git commit -m "feat(dashboard): Brief detail split editor with AI banner"
```

---

### Task 20: Scaffold the remaining 5 screens (Strategy, Agents, Distribution, Analytics, Settings)

Each screen gets a real layout with the spec'd structure but placeholder data — wired enough that the navigation works and the visual treatment is correct. Real data integration is a follow-up plan.

**Files:**
- Create: `apps/cms/src/app/(frontend)/dashboard/strategy/page.tsx`
- Create: `apps/cms/src/app/(frontend)/dashboard/agents/page.tsx`
- Create: `apps/cms/src/app/(frontend)/dashboard/distribution/page.tsx`
- Create: `apps/cms/src/app/(frontend)/dashboard/analytics/page.tsx`
- Create: `apps/cms/src/app/(frontend)/dashboard/settings/page.tsx`

- [ ] **Step 1: Strategy page**

```tsx
// apps/cms/src/app/(frontend)/dashboard/strategy/page.tsx
import { Topbar } from '../_components/Topbar';
import { getPayload } from 'payload';
import config from '@payload-config';

async function getStrategy() {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'strategy', limit: 1 });
    return result.docs[0];
  } catch {
    return null;
  }
}

export default async function StrategyPage() {
  const strategy = (await getStrategy()) as
    | { pillars?: { name: string; weight: number }[]; voiceTraits?: { trait: string }[] }
    | undefined;

  const pillars = strategy?.pillars ?? [];
  const traits = strategy?.voiceTraits ?? [];

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Operator' }, { label: 'Strategy' }]}
        title="Strategy"
        actions={
          <>
            <button type="button" className="btn btn--ghost">Edit voice</button>
            <button type="button" className="btn btn--primary">+ Pillar</button>
          </>
        }
      />
      <div className="dash-content fade-in">
        <div className="dash-strategy">
          <div className="card">
            <div className="card-section-label">Content pillars</div>
            {pillars.length === 0 ? (
              <p className="dash-editor__text dash-editor__text--muted">No pillars set yet.</p>
            ) : (
              pillars.map((p, i) => (
                <div key={i} className="dash-pillar">
                  <div className="dash-pillar__bar" />
                  <div className="dash-pillar__name">{p.name}</div>
                  <div className="dash-pillar__pct">{p.weight}%</div>
                </div>
              ))
            )}
          </div>
          <div className="card">
            <div className="card-section-label">Voice & tone</div>
            {traits.length === 0 ? (
              <p className="dash-editor__text dash-editor__text--muted">No traits set yet.</p>
            ) : (
              <div className="dash-keywords">
                {traits.map((t, i) => (
                  <span key={i} className="dash-keyword" style={{ background: 'var(--surface-3)' }}>
                    {t.trait}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="card">
            <div className="card-section-label">This month</div>
            <p className="dash-editor__text dash-editor__text--muted">Calendar coming soon.</p>
          </div>
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Agents page**

```tsx
// apps/cms/src/app/(frontend)/dashboard/agents/page.tsx
import { Topbar } from '../_components/Topbar';
import { getPayload } from 'payload';
import config from '@payload-config';

async function getAgents() {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({ collection: 'agents', limit: 50 });
    return result.docs;
  } catch {
    return [];
  }
}

const TYPE_ICONS: Record<string, string> = {
  'brief-writer': '📝',
  research: '🔍',
  analytics: '📊',
  distribution: '📤',
};

export default async function AgentsPage() {
  const agents = (await getAgents()) as Array<{
    id: string;
    name: string;
    type?: string;
    status?: string;
    description?: string;
  }>;

  return (
    <>
      <Topbar
        crumbs={[{ label: 'Operator' }, { label: 'Agents' }]}
        title="Agents"
        actions={
          <>
            <button type="button" className="btn btn--ghost">Templates</button>
            <button type="button" className="btn btn--primary">+ New agent</button>
          </>
        }
      />
      <div className="dash-content fade-in">
        {agents.length === 0 ? (
          <div className="empty-state">
            <h3>No agents configured yet</h3>
            <p>Create your first agent to start surfacing briefs and automating distribution.</p>
            <button type="button" className="btn btn--primary">+ New agent</button>
          </div>
        ) : (
          <div className="dash-agents-grid">
            {agents.map((agent) => (
              <div key={agent.id} className="card">
                <div className="dash-agent-card__head">
                  <div className="dash-agent-card__icon">
                    {TYPE_ICONS[agent.type ?? ''] ?? '🤖'}
                  </div>
                  <div className="dash-agent-card__info">
                    <h3>{agent.name}</h3>
                    <p>{agent.description ?? 'No description.'}</p>
                  </div>
                  <span className={`pill pill--${agent.status ?? 'idle'}`}>
                    {agent.status === 'running' ? '● Running' : '○ Idle'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
```

- [ ] **Step 3: Distribution, Analytics, Settings (placeholders with the right shell)**

```tsx
// apps/cms/src/app/(frontend)/dashboard/distribution/page.tsx
import { Topbar } from '../_components/Topbar';

export default function DistributionPage() {
  return (
    <>
      <Topbar
        crumbs={[{ label: 'Content' }, { label: 'Distribution' }]}
        title="Distribution"
        actions={<button type="button" className="btn btn--primary">+ Channel</button>}
      />
      <div className="dash-content fade-in">
        <div className="empty-state">
          <h3>No channels configured</h3>
          <p>Add a channel to start shipping content. Email, RSS, webhook, or social.</p>
          <button type="button" className="btn btn--primary">+ Channel</button>
        </div>
      </div>
    </>
  );
}
```

```tsx
// apps/cms/src/app/(frontend)/dashboard/analytics/page.tsx
import { Topbar } from '../_components/Topbar';
import { KpiCard } from '../_components/KpiCard';

export default function AnalyticsPage() {
  return (
    <>
      <Topbar
        crumbs={[{ label: 'Insights' }, { label: 'Analytics' }]}
        title="Analytics"
      />
      <div className="dash-content fade-in">
        <div className="dash-kpis">
          <KpiCard label="Subscribers" value="—" />
          <KpiCard label="Opens" value="—" />
          <KpiCard label="Click-through" value="—" />
          <KpiCard label="Velocity" value="—" />
        </div>
        <div className="card" style={{ marginTop: 16, minHeight: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: 'var(--text-3)' }}>Performance charts coming soon.</p>
        </div>
      </div>
    </>
  );
}
```

```tsx
// apps/cms/src/app/(frontend)/dashboard/settings/page.tsx
import { Topbar } from '../_components/Topbar';

export default function SettingsPage() {
  return (
    <>
      <Topbar crumbs={[{ label: 'Settings' }]} title="Settings" />
      <div className="dash-content fade-in">
        <div className="card">
          <div className="card-section-label">General</div>
          <p className="dash-editor__text dash-editor__text--muted">
            Manage tenant info, members, billing, and integrations from <a href="/admin" style={{ color: 'var(--accent-glow)' }}>the admin</a>.
          </p>
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 4: Add Strategy + Agents-grid styles to `dashboard.css`**

Append:

```css
/* Strategy */
.dash-strategy {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.dash-pillar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
}
.dash-pillar + .dash-pillar { border-top: 1px solid var(--surface-3); }
.dash-pillar__bar {
  width: 3px;
  height: 24px;
  background: var(--accent);
  border-radius: 2px;
  flex-shrink: 0;
}
.dash-pillar__name {
  flex: 1;
  font-size: 13px;
  color: var(--text-1);
  font-weight: 500;
}
.dash-pillar__pct {
  font-size: 12px;
  color: var(--text-3);
  font-family: var(--font-mono);
}

/* Agents grid */
.dash-agents-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.dash-agent-card__head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.dash-agent-card__icon {
  width: 38px;
  height: 38px;
  border-radius: var(--radius-lg);
  background: var(--accent-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  flex-shrink: 0;
}
.dash-agent-card__info { flex: 1; }
.dash-agent-card__info h3 {
  font-size: 14px;
  margin-bottom: 4px;
}
.dash-agent-card__info p {
  font-size: 12px;
  color: var(--text-3);
  line-height: 1.5;
}
```

- [ ] **Step 5: Confirm typecheck**

Run: `pnpm --filter @prism/cms typecheck`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add apps/cms/src/app/\(frontend\)/dashboard/
git commit -m "feat(dashboard): scaffold Strategy, Agents, Distribution, Analytics, Settings"
```

---

## Phase 6 — Theme the Payload admin

### Task 21: Override Payload admin styles to use Pulse tokens

**Files:**
- Modify: `apps/cms/src/app/(payload)/custom.scss`

- [ ] **Step 1: Read current `custom.scss`**

Run: `cat apps/cms/src/app/\(payload\)/custom.scss`

- [ ] **Step 2: Replace with full Pulse override**

```scss
/* apps/cms/src/app/(payload)/custom.scss
 * Pulse theme override for the Payload admin.
 * Targets Payload's CSS variables. Do not import the Pulse package directly here —
 * Payload owns the document <html> in /admin and we layer on top with selectors.
 */

:root {
  /* Surfaces */
  --color-base-0: hsl(0 0% 4%);
  --color-base-50: hsl(0 0% 6%);
  --color-base-100: hsl(0 0% 9%);
  --color-base-150: hsl(0 0% 12%);
  --color-base-200: hsl(0 0% 15%);
  --color-base-250: hsl(0 0% 18%);
  --color-base-300: hsl(0 0% 22%);

  /* Accents */
  --color-success-500: hsl(142 71% 45%);
  --color-warning-500: hsl(38 92% 50%);
  --color-error-500: hsl(0 84% 60%);
  --theme-elevation-50: hsl(0 0% 6%);
  --theme-elevation-100: hsl(0 0% 9%);
  --theme-elevation-150: hsl(0 0% 12%);
  --theme-elevation-200: hsl(0 0% 15%);

  /* Text */
  --color-base-1000: hsl(0 0% 95%);
  --color-base-900: hsl(220 9% 64%);
  --color-base-800: hsl(0 0% 40%);

  /* Brand */
  --theme-bg: hsl(0 0% 4%);
  --theme-text: hsl(0 0% 95%);
}

/* Top-bar back-to-dashboard link */
.payload__back-link {
  position: fixed;
  top: 14px;
  right: 22px;
  z-index: 100;
  font-size: 11px;
  font-weight: 600;
  color: hsl(231 100% 74%);
  background: hsl(235 100% 65% / 0.12);
  padding: 6px 12px;
  border-radius: 6px;
  text-decoration: none;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.payload__back-link:hover {
  background: hsl(235 100% 65% / 0.2);
}
```

- [ ] **Step 3: Confirm CMS still typechecks**

Run: `pnpm --filter @prism/cms typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/cms/src/app/\(payload\)/custom.scss
git commit -m "feat(cms): theme Payload admin with Pulse tokens"
```

---

## Phase 7 — Final verification

### Task 22: Whole-monorepo verification

- [ ] **Step 1: Run lint, typecheck, test, and build for everything**

Run each independently to surface specific failures:

```bash
pnpm typecheck
pnpm test
pnpm build
```

Expected: ALL PASS.

If any test fails, debug and fix inline. If a build fails, fix at source. Do not skip or `--no-verify`.

- [ ] **Step 2: Spin up dev server and verify smoke flow**

Run: `pnpm dev` (in another terminal)

Manual verification:
1. Open `http://localhost:3000/` — marketing site loads with new fonts and dark monochromatic palette.
2. Click "Get started" → arrives at CMS port (`/dashboard`).
3. `/dashboard` redirects to `/dashboard/command`.
4. Sidebar shows tenant switcher + 6 grouped nav items + Settings.
5. Each nav item navigates correctly.
6. Smooth scroll works on long pages (try the Briefs index).
7. `/admin` opens Payload, themed dark with Pulse tokens.

- [ ] **Step 3: Final commit (if any catch-up changes)**

```bash
git status
# if anything uncommitted from the verification fixes:
git add -A
git commit -m "chore: tie up verification findings"
```

---

## Out of scope (intentionally deferred)

These items appear in the spec but are deferred to follow-up plans because they require independent design conversations and aren't blockers for shipping the redesign:

- **Built-in agent seed data.** The `Agents` collection is empty until configured. Seeding the four canonical agents (brief-writer, research, analytics, distribution) and their default prompts is its own task.
- **Real agent execution.** The agents collection holds config; the runtime that actually invokes them lives in `packages/agents/` and is wired separately.
- **Strategy → agent prompt pipeline.** Right now strategy is a record. Wiring it into the agent prompts is a follow-up.
- **Custom dashboard widgets / drag-and-drop.** Command screen layout is fixed.
- **Light theme switcher.** Tokens are wired; UI toggle is not.
- **Mobile UI for dashboard.** Desktop-only at launch.

Each of the above is an additive feature on top of the foundation this plan establishes.
