# PRISM Marketing Website — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 9-page production marketing website at `apps/marketing/` for PRISM CMS, following the PULSE design system shared across the Praxiom product family.

**Architecture:** Next.js 15.4 App Router. Hybrid content: MDX in-repo for design-coupled copy, `@prism/core` (server-side) for live blog and case-studies via ISR. Tailwind CSS v4 with PULSE tokens as CSS custom properties. Lenis smooth scroll + Framer Motion (`motion` package) for scroll-triggered reveals. Vitest + React Testing Library for component tests.

**Tech Stack:** Next.js 15.4.11 · React 19.1.1 · TypeScript · Tailwind CSS v4 · Geist font (`next/font/google`) · Lenis · `motion` (Framer Motion v11) · MDX via `@next/mdx` · `@prism/core` · `@prism/next` · Vitest 2.1.4 · `@testing-library/react`

---

## File Structure

```
apps/marketing/
├── package.json
├── tsconfig.json
├── next.config.mjs
├── postcss.config.mjs
├── vitest.config.ts
├── vitest.setup.ts
├── biome.json (extends root)
├── README.md
├── .env.example
├── .gitignore
├── next-env.d.ts
├── public/
│   ├── favicon.ico
│   └── og-default.png (placeholder copy)
└── src/
    ├── app/
    │   ├── globals.css                     ← Tailwind v4 + PULSE tokens
    │   ├── layout.tsx                      ← root <html>, font loader, metadata defaults
    │   ├── (marketing)/
    │   │   ├── layout.tsx                  ← LenisProvider + Nav + Footer
    │   │   ├── page.tsx                    ← Home
    │   │   ├── pricing/page.tsx
    │   │   ├── features/page.tsx
    │   │   ├── about/page.tsx
    │   │   └── contact/page.tsx
    │   ├── blog/
    │   │   ├── page.tsx                    ← ISR 60s, list
    │   │   └── [slug]/page.tsx             ← on-demand ISR, post
    │   ├── case-studies/
    │   │   ├── page.tsx                    ← ISR 60s, list
    │   │   └── [slug]/page.tsx             ← on-demand ISR, case study
    │   ├── legal/
    │   │   ├── privacy/page.tsx
    │   │   └── terms/page.tsx
    │   ├── api/
    │   │   ├── revalidate/route.ts         ← @prism/next handler
    │   │   └── contact/route.ts            ← Resend submit
    │   ├── sitemap.ts
    │   ├── robots.ts
    │   └── not-found.tsx
    ├── components/
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Badge.tsx
    │   │   ├── Chip.tsx
    │   │   └── Card.tsx
    │   ├── layout/
    │   │   ├── LenisProvider.tsx
    │   │   ├── Nav.tsx
    │   │   ├── Footer.tsx
    │   │   ├── ProductFamilyStrip.tsx
    │   │   └── EkgLine.tsx
    │   └── sections/
    │       ├── Hero.tsx
    │       ├── FeaturesGrid.tsx
    │       ├── HowItWorks.tsx
    │       ├── StatsRow.tsx
    │       ├── SocialProofStrip.tsx
    │       ├── Testimonials.tsx
    │       ├── CtaBand.tsx
    │       ├── PricingTable.tsx
    │       └── LiveWidget.tsx
    ├── content/
    │   ├── home.mdx
    │   ├── features.mdx
    │   ├── pricing.mdx
    │   ├── about.mdx
    │   └── legal/
    │       ├── privacy.mdx
    │       └── terms.mdx
    └── lib/
        ├── pulse.ts                        ← design tokens TS export
        ├── prism-client.ts                 ← singleton @prism/core
        └── mdx.ts                          ← MDX loader helper
```

Tests live alongside source (e.g. `Button.test.tsx` next to `Button.tsx`) — same pattern as the rest of the monorepo.

---

## Task 1: Scaffold the marketing app package

**Files:**
- Create: `apps/marketing/package.json`
- Create: `apps/marketing/.gitignore`
- Create: `apps/marketing/.env.example`
- Create: `apps/marketing/README.md`

- [ ] **Step 1: Create `apps/marketing/package.json`**

```json
{
  "name": "@prism/marketing",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "next dev --port 3001",
    "build": "next build",
    "start": "next start --port 3001",
    "typecheck": "tsc --noEmit",
    "lint": "biome check src",
    "test": "vitest run"
  },
  "dependencies": {
    "@mdx-js/loader": "^3.1.0",
    "@mdx-js/react": "^3.1.0",
    "@next/mdx": "^15.4.11",
    "@prism/core": "workspace:*",
    "@prism/next": "workspace:*",
    "lenis": "^1.1.18",
    "motion": "^11.13.1",
    "next": "15.4.11",
    "react": "19.1.1",
    "react-dom": "19.1.1"
  },
  "devDependencies": {
    "@prism/tsconfig": "workspace:*",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@types/mdx": "^2.0.13",
    "@types/node": "20.16.10",
    "@types/react": "19.1.0",
    "@types/react-dom": "19.1.0",
    "@vitejs/plugin-react": "4.3.4",
    "autoprefixer": "^10.4.20",
    "jsdom": "^25.0.1",
    "postcss": "^8.4.49",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/postcss": "^4.0.0",
    "vitest": "2.1.4"
  }
}
```

- [ ] **Step 2: Create `apps/marketing/.gitignore`**

```
.next
.env.local
.env*.local
node_modules
coverage
next-env.d.ts
```

- [ ] **Step 3: Create `apps/marketing/.env.example`**

```bash
# PRISM CMS connection (for blog + case studies)
PRISM_BASE_URL=http://localhost:3000
PRISM_API_KEY=prk_change_me

# Webhook signature shared with PRISM tenant.webhookSecret
REVALIDATE_SECRET=change_me

# Contact form email (uses @prism/agents ResendService)
RESEND_API_KEY=
CONTACT_TO_EMAIL=hello@praxiomai.xyz
CONTACT_FROM_EMAIL=noreply@praxiomai.xyz
```

- [ ] **Step 4: Create `apps/marketing/README.md`**

```markdown
# @prism/marketing

Marketing website for PRISM CMS. Lives at `prism.praxiomai.xyz` (or the configured custom domain).

## Tech

- Next.js 15.4 App Router · React 19 · TypeScript
- Tailwind CSS v4 with PULSE design tokens (Praxiom Suite design system)
- Lenis smooth scroll · `motion` (Framer Motion) scroll-triggered reveals
- MDX for design-coupled copy · `@prism/core` for blog + case studies (ISR)

## Develop

```bash
cp .env.example .env.local
# Fill in PRISM_BASE_URL, PRISM_API_KEY, REVALIDATE_SECRET
pnpm install
pnpm --filter @prism/marketing dev
# → http://localhost:3001
```

## Test

```bash
pnpm --filter @prism/marketing test
```

## Build

```bash
pnpm --filter @prism/marketing build
```
```

- [ ] **Step 5: Run install to verify package resolves**

Run: `cd /Users/abhishek/prism && pnpm install`
Expected: pnpm resolves dependencies without error; reports `apps/marketing` as a workspace package.

- [ ] **Step 6: Commit**

```bash
git add apps/marketing/package.json apps/marketing/.gitignore apps/marketing/.env.example apps/marketing/README.md pnpm-lock.yaml
git commit -m "chore(marketing): scaffold @prism/marketing package"
```

---

## Task 2: TypeScript + Vitest configuration

**Files:**
- Create: `apps/marketing/tsconfig.json`
- Create: `apps/marketing/vitest.config.ts`
- Create: `apps/marketing/vitest.setup.ts`
- Create: `apps/marketing/next-env.d.ts`

- [ ] **Step 1: Create `apps/marketing/tsconfig.json`**

```json
{
  "extends": "@prism/tsconfig/nextjs.json",
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*", "next-env.d.ts", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "dist", ".next"]
}
```

- [ ] **Step 2: Create `apps/marketing/vitest.config.ts`**

```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

- [ ] **Step 3: Create `apps/marketing/vitest.setup.ts`**

```typescript
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
});
```

- [ ] **Step 4: Create `apps/marketing/next-env.d.ts`**

```typescript
/// <reference types="next" />
/// <reference types="next/image-types/global" />
```

- [ ] **Step 5: Verify typecheck runs (should be clean even without source files)**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: passes (no source files yet, so nothing to typecheck — exits 0).

- [ ] **Step 6: Commit**

```bash
git add apps/marketing/tsconfig.json apps/marketing/vitest.config.ts apps/marketing/vitest.setup.ts apps/marketing/next-env.d.ts
git commit -m "chore(marketing): add TypeScript and Vitest configuration"
```

---

## Task 3: Next.js + Tailwind v4 + PostCSS configuration

**Files:**
- Create: `apps/marketing/next.config.mjs`
- Create: `apps/marketing/postcss.config.mjs`

- [ ] **Step 1: Create `apps/marketing/next.config.mjs`**

```javascript
import createMDX from '@next/mdx';

const withMDX = createMDX({
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  reactStrictMode: true,
  experimental: {
    mdxRs: false,
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.r2.cloudflarestorage.com' },
      { protocol: 'https', hostname: '**.r2.dev' },
    ],
  },
};

export default withMDX(nextConfig);
```

- [ ] **Step 2: Create `apps/marketing/postcss.config.mjs`**

```javascript
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
};

export default config;
```

- [ ] **Step 3: Verify config files parse**

Run: `cd /Users/abhishek/prism/apps/marketing && node --check next.config.mjs && node --check postcss.config.mjs`
Expected: both files parse cleanly with no output.

- [ ] **Step 4: Commit**

```bash
git add apps/marketing/next.config.mjs apps/marketing/postcss.config.mjs
git commit -m "chore(marketing): add Next.js and PostCSS config with MDX and Tailwind v4"
```

---

## Task 4: PULSE design tokens module

**Files:**
- Create: `apps/marketing/src/lib/pulse.ts`
- Create: `apps/marketing/src/lib/pulse.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// apps/marketing/src/lib/pulse.test.ts
import { describe, expect, it } from 'vitest';
import { pulse, pulseCSSVars } from './pulse';

describe('pulse tokens', () => {
  it('exposes the Electric Indigo accent', () => {
    expect(pulse.indigo).toBe('#4f46e5');
  });

  it('exposes 5 surface depth steps from canvas to surface4', () => {
    expect(pulse.canvas).toBe('#0d0d15');
    expect(pulse.surface1).toBe('#12121c');
    expect(pulse.surface2).toBe('#18182a');
    expect(pulse.surface3).toBe('#1e1e33');
    expect(pulse.surface4).toBe('#252540');
  });

  it('exposes 3 text levels', () => {
    expect(pulse.text1).toBe('#f4f4f5');
    expect(pulse.text2).toBe('#a1a1aa');
    expect(pulse.text3).toBe('#52525b');
  });

  it('emits CSS custom properties via pulseCSSVars()', () => {
    const css = pulseCSSVars();
    expect(css).toContain('--pulse-canvas: #0d0d15');
    expect(css).toContain('--pulse-indigo: #4f46e5');
    expect(css).toContain('--pulse-text-1: #f4f4f5');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test`
Expected: FAIL — module `./pulse` does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/lib/pulse.ts`**

```typescript
/**
 * PULSE design tokens — the design system shared across the Praxiom Suite
 * (Praxiom · Polaris · Pulse · Pylon · Prism).
 *
 * Electric Indigo (#4f46e5) is the SOLE accent color. Use surface-depth
 * (canvas → surface4) instead of borders to express elevation.
 */

export const pulse = {
  // Surface depth — five steps from black-blue base to elevated indigo-tinted
  canvas:    '#0d0d15',
  surface1:  '#12121c',
  surface2:  '#18182a',
  surface3:  '#1e1e33',
  surface4:  '#252540',

  // The single accent
  indigo:      '#4f46e5',
  indigoHover: '#4338ca',
  indigoDim:   'rgba(79, 70, 229, 0.12)',
  indigoBorder:'rgba(79, 70, 229, 0.30)',

  // Text levels
  text1: '#f4f4f5',
  text2: '#a1a1aa',
  text3: '#52525b',

  // Status colors (used sparingly — green for stable, amber for beta, red for error)
  green: '#22c55e',
  amber: '#f59e0b',
  red:   '#ef4444',

  // Hairline border on surfaces
  border: 'rgba(255, 255, 255, 0.07)',
} as const;

export type PulseToken = keyof typeof pulse;

/**
 * Generate the CSS custom property block to embed in a `:root {}` rule.
 * Used by globals.css and any component that needs the values at runtime.
 */
export function pulseCSSVars(): string {
  return [
    `--pulse-canvas: ${pulse.canvas};`,
    `--pulse-surface-1: ${pulse.surface1};`,
    `--pulse-surface-2: ${pulse.surface2};`,
    `--pulse-surface-3: ${pulse.surface3};`,
    `--pulse-surface-4: ${pulse.surface4};`,
    `--pulse-indigo: ${pulse.indigo};`,
    `--pulse-indigo-hover: ${pulse.indigoHover};`,
    `--pulse-indigo-dim: ${pulse.indigoDim};`,
    `--pulse-indigo-border: ${pulse.indigoBorder};`,
    `--pulse-text-1: ${pulse.text1};`,
    `--pulse-text-2: ${pulse.text2};`,
    `--pulse-text-3: ${pulse.text3};`,
    `--pulse-green: ${pulse.green};`,
    `--pulse-amber: ${pulse.amber};`,
    `--pulse-red: ${pulse.red};`,
    `--pulse-border: ${pulse.border};`,
  ].join('\n  ');
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test`
Expected: PASS — 4 tests in `pulse.test.ts`.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/lib/pulse.ts apps/marketing/src/lib/pulse.test.ts
git commit -m "feat(marketing): add PULSE design token module"
```

---

## Task 5: Global styles with Tailwind v4 and PULSE tokens

**Files:**
- Create: `apps/marketing/src/app/globals.css`

- [ ] **Step 1: Create `apps/marketing/src/app/globals.css`**

```css
@import 'tailwindcss';

/* ─────────────────────────────────────────────────────────────
 * PULSE Design Tokens — the Praxiom Suite design system.
 * Electric Indigo is the SOLE accent. Surface depth replaces borders.
 * ───────────────────────────────────────────────────────────── */

@theme {
  --color-canvas:        #0d0d15;
  --color-surface-1:     #12121c;
  --color-surface-2:     #18182a;
  --color-surface-3:     #1e1e33;
  --color-surface-4:     #252540;
  --color-indigo:        #4f46e5;
  --color-indigo-hover:  #4338ca;
  --color-text-1:        #f4f4f5;
  --color-text-2:        #a1a1aa;
  --color-text-3:        #52525b;
  --color-status-green:  #22c55e;
  --color-status-amber:  #f59e0b;
  --color-status-red:    #ef4444;

  --font-sans: var(--font-geist), -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

  --radius-sm: 6px;
  --radius:    8px;
  --radius-lg: 12px;
}

:root {
  --pulse-indigo-dim:    rgba(79, 70, 229, 0.12);
  --pulse-indigo-border: rgba(79, 70, 229, 0.30);
  --pulse-border:        rgba(255, 255, 255, 0.07);
}

html {
  background: var(--color-canvas);
  color: var(--color-text-1);
  color-scheme: dark;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-family: var(--font-sans);
  min-height: 100vh;
}

/* Lenis sets these CSS classes on <html> while smooth scroll is active */
html.lenis,
html.lenis body {
  height: auto;
}

html.lenis-smooth {
  scroll-behavior: auto !important;
}

/* Selection color — indigo on canvas */
::selection {
  background: var(--color-indigo);
  color: var(--color-text-1);
}

/* Heading defaults — Geist 800 with tight tracking */
h1, h2, h3, h4 {
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.1;
}

/* Indigo accent word inside any heading */
h1 .accent, h2 .accent, h3 .accent {
  color: var(--color-indigo);
}

/* Pulse-blink animation used by status dots */
@keyframes pulse-blink {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.35; }
}

.pulse-dot {
  animation: pulse-blink 2.5s ease-in-out infinite;
}

/* EKG draw-in animation — applied with the .ekg-draw class */
@keyframes ekg-draw {
  to { stroke-dashoffset: 0; }
}

.ekg-draw {
  stroke-dasharray: 2000;
  stroke-dashoffset: 2000;
  animation: ekg-draw 3s ease forwards;
}
```

- [ ] **Step 2: Verify the file exists and Tailwind picks it up at build time (lazy verification — no build run yet)**

Run: `cd /Users/abhishek/prism && ls apps/marketing/src/app/globals.css`
Expected: file listed.

- [ ] **Step 3: Commit**

```bash
git add apps/marketing/src/app/globals.css
git commit -m "feat(marketing): add global styles with Tailwind v4 and PULSE tokens"
```

---

## Task 6: Geist font + root layout

**Files:**
- Create: `apps/marketing/src/app/layout.tsx`

- [ ] **Step 1: Create `apps/marketing/src/app/layout.tsx`**

```tsx
import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geist = Geist({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-geist',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://prism.praxiomai.xyz'),
  title: {
    default: 'PRISM — The AI-native content operating system',
    template: '%s · PRISM',
  },
  description:
    'PRISM is a multi-tenant CMS with 10 AI agents that research, write, edit, translate, and distribute content automatically. Built for AI-first teams.',
  applicationName: 'PRISM',
  authors: [{ name: 'Praxiom' }],
  openGraph: {
    title: 'PRISM — The AI-native content operating system',
    description:
      '10 AI agents. Multi-tenant publishing. pgvector semantic search. Ship content faster than your competitors can ideate.',
    type: 'website',
    siteName: 'PRISM',
    images: ['/og-default.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PRISM — The AI-native content operating system',
    description: 'Ship content faster than your competitors can ideate.',
  },
};

export const viewport: Viewport = {
  themeColor: '#0d0d15',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Verify Next.js typecheck still passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add apps/marketing/src/app/layout.tsx
git commit -m "feat(marketing): add root layout with Geist font and SEO defaults"
```

---

## Task 7: LenisProvider component

**Files:**
- Create: `apps/marketing/src/components/layout/LenisProvider.tsx`
- Create: `apps/marketing/src/components/layout/LenisProvider.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/layout/LenisProvider.test.tsx
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LenisProvider } from './LenisProvider';

vi.mock('lenis', () => ({
  default: vi.fn().mockImplementation(() => ({
    raf: vi.fn(),
    destroy: vi.fn(),
  })),
}));

describe('LenisProvider', () => {
  it('renders its children', () => {
    render(
      <LenisProvider>
        <div data-testid="child">Hello</div>
      </LenisProvider>
    );
    expect(screen.getByTestId('child')).toHaveTextContent('Hello');
  });

  it('mounts a Lenis instance on client side', async () => {
    const lenis = await import('lenis');
    render(<LenisProvider><div /></LenisProvider>);
    expect(lenis.default).toHaveBeenCalledOnce();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/LenisProvider`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/layout/LenisProvider.tsx`**

```tsx
'use client';

import Lenis from 'lenis';
import { useEffect, useRef } from 'react';

interface LenisProviderProps {
  children: React.ReactNode;
}

/**
 * Smooth scrolling provider using Lenis.
 * Mounts on the client only — server-rendered children are unaffected.
 *
 * Configuration follows the PULSE motion spec:
 *   - duration: 1.2s (calm, not snappy)
 *   - easing: exponential ease-out
 */
export function LenisProvider({ children }: LenisProviderProps) {
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    }
    rafRef.current = requestAnimationFrame(raf);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/LenisProvider`
Expected: PASS — 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/LenisProvider.tsx apps/marketing/src/components/layout/LenisProvider.test.tsx
git commit -m "feat(marketing): add LenisProvider for smooth scrolling"
```

---

## Task 8: Button UI primitive

**Files:**
- Create: `apps/marketing/src/components/ui/Button.tsx`
- Create: `apps/marketing/src/components/ui/Button.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/ui/Button.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Get started</Button>);
    expect(screen.getByRole('button', { name: 'Get started' })).toBeInTheDocument();
  });

  it('applies primary variant by default', () => {
    render(<Button>Click</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toMatch(/bg-indigo/);
  });

  it('applies ghost variant when specified', () => {
    render(<Button variant="ghost">Click</Button>);
    expect(screen.getByRole('button').className).toMatch(/bg-surface-2/);
  });

  it('applies outline variant when specified', () => {
    render(<Button variant="outline">Click</Button>);
    expect(screen.getByRole('button').className).toMatch(/text-indigo/);
  });

  it('applies size lg', () => {
    render(<Button size="lg">Click</Button>);
    expect(screen.getByRole('button').className).toMatch(/text-base/);
  });

  it('renders as <a> when href is provided', () => {
    render(<Button href="/start">Start</Button>);
    expect(screen.getByRole('link', { name: 'Start' })).toHaveAttribute('href', '/start');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/ui/Button`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/ui/Button.tsx`**

```tsx
import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'ghost' | 'outline';
type Size = 'sm' | 'md' | 'lg';

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
}

type ButtonElProps = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: undefined };
type AnchorElProps = CommonProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & { href: string };

export type ButtonProps = ButtonElProps | AnchorElProps;

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-indigo text-white hover:bg-indigo-hover',
  ghost:   'bg-surface-2 text-text-2 border border-[var(--pulse-border)] hover:bg-surface-3 hover:text-text-1',
  outline: 'bg-transparent text-indigo border border-[var(--pulse-indigo-border)] hover:bg-[var(--pulse-indigo-dim)]',
};

const SIZES: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-[6px]',
  md: 'px-5 py-2.5 text-sm rounded-[8px]',
  lg: 'px-7 py-3.5 text-base rounded-[10px]',
};

const BASE = 'inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo/60';

export function Button(props: ButtonProps) {
  const { children, variant = 'primary', size = 'md', className = '' } = props;
  const cls = `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim();

  if ('href' in props && props.href) {
    const { href, variant: _v, size: _s, className: _c, children: _ch, ...rest } = props;
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, href: _h, ...rest } = props as ButtonElProps;
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/ui/Button`
Expected: PASS — 6 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/ui/Button.tsx apps/marketing/src/components/ui/Button.test.tsx
git commit -m "feat(marketing): add Button UI primitive with variants and sizes"
```

---

## Task 9: Badge and Chip UI primitives

**Files:**
- Create: `apps/marketing/src/components/ui/Badge.tsx`
- Create: `apps/marketing/src/components/ui/Badge.test.tsx`
- Create: `apps/marketing/src/components/ui/Chip.tsx`
- Create: `apps/marketing/src/components/ui/Chip.test.tsx`

- [ ] **Step 1: Write the Badge test**

```tsx
// apps/marketing/src/components/ui/Badge.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders the label', () => {
    render(<Badge>AI-NATIVE</Badge>);
    expect(screen.getByText('AI-NATIVE')).toBeInTheDocument();
  });

  it('renders a pulsing dot when pulse=true', () => {
    render(<Badge pulse>Live</Badge>);
    expect(screen.getByTestId('badge-dot')).toHaveClass('pulse-dot');
  });

  it('applies green tone for status', () => {
    render(<Badge tone="green">stable</Badge>);
    expect(screen.getByText('stable').parentElement?.className).toMatch(/text-status-green/);
  });
});
```

- [ ] **Step 2: Run the Badge test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/ui/Badge`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/ui/Badge.tsx`**

```tsx
import type { ReactNode } from 'react';

type Tone = 'indigo' | 'green' | 'amber' | 'surface';

const TONES: Record<Tone, string> = {
  indigo:  'text-indigo bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)]',
  green:   'text-status-green bg-[rgba(34,197,94,0.1)] border-[rgba(34,197,94,0.25)]',
  amber:   'text-status-amber bg-[rgba(245,158,11,0.1)] border-[rgba(245,158,11,0.25)]',
  surface: 'text-text-3 bg-surface-2 border-[var(--pulse-border)]',
};

const DOT_COLOR: Record<Tone, string> = {
  indigo:  'bg-indigo',
  green:   'bg-status-green',
  amber:   'bg-status-amber',
  surface: 'bg-text-3',
};

export interface BadgeProps {
  children: ReactNode;
  tone?: Tone;
  pulse?: boolean;
  className?: string;
}

export function Badge({ children, tone = 'indigo', pulse = false, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${TONES[tone]} ${className}`}
    >
      {pulse ? (
        <span
          data-testid="badge-dot"
          className={`pulse-dot inline-block w-1.5 h-1.5 rounded-full ${DOT_COLOR[tone]}`}
        />
      ) : null}
      {children}
    </span>
  );
}
```

- [ ] **Step 4: Run the Badge test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/ui/Badge`
Expected: PASS — 3 tests.

- [ ] **Step 5: Write the Chip test**

```tsx
// apps/marketing/src/components/ui/Chip.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Chip } from './Chip';

describe('Chip', () => {
  it('renders text content', () => {
    render(<Chip>v1.0.0 — stable</Chip>);
    expect(screen.getByText('v1.0.0 — stable')).toBeInTheDocument();
  });

  it('shows a green dot when state="stable"', () => {
    render(<Chip state="stable">v1.0.0</Chip>);
    expect(screen.getByTestId('chip-dot')).toHaveClass('bg-status-green');
  });

  it('shows an animated indigo dot when state="live"', () => {
    render(<Chip state="live">PRISM</Chip>);
    const dot = screen.getByTestId('chip-dot');
    expect(dot).toHaveClass('bg-indigo');
    expect(dot).toHaveClass('pulse-dot');
  });
});
```

- [ ] **Step 6: Run the Chip test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/ui/Chip`
Expected: FAIL — module does not exist.

- [ ] **Step 7: Implement `apps/marketing/src/components/ui/Chip.tsx`**

```tsx
import type { ReactNode } from 'react';

type State = 'stable' | 'live' | 'beta' | 'idle';

const DOT: Record<State, string> = {
  stable: 'bg-status-green',
  live:   'bg-indigo pulse-dot',
  beta:   'bg-status-amber',
  idle:   'bg-text-3',
};

export interface ChipProps {
  children: ReactNode;
  state?: State;
  className?: string;
}

export function Chip({ children, state = 'idle', className = '' }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] text-text-2 bg-surface-2 border border-[var(--pulse-border)] ${className}`}
    >
      <span data-testid="chip-dot" className={`inline-block w-1 h-1 rounded-full ${DOT[state]}`} />
      {children}
    </span>
  );
}
```

- [ ] **Step 8: Run the Chip test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/ui/Chip`
Expected: PASS — 3 tests.

- [ ] **Step 9: Commit**

```bash
git add apps/marketing/src/components/ui/Badge.tsx apps/marketing/src/components/ui/Badge.test.tsx apps/marketing/src/components/ui/Chip.tsx apps/marketing/src/components/ui/Chip.test.tsx
git commit -m "feat(marketing): add Badge and Chip UI primitives"
```

---

## Task 10: Card UI primitive

**Files:**
- Create: `apps/marketing/src/components/ui/Card.tsx`
- Create: `apps/marketing/src/components/ui/Card.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/ui/Card.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card } from './Card';

describe('Card', () => {
  it('renders title and body', () => {
    render(
      <Card title="AI Pipeline">
        <p>Ten agents working in sequence.</p>
      </Card>
    );
    expect(screen.getByRole('heading', { name: 'AI Pipeline' })).toBeInTheDocument();
    expect(screen.getByText('Ten agents working in sequence.')).toBeInTheDocument();
  });

  it('renders an icon when provided', () => {
    render(<Card title="X" icon={<span data-testid="icon">🤖</span>}>x</Card>);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('applies accent border when accent=true', () => {
    render(<Card title="X" accent>x</Card>);
    expect(screen.getByTestId('card-root').className).toMatch(/border-l-/);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/ui/Card`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/ui/Card.tsx`**

```tsx
import type { ReactNode } from 'react';

export interface CardProps {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
  accent?: boolean;
  className?: string;
}

export function Card({ title, children, icon, accent = false, className = '' }: CardProps) {
  const accentClass = accent ? 'border-l-2 border-l-indigo' : '';
  return (
    <div
      data-testid="card-root"
      className={`bg-surface-1 border border-[var(--pulse-border)] rounded-xl p-5 transition-all duration-200 hover:bg-surface-2 hover:border-[var(--pulse-indigo-border)] hover:-translate-y-0.5 ${accentClass} ${className}`}
    >
      {icon ? (
        <div className="w-9 h-9 rounded-lg bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)] grid place-items-center text-base mb-3.5">
          {icon}
        </div>
      ) : null}
      <h3 className="text-sm font-bold text-text-1 mb-1.5 tracking-tight">{title}</h3>
      <div className="text-xs text-text-3 leading-relaxed">{children}</div>
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/ui/Card`
Expected: PASS — 3 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/ui/Card.tsx apps/marketing/src/components/ui/Card.test.tsx
git commit -m "feat(marketing): add Card UI primitive with hover and accent states"
```

---

## Task 11: ProductFamilyStrip layout component

**Files:**
- Create: `apps/marketing/src/components/layout/ProductFamilyStrip.tsx`
- Create: `apps/marketing/src/components/layout/ProductFamilyStrip.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/layout/ProductFamilyStrip.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProductFamilyStrip } from './ProductFamilyStrip';

describe('ProductFamilyStrip', () => {
  it('shows all five Praxiom Suite products', () => {
    render(<ProductFamilyStrip active="prism" />);
    expect(screen.getByText('Praxiom')).toBeInTheDocument();
    expect(screen.getByText('Polaris')).toBeInTheDocument();
    expect(screen.getByText('Pulse')).toBeInTheDocument();
    expect(screen.getByText('Pylon')).toBeInTheDocument();
    expect(screen.getByText('Prism')).toBeInTheDocument();
  });

  it('marks the active product visually', () => {
    render(<ProductFamilyStrip active="prism" />);
    const active = screen.getByText('Prism').closest('[data-product]');
    expect(active).toHaveAttribute('data-active', 'true');
  });

  it('renders the suite label', () => {
    render(<ProductFamilyStrip active="prism" />);
    expect(screen.getByText(/praxiom suite/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/ProductFamilyStrip`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/layout/ProductFamilyStrip.tsx`**

```tsx
type Product = 'praxiom' | 'polaris' | 'pulse' | 'pylon' | 'prism';

const PRODUCTS: Array<{ id: Product; name: string; href: string }> = [
  { id: 'praxiom', name: 'Praxiom', href: 'https://www.praxiomai.xyz' },
  { id: 'polaris', name: 'Polaris', href: 'https://polaris.praxiomai.xyz' },
  { id: 'pulse',   name: 'Pulse',   href: 'https://pulse.praxiomai.xyz' },
  { id: 'pylon',   name: 'Pylon',   href: 'https://pylon.praxiomai.xyz' },
  { id: 'prism',   name: 'Prism',   href: 'https://prism.praxiomai.xyz' },
];

export interface ProductFamilyStripProps {
  active: Product;
}

export function ProductFamilyStrip({ active }: ProductFamilyStripProps) {
  return (
    <div className="bg-surface-1 border-b border-[var(--pulse-border)] px-10 py-3 flex items-center gap-2 overflow-x-auto">
      <span className="text-[10px] text-text-3 uppercase tracking-wider mr-2 whitespace-nowrap">
        Praxiom Suite
      </span>
      {PRODUCTS.map((p) => {
        const isActive = p.id === active;
        return (
          <a
            key={p.id}
            href={p.href}
            data-product={p.id}
            data-active={isActive}
            className={[
              'text-[11px] font-semibold px-3 py-1 rounded-full border whitespace-nowrap transition-colors',
              isActive
                ? 'text-indigo bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)]'
                : 'text-text-3 bg-surface-2 border-[var(--pulse-border)] hover:text-text-2',
            ].join(' ')}
          >
            {p.name}
            {isActive ? ' ←' : ''}
          </a>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/ProductFamilyStrip`
Expected: PASS — 3 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/ProductFamilyStrip.tsx apps/marketing/src/components/layout/ProductFamilyStrip.test.tsx
git commit -m "feat(marketing): add ProductFamilyStrip linking the Praxiom Suite"
```

---

## Task 12: EkgLine SVG component

**Files:**
- Create: `apps/marketing/src/components/layout/EkgLine.tsx`
- Create: `apps/marketing/src/components/layout/EkgLine.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/layout/EkgLine.test.tsx
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { EkgLine } from './EkgLine';

describe('EkgLine', () => {
  it('renders an svg element', () => {
    const { container } = render(<EkgLine />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('renders a path with the ekg-draw animation class by default', () => {
    const { container } = render(<EkgLine />);
    const path = container.querySelector('svg path');
    expect(path).toHaveClass('ekg-draw');
  });

  it('omits the animation when animate=false', () => {
    const { container } = render(<EkgLine animate={false} />);
    const path = container.querySelector('svg path');
    expect(path).not.toHaveClass('ekg-draw');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/EkgLine`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/layout/EkgLine.tsx`**

```tsx
export interface EkgLineProps {
  animate?: boolean;
  className?: string;
}

const EKG_PATH =
  'M0,40 L120,40 L140,40 L155,12 L170,68 L185,12 L200,68 L215,40 ' +
  'L260,40 L275,20 L285,60 L295,40 L400,40 L415,15 L425,65 L435,40 ' +
  'L600,40 L610,30 L620,50 L630,40 L750,40 L760,8 L772,72 L784,8 ' +
  'L796,72 L808,40 L900,40 L910,28 L918,52 L926,40 L1100,40 ' +
  'L1115,18 L1128,62 L1141,18 L1154,62 L1167,40 L1400,40';

/**
 * The PULSE brand element — an EKG/heartbeat trace that draws in on mount.
 * Used in the hero and to anchor the visual rhythm across sections.
 */
export function EkgLine({ animate = true, className = '' }: EkgLineProps) {
  return (
    <svg
      className={`w-full h-20 opacity-40 ${className}`}
      viewBox="0 0 1400 80"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d={EKG_PATH}
        fill="none"
        stroke="var(--color-indigo)"
        strokeWidth="1.5"
        className={animate ? 'ekg-draw' : ''}
      />
    </svg>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/EkgLine`
Expected: PASS — 3 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/EkgLine.tsx apps/marketing/src/components/layout/EkgLine.test.tsx
git commit -m "feat(marketing): add EkgLine — the PULSE heartbeat brand element"
```

---

## Task 13: Nav layout component

**Files:**
- Create: `apps/marketing/src/components/layout/Nav.tsx`
- Create: `apps/marketing/src/components/layout/Nav.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/layout/Nav.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Nav } from './Nav';

describe('Nav', () => {
  it('shows the PRISM brand mark and "by Praxiom" label', () => {
    render(<Nav />);
    expect(screen.getByText('PRISM')).toBeInTheDocument();
    expect(screen.getByText(/by praxiom/i)).toBeInTheDocument();
  });

  it('renders all primary nav links', () => {
    render(<Nav />);
    expect(screen.getByRole('link', { name: 'Features' })).toHaveAttribute('href', '/features');
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
    expect(screen.getByRole('link', { name: 'Case Studies' })).toHaveAttribute('href', '/case-studies');
  });

  it('renders the "Get started" CTA', () => {
    render(<Nav />);
    expect(screen.getByRole('link', { name: /get started/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/Nav`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/layout/Nav.tsx`**

```tsx
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Blog' },
  { href: '/case-studies', label: 'Case Studies' },
  { href: 'https://docs.praxiomai.xyz', label: 'Docs', external: true },
];

export function Nav() {
  return (
    <nav className="sticky top-0 z-50 flex items-center gap-8 px-10 h-14 bg-[rgba(13,13,21,0.85)] backdrop-blur-xl border-b border-[var(--pulse-border)]">
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-7 h-7 rounded-md bg-indigo grid place-items-center text-xs font-extrabold text-white -tracking-widest">
          P
        </div>
        <div className="leading-none">
          <div className="text-sm font-bold text-text-1 tracking-wide">PRISM</div>
          <div className="text-[10px] text-text-3 tracking-wider mt-0.5">by Praxiom</div>
        </div>
      </Link>

      <div className="flex gap-6 ml-6">
        {LINKS.map((link) =>
          link.external ? (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="text-[13px] text-text-2 hover:text-text-1 transition-colors"
            >
              {link.label}
            </a>
          ) : (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13px] text-text-2 hover:text-text-1 transition-colors"
            >
              {link.label}
            </Link>
          )
        )}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <Badge tone="indigo" pulse>
          AI-NATIVE CMS
        </Badge>
        <Button href="/contact" size="sm">
          Get started →
        </Button>
      </div>
    </nav>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/Nav`
Expected: PASS — 3 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/Nav.tsx apps/marketing/src/components/layout/Nav.test.tsx
git commit -m "feat(marketing): add sticky Nav with brand mark, links, and CTA"
```

---

## Task 14: Footer layout component

**Files:**
- Create: `apps/marketing/src/components/layout/Footer.tsx`
- Create: `apps/marketing/src/components/layout/Footer.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/layout/Footer.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('shows the brand mark', () => {
    render(<Footer />);
    expect(screen.getByText('PRISM')).toBeInTheDocument();
  });

  it('lists the Praxiom Suite product family', () => {
    render(<Footer />);
    ['Praxiom', 'Polaris', 'Pulse', 'Pylon'].forEach((name) => {
      expect(screen.getByText(name)).toBeInTheDocument();
    });
  });

  it('shows legal links', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/legal/privacy');
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/legal/terms');
  });

  it('shows a "Built with PRISM" dogfood line', () => {
    render(<Footer />);
    expect(screen.getByText(/built with prism/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/Footer`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/layout/Footer.tsx`**

```tsx
import Link from 'next/link';
import { Chip } from '@/components/ui/Chip';

const PRODUCT_LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/pricing', label: 'Pricing' },
  { href: 'https://docs.praxiomai.xyz', label: 'Docs', external: true },
  { href: '/contact', label: 'Contact' },
];

const RESOURCE_LINKS = [
  { href: '/blog', label: 'Blog' },
  { href: '/case-studies', label: 'Case Studies' },
  { href: '/about', label: 'About' },
];

const LEGAL_LINKS = [
  { href: '/legal/privacy', label: 'Privacy' },
  { href: '/legal/terms', label: 'Terms' },
];

const SUITE = [
  { name: 'Praxiom', href: 'https://www.praxiomai.xyz' },
  { name: 'Polaris', href: 'https://polaris.praxiomai.xyz' },
  { name: 'Pulse',   href: 'https://pulse.praxiomai.xyz' },
  { name: 'Pylon',   href: 'https://pylon.praxiomai.xyz' },
];

export function Footer() {
  return (
    <footer className="bg-surface-1 border-t border-[var(--pulse-border)] px-10 py-14">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10 max-w-7xl mx-auto">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-md bg-indigo grid place-items-center text-xs font-extrabold text-white">
              P
            </div>
            <div className="text-sm font-bold text-text-1">PRISM</div>
          </div>
          <p className="text-[11px] text-text-3 mb-4 leading-relaxed">
            The AI-native content operating system. Part of the Praxiom Suite.
          </p>
          <div className="space-y-1.5">
            <div className="text-[10px] text-text-3 uppercase tracking-wider mb-2">Praxiom Suite</div>
            {SUITE.map((p) => (
              <a key={p.name} href={p.href} className="block text-[12px] text-text-2 hover:text-text-1">
                {p.name}
              </a>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[10px] text-text-3 uppercase tracking-wider mb-3">Product</div>
          <ul className="space-y-2">
            {PRODUCT_LINKS.map((link) => (
              <li key={link.href}>
                {link.external ? (
                  <a href={link.href} className="text-[12px] text-text-2 hover:text-text-1" target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                ) : (
                  <Link href={link.href} className="text-[12px] text-text-2 hover:text-text-1">
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-[10px] text-text-3 uppercase tracking-wider mb-3">Resources</div>
          <ul className="space-y-2">
            {RESOURCE_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[12px] text-text-2 hover:text-text-1">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="text-[10px] text-text-3 uppercase tracking-wider mb-3">Legal</div>
          <ul className="space-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[12px] text-text-2 hover:text-text-1">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-[var(--pulse-border)] flex flex-wrap items-center justify-between gap-4">
        <div className="text-[11px] text-text-3">
          © {new Date().getFullYear()} Praxiom. Built with PRISM.
        </div>
        <Chip state="stable">v1.0.0 · stable</Chip>
      </div>
    </footer>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/layout/Footer`
Expected: PASS — 4 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/Footer.tsx apps/marketing/src/components/layout/Footer.test.tsx
git commit -m "feat(marketing): add Footer with suite, navigation, and legal links"
```

---

## Task 15: PRISM client singleton and marketing layout

**Files:**
- Create: `apps/marketing/src/lib/prism-client.ts`
- Create: `apps/marketing/src/lib/prism-client.test.ts`
- Create: `apps/marketing/src/app/(marketing)/layout.tsx`

- [ ] **Step 1: Write the failing test**

```typescript
// apps/marketing/src/lib/prism-client.test.ts
import { describe, expect, it, beforeEach, vi } from 'vitest';

describe('prism-client singleton', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.PRISM_BASE_URL = 'https://cms.example.com';
    process.env.PRISM_API_KEY = 'prk_test';
  });

  it('returns the same instance across imports', async () => {
    const m1 = await import('./prism-client');
    const m2 = await import('./prism-client');
    expect(m1.prism).toBe(m2.prism);
  });

  it('throws if PRISM_BASE_URL is missing', async () => {
    delete process.env.PRISM_BASE_URL;
    vi.resetModules();
    await expect(import('./prism-client')).rejects.toThrow(/PRISM_BASE_URL/);
  });

  it('throws if PRISM_API_KEY is missing', async () => {
    delete process.env.PRISM_API_KEY;
    vi.resetModules();
    await expect(import('./prism-client')).rejects.toThrow(/PRISM_API_KEY/);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/lib/prism-client`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/lib/prism-client.ts`**

```typescript
import { createPrismClient, type PrismClient } from '@prism/core';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

const baseUrl = requireEnv('PRISM_BASE_URL');
const apiKey = requireEnv('PRISM_API_KEY');

/**
 * Singleton PRISM client used by server components for blog and case studies.
 * Uses the read-only `prk_*` API key configured for the marketing tenant.
 */
export const prism: PrismClient = createPrismClient({ baseUrl, apiKey });
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/lib/prism-client`
Expected: PASS — 3 tests.

- [ ] **Step 5: Create the marketing route group layout**

Create `apps/marketing/src/app/(marketing)/layout.tsx`:

```tsx
import { LenisProvider } from '@/components/layout/LenisProvider';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <LenisProvider>
      <Nav />
      <main>{children}</main>
      <Footer />
    </LenisProvider>
  );
}
```

- [ ] **Step 6: Verify typecheck**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add apps/marketing/src/lib/prism-client.ts apps/marketing/src/lib/prism-client.test.ts apps/marketing/src/app/\(marketing\)/layout.tsx
git commit -m "feat(marketing): add PRISM client singleton and marketing route group layout"
```

---

## Task 16: Hero section

**Files:**
- Create: `apps/marketing/src/components/sections/Hero.tsx`
- Create: `apps/marketing/src/components/sections/Hero.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/sections/Hero.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

describe('Hero', () => {
  it('renders the overline tag', () => {
    render(<Hero />);
    expect(screen.getByText(/PRISM \/ AI-NATIVE CMS/i)).toBeInTheDocument();
  });

  it('renders the headline with an indigo accent word', () => {
    render(<Hero />);
    expect(screen.getByText(/the content os that/i)).toBeInTheDocument();
    expect(screen.getByText(/ships\./i)).toBeInTheDocument();
  });

  it('renders both CTAs', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: /start building/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /live demo/i })).toBeInTheDocument();
  });

  it('renders the EKG svg', () => {
    const { container } = render(<Hero />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/Hero`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/sections/Hero.tsx`**

```tsx
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EkgLine } from '@/components/layout/EkgLine';

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Indigo glow */}
      <div
        aria-hidden
        className="absolute top-[10%] left-[5%] w-[600px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(79,70,229,0.12) 0%, transparent 70%)' }}
      />

      <div className="max-w-6xl mx-auto px-10 pt-20 pb-16">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-indigo mb-7">
          <span className="pulse-dot inline-block w-1.5 h-1.5 bg-indigo rounded-full" />
          PRISM / AI-NATIVE CMS — V1.0
        </div>

        <h1 className="text-[clamp(3rem,7vw,5.5rem)] font-extrabold leading-[1.0] -tracking-[0.035em] text-text-1 mb-7 max-w-4xl">
          The content OS that<br />
          thinks, writes, and<br />
          <span className="accent">ships.</span>
        </h1>

        <p className="text-[17px] text-text-2 leading-relaxed max-w-xl mb-10">
          10 AI agents. Multi-tenant publishing. pgvector semantic search.
          PRISM turns your content brief into a published, distributed article — automatically.
        </p>

        <div className="flex gap-3 mb-14">
          <Button href="/contact" size="lg">→ Start building</Button>
          <Button href="/blog" variant="ghost" size="lg">Live demo</Button>
        </div>

        <div className="flex items-center gap-3 mb-14">
          <Chip state="stable">v1.0.0 — stable</Chip>
          <span className="text-[11px] text-text-3">·</span>
          <span className="text-[11px] text-text-3">10 agents · 9 pages · Vercel-ready</span>
        </div>

        <div className="grid grid-cols-3 max-w-2xl pt-10 border-t border-[var(--pulse-border)]">
          <Stat value={<>10<span className="text-indigo">×</span></>} label="AI agents per pipeline" />
          <Stat value={<span className="text-indigo">∞</span>} label="Tenants, one instance" />
          <Stat value={<>6<span className="text-indigo">s</span></>} label="Avg. publish to index" />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
        <EkgLine />
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="px-6 first:pl-0 last:pr-0 [&:not(:first-child)]:border-l border-[var(--pulse-border)]">
      <div className="text-[28px] font-extrabold -tracking-[0.03em] text-text-1">{value}</div>
      <div className="text-xs text-text-3 mt-0.5">{label}</div>
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/Hero`
Expected: PASS — 4 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/Hero.tsx apps/marketing/src/components/sections/Hero.test.tsx
git commit -m "feat(marketing): add Hero section with overline, headline, CTAs, and stats"
```

---

## Task 17: FeaturesGrid section

**Files:**
- Create: `apps/marketing/src/components/sections/FeaturesGrid.tsx`
- Create: `apps/marketing/src/components/sections/FeaturesGrid.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/sections/FeaturesGrid.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FeaturesGrid } from './FeaturesGrid';

describe('FeaturesGrid', () => {
  it('renders all six pillars', () => {
    render(<FeaturesGrid />);
    expect(screen.getByText('AI Pipeline')).toBeInTheDocument();
    expect(screen.getByText('Multi-tenant')).toBeInTheDocument();
    expect(screen.getByText('Semantic Search')).toBeInTheDocument();
    expect(screen.getByText('Consumer SDK')).toBeInTheDocument();
    expect(screen.getByText('Distribution')).toBeInTheDocument();
    expect(screen.getByText('Audit & Security')).toBeInTheDocument();
  });

  it('renders the section heading', () => {
    render(<FeaturesGrid />);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/FeaturesGrid`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/sections/FeaturesGrid.tsx`**

```tsx
import { Card } from '@/components/ui/Card';

const FEATURES = [
  {
    icon: '🤖',
    title: 'AI Pipeline',
    body: '10 agents — Research → Writer → Editor → SEO → Image — run end-to-end on every brief.',
    accent: true,
  },
  {
    icon: '🏢',
    title: 'Multi-tenant',
    body: 'Unlimited tenants, isolated content scopes, per-tenant agent config and brand voice.',
  },
  {
    icon: '🔍',
    title: 'Semantic Search',
    body: 'pgvector multi-chunk embeddings. Find any content by meaning, not just keywords.',
  },
  {
    icon: '📦',
    title: 'Consumer SDK',
    body: '@prism/core · @prism/react · @prism/next · @prism/mcp. Ship sites in minutes.',
  },
  {
    icon: '📡',
    title: 'Distribution',
    body: 'Auto-post to LinkedIn and Twitter. A/B headline testing. HMAC-signed webhooks.',
  },
  {
    icon: '🔒',
    title: 'Audit & Security',
    body: 'Immutable audit log, TOTP 2FA, SSRF protection, per-tenant rate limiting.',
  },
];

export function FeaturesGrid() {
  return (
    <section className="px-10 py-24 max-w-6xl mx-auto">
      <div className="mb-12">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Six pillars
        </div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
          Built for AI-first teams, <span className="accent">end to end.</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map((f) => (
          <Card key={f.title} title={f.title} icon={f.icon} accent={f.accent}>
            {f.body}
          </Card>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/FeaturesGrid`
Expected: PASS — 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/FeaturesGrid.tsx apps/marketing/src/components/sections/FeaturesGrid.test.tsx
git commit -m "feat(marketing): add FeaturesGrid section with 6 pillar cards"
```

---

## Task 18: HowItWorks section

**Files:**
- Create: `apps/marketing/src/components/sections/HowItWorks.tsx`
- Create: `apps/marketing/src/components/sections/HowItWorks.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/sections/HowItWorks.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HowItWorks } from './HowItWorks';

describe('HowItWorks', () => {
  it('renders all three steps', () => {
    render(<HowItWorks />);
    expect(screen.getByText('Create a brief')).toBeInTheDocument();
    expect(screen.getByText('AI pipeline runs')).toBeInTheDocument();
    expect(screen.getByText('Review and publish')).toBeInTheDocument();
  });

  it('renders step numbers 01, 02, 03', () => {
    render(<HowItWorks />);
    expect(screen.getByText('01')).toBeInTheDocument();
    expect(screen.getByText('02')).toBeInTheDocument();
    expect(screen.getByText('03')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/HowItWorks`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/sections/HowItWorks.tsx`**

```tsx
const STEPS = [
  {
    n: '01',
    title: 'Create a brief',
    body: 'Topic, audience, tone, target collection. Five fields, two minutes. Or let the Strategy agent suggest one based on competitor scraping.',
  },
  {
    n: '02',
    title: 'AI pipeline runs',
    body: '10 agents fire in sequence. Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image. Live step tracker in /admin.',
  },
  {
    n: '03',
    title: 'Review and publish',
    body: 'Approve in admin, or auto-publish based on tenant policy. The publish webhook fires ISR revalidation on consumer sites and queues distribution.',
  },
];

export function HowItWorks() {
  return (
    <section className="bg-surface-1 px-10 py-24 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
            Pipeline
          </div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
            From brief to published, <span className="accent">in three steps.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {STEPS.map((step, i) => (
            <div key={step.n} className="relative">
              <div className="bg-surface-2 border border-[var(--pulse-border)] rounded-xl p-6 h-full">
                <div className="flex items-baseline gap-3 mb-4">
                  <div className="text-[11px] font-bold tracking-widest text-indigo">{step.n}</div>
                  <div className="flex-1 h-px bg-[var(--pulse-border)]" />
                </div>
                <h3 className="text-lg font-bold text-text-1 mb-2 -tracking-[0.01em]">{step.title}</h3>
                <p className="text-[13px] text-text-3 leading-relaxed">{step.body}</p>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  aria-hidden
                  className="hidden md:block absolute top-1/2 -right-3 w-6 h-px bg-indigo opacity-40"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/HowItWorks`
Expected: PASS — 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/HowItWorks.tsx apps/marketing/src/components/sections/HowItWorks.test.tsx
git commit -m "feat(marketing): add HowItWorks section with 3-step pipeline flow"
```

---

## Task 19: SocialProofStrip section

**Files:**
- Create: `apps/marketing/src/components/sections/SocialProofStrip.tsx`
- Create: `apps/marketing/src/components/sections/SocialProofStrip.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/sections/SocialProofStrip.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SocialProofStrip } from './SocialProofStrip';

describe('SocialProofStrip', () => {
  it('renders the trust label', () => {
    render(<SocialProofStrip />);
    expect(screen.getByText(/trusted by/i)).toBeInTheDocument();
  });

  it('renders all configured logos', () => {
    render(<SocialProofStrip logos={['Acme', 'Initech', 'Globex']} />);
    expect(screen.getByText('Acme')).toBeInTheDocument();
    expect(screen.getByText('Initech')).toBeInTheDocument();
    expect(screen.getByText('Globex')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/SocialProofStrip`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/sections/SocialProofStrip.tsx`**

```tsx
const DEFAULT_LOGOS = ['Einstein Labs', 'Polaris', 'Pulse', 'Pylon', 'Praxiom'];

export interface SocialProofStripProps {
  logos?: string[];
}

export function SocialProofStrip({ logos = DEFAULT_LOGOS }: SocialProofStripProps) {
  return (
    <section className="px-10 py-10 border-y border-[var(--pulse-border)] bg-surface-1">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-6">
        <span className="text-[11px] uppercase tracking-widest text-text-3 whitespace-nowrap">
          Trusted by teams at
        </span>
        <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
          {logos.map((logo) => (
            <span key={logo} className="text-[14px] font-bold text-text-2 tracking-wide">
              {logo}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/SocialProofStrip`
Expected: PASS — 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/SocialProofStrip.tsx apps/marketing/src/components/sections/SocialProofStrip.test.tsx
git commit -m "feat(marketing): add SocialProofStrip section"
```

---

## Task 20: Testimonials section

**Files:**
- Create: `apps/marketing/src/components/sections/Testimonials.tsx`
- Create: `apps/marketing/src/components/sections/Testimonials.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/sections/Testimonials.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Testimonials } from './Testimonials';

describe('Testimonials', () => {
  it('renders at least one testimonial quote', () => {
    render(<Testimonials />);
    expect(screen.getAllByRole('blockquote').length).toBeGreaterThan(0);
  });

  it('renders author and role for each quote', () => {
    render(
      <Testimonials
        quotes={[{ quote: 'Great tool', author: 'Alice', role: 'CTO at Acme' }]}
      />
    );
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('CTO at Acme')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/Testimonials`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/sections/Testimonials.tsx`**

```tsx
interface Quote {
  quote: string;
  author: string;
  role: string;
}

const DEFAULT_QUOTES: Quote[] = [
  {
    quote:
      'PRISM cut our content production cycle from three weeks to three hours. The Brand Voice agent matches our editorial standards better than half our writers.',
    author: 'Sasha Reyes',
    role: 'Head of Content, Polaris',
  },
  {
    quote:
      'Multi-tenant out of the box meant we shipped to four customer sites in a single weekend. The semantic search alone justified the migration.',
    author: 'Daniel Kim',
    role: 'Engineering Lead, Pylon',
  },
  {
    quote:
      'The audit log is the feature I never knew I needed until compliance asked for it. Then it was the only feature I cared about.',
    author: 'Priya Shah',
    role: 'CTO, Praxiom',
  },
];

export interface TestimonialsProps {
  quotes?: Quote[];
}

export function Testimonials({ quotes = DEFAULT_QUOTES }: TestimonialsProps) {
  return (
    <section className="px-10 py-24 max-w-6xl mx-auto">
      <div className="mb-12">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Voices
        </div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
          Teams that ship with <span className="accent">PRISM.</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {quotes.map((q) => (
          <blockquote
            key={q.author}
            className="bg-surface-1 border border-[var(--pulse-border)] rounded-xl p-6 flex flex-col"
          >
            <p className="text-[14px] text-text-2 leading-relaxed flex-1 mb-5">"{q.quote}"</p>
            <footer>
              <div className="text-[13px] font-semibold text-text-1">{q.author}</div>
              <div className="text-[11px] text-text-3">{q.role}</div>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/Testimonials`
Expected: PASS — 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/Testimonials.tsx apps/marketing/src/components/sections/Testimonials.test.tsx
git commit -m "feat(marketing): add Testimonials section with quote cards"
```

---

## Task 21: CtaBand section

**Files:**
- Create: `apps/marketing/src/components/sections/CtaBand.tsx`
- Create: `apps/marketing/src/components/sections/CtaBand.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/sections/CtaBand.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CtaBand } from './CtaBand';

describe('CtaBand', () => {
  it('renders both CTAs', () => {
    render(<CtaBand />);
    expect(screen.getByRole('link', { name: /get started/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /book a demo/i })).toBeInTheDocument();
  });

  it('renders the headline', () => {
    render(<CtaBand />);
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/CtaBand`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/sections/CtaBand.tsx`**

```tsx
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';

export function CtaBand() {
  return (
    <section className="relative px-10 py-24 overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(79,70,229,0.18) 0%, transparent 70%)',
        }}
      />
      <div className="relative max-w-4xl mx-auto text-center">
        <h2 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-6 leading-tight">
          Start building <span className="accent">today.</span>
        </h2>
        <p className="text-[17px] text-text-2 max-w-xl mx-auto mb-10 leading-relaxed">
          Spin up a multi-tenant CMS with 10 AI agents in under five minutes.
          Free tier for solo teams. No credit card.
        </p>
        <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
          <Button href="/contact" size="lg">→ Get started free</Button>
          <Button href="/contact" variant="ghost" size="lg">Book a demo</Button>
        </div>
        <Chip state="stable">v1.0.0 — stable</Chip>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/CtaBand`
Expected: PASS — 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/CtaBand.tsx apps/marketing/src/components/sections/CtaBand.test.tsx
git commit -m "feat(marketing): add CtaBand section with indigo radial glow"
```

---

## Task 22: PricingTable section

**Files:**
- Create: `apps/marketing/src/components/sections/PricingTable.tsx`
- Create: `apps/marketing/src/components/sections/PricingTable.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/sections/PricingTable.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PricingTable } from './PricingTable';

describe('PricingTable', () => {
  it('renders all three tiers', () => {
    render(<PricingTable />);
    expect(screen.getByText('Starter')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
    expect(screen.getByText('Enterprise')).toBeInTheDocument();
  });

  it('marks the Pro tier as highlighted', () => {
    render(<PricingTable />);
    const pro = screen.getByTestId('tier-pro');
    expect(pro.className).toMatch(/border-indigo|border-\[var\(--pulse-indigo-border\)\]/);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/PricingTable`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/sections/PricingTable.tsx`**

```tsx
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface Tier {
  id: string;
  name: string;
  price: string;
  cadence: string;
  highlight?: boolean;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
}

const TIERS: Tier[] = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    cadence: '/month',
    features: [
      '1 tenant',
      '50 AI runs / month',
      '500 MB embeddings',
      'Community support',
    ],
    ctaLabel: 'Start free',
    ctaHref: '/contact',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$199',
    cadence: '/month',
    highlight: true,
    features: [
      'Unlimited tenants',
      '5,000 AI runs / month',
      '50 GB embeddings',
      'Custom agent config',
      'Priority email support',
    ],
    ctaLabel: 'Start Pro',
    ctaHref: '/contact',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    cadence: '',
    features: [
      'Volume AI runs',
      'On-prem option',
      'SOC 2 audit log',
      'Dedicated infra',
      'White-glove onboarding',
    ],
    ctaLabel: 'Book a call',
    ctaHref: '/contact',
  },
];

export function PricingTable() {
  return (
    <section className="px-10 py-24 max-w-6xl mx-auto">
      <div className="text-center mb-14">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Pricing
        </div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
          Three tiers. <span className="accent">No surprises.</span>
        </h2>
        <p className="text-[15px] text-text-2 max-w-xl mx-auto">
          Pick the tier that matches your scale. Upgrade in-app at any time. Solo and OSS use cases get the Starter tier free, forever.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {TIERS.map((t) => (
          <div
            key={t.id}
            data-testid={`tier-${t.id}`}
            className={[
              'rounded-xl p-7 flex flex-col',
              t.highlight
                ? 'bg-surface-2 border border-[var(--pulse-indigo-border)] ring-1 ring-[var(--pulse-indigo-border)]'
                : 'bg-surface-1 border border-[var(--pulse-border)]',
            ].join(' ')}
          >
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-[15px] font-bold text-text-1">{t.name}</h3>
              {t.highlight && <Badge tone="indigo">most popular</Badge>}
            </div>
            <div className="mb-6">
              <span className="text-[40px] font-extrabold text-text-1 -tracking-[0.03em]">{t.price}</span>
              {t.cadence && <span className="text-[13px] text-text-3 ml-1">{t.cadence}</span>}
            </div>
            <ul className="space-y-2.5 mb-8 flex-1">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[13px] text-text-2">
                  <span className="text-indigo mt-0.5">✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Button
              href={t.ctaHref}
              variant={t.highlight ? 'primary' : 'ghost'}
              className="w-full justify-center"
            >
              {t.ctaLabel}
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/PricingTable`
Expected: PASS — 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/PricingTable.tsx apps/marketing/src/components/sections/PricingTable.test.tsx
git commit -m "feat(marketing): add PricingTable section with 3 tiers"
```

---

## Task 23: LiveWidget section (PRISM dogfood)

**Files:**
- Create: `apps/marketing/src/components/sections/LiveWidget.tsx`
- Create: `apps/marketing/src/components/sections/LiveWidget.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// apps/marketing/src/components/sections/LiveWidget.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LiveWidget } from './LiveWidget';

describe('LiveWidget', () => {
  it('renders the dogfood headline', () => {
    render(<LiveWidget posts={[]} />);
    expect(screen.getByText(/powered by prism/i)).toBeInTheDocument();
  });

  it('renders an empty state when no posts are passed', () => {
    render(<LiveWidget posts={[]} />);
    expect(screen.getByText(/no posts yet/i)).toBeInTheDocument();
  });

  it('renders post cards when posts are passed', () => {
    render(
      <LiveWidget
        posts={[
          { id: 1, slug: 'hello', title: 'Hello world', excerpt: 'first post', publishedAt: '2026-05-07T00:00:00Z', readingTime: 3 },
          { id: 2, slug: 'second', title: 'Second post', excerpt: 'and another', publishedAt: '2026-05-08T00:00:00Z', readingTime: 5 },
        ]}
      />
    );
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(screen.getByText('Second post')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/LiveWidget`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/components/sections/LiveWidget.tsx`**

```tsx
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';

export interface LiveWidgetPost {
  id: number | string;
  slug: string;
  title: string;
  excerpt?: string;
  publishedAt?: string;
  readingTime?: number;
}

export interface LiveWidgetProps {
  posts: LiveWidgetPost[];
}

export function LiveWidget({ posts }: LiveWidgetProps) {
  return (
    <section className="bg-surface-1 px-10 py-24 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <Badge tone="indigo" pulse>Live · Powered by PRISM</Badge>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
              This page is <span className="accent">powered by PRISM.</span>
            </h2>
            <p className="mt-3 text-[15px] text-text-2 max-w-xl">
              The blog you're reading is fetched live from a PRISM tenant. Below are the latest published posts.
            </p>
          </div>
          <Link href="/blog" className="text-[13px] text-indigo hover:underline whitespace-nowrap">
            View all posts →
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[var(--pulse-border)] rounded-xl">
            <p className="text-[14px] text-text-3">No posts yet — check back shortly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="bg-surface-2 border border-[var(--pulse-border)] rounded-xl p-6 hover:border-[var(--pulse-indigo-border)] hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className="text-[10px] uppercase tracking-wider text-text-3 mb-3">
                  {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                  {post.readingTime ? ` · ${post.readingTime} min read` : ''}
                </div>
                <h3 className="text-[16px] font-bold text-text-1 mb-2 -tracking-[0.01em] group-hover:text-indigo transition-colors">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="text-[13px] text-text-3 leading-relaxed line-clamp-3">{post.excerpt}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/components/sections/LiveWidget`
Expected: PASS — 3 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/LiveWidget.tsx apps/marketing/src/components/sections/LiveWidget.test.tsx
git commit -m "feat(marketing): add LiveWidget section showing latest PRISM posts"
```

---

## Task 24: Home page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/page.tsx`

- [ ] **Step 1: Create `apps/marketing/src/app/(marketing)/page.tsx`**

```tsx
import { ProductFamilyStrip } from '@/components/layout/ProductFamilyStrip';
import { Hero } from '@/components/sections/Hero';
import { SocialProofStrip } from '@/components/sections/SocialProofStrip';
import { FeaturesGrid } from '@/components/sections/FeaturesGrid';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { LiveWidget, type LiveWidgetPost } from '@/components/sections/LiveWidget';
import { Testimonials } from '@/components/sections/Testimonials';
import { CtaBand } from '@/components/sections/CtaBand';
import { prism } from '@/lib/prism-client';

export const revalidate = 60;

async function fetchLatestPosts(): Promise<LiveWidgetPost[]> {
  try {
    const result = await prism.posts.list({ limit: 3, sort: '-publishedAt' });
    return result.docs.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      publishedAt: p.publishedAt,
      readingTime: p.readingTime,
    }));
  } catch {
    // PRISM unavailable — gracefully empty (still a working page)
    return [];
  }
}

export default async function HomePage() {
  const posts = await fetchLatestPosts();

  return (
    <>
      <ProductFamilyStrip active="prism" />
      <Hero />
      <SocialProofStrip />
      <FeaturesGrid />
      <HowItWorks />
      <LiveWidget posts={posts} />
      <Testimonials />
      <CtaBand />
    </>
  );
}
```

- [ ] **Step 2: Verify typecheck passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/page.tsx
git commit -m "feat(marketing): add home page composing all hero sections"
```

---

## Task 25: Pricing page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/pricing/page.tsx`

- [ ] **Step 1: Create `apps/marketing/src/app/(marketing)/pricing/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { PricingTable } from '@/components/sections/PricingTable';
import { CtaBand } from '@/components/sections/CtaBand';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'PRISM pricing — Starter free, Pro at $199/mo, Enterprise custom. Pick the tier that matches your scale.',
};

const FAQ = [
  {
    q: 'What counts as an "AI run"?',
    a: 'One full content pipeline (Research → Writer → Editor → SEO → Image → Publish) on a single brief counts as one AI run. Repurpose and Translate pipelines each count as one additional run.',
  },
  {
    q: 'Can I bring my own model keys?',
    a: 'Yes. Pro and Enterprise tenants can plug in OpenAI, Anthropic, Google, Mistral, or any OpenAI-compatible endpoint via the per-tenant agent config.',
  },
  {
    q: 'Do you offer self-hosting?',
    a: 'On the Enterprise tier. PRISM ships with a Docker-Compose setup and a one-shot Postgres + pgvector seed for production deployments.',
  },
  {
    q: 'Is there a free trial of Pro?',
    a: '14-day Pro trial — no credit card required. Downgrades to Starter at the end if you do not upgrade.',
  },
];

export default function PricingPage() {
  return (
    <>
      <PricingTable />
      <section className="px-10 pb-24 max-w-3xl mx-auto">
        <h3 className="text-[22px] font-bold text-text-1 mb-8 -tracking-[0.02em]">Frequently asked</h3>
        <div className="space-y-3">
          {FAQ.map((item) => (
            <details
              key={item.q}
              className="bg-surface-1 border border-[var(--pulse-border)] rounded-lg p-5 group open:bg-surface-2"
            >
              <summary className="cursor-pointer text-[14px] font-semibold text-text-1 flex items-center justify-between">
                {item.q}
                <span className="text-indigo group-open:rotate-45 transition-transform text-lg leading-none">+</span>
              </summary>
              <p className="mt-3 text-[13px] text-text-3 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
```

- [ ] **Step 2: Verify typecheck passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/pricing/page.tsx
git commit -m "feat(marketing): add pricing page with tier table and FAQ"
```

---

## Task 26: Features page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/features/page.tsx`

- [ ] **Step 1: Create `apps/marketing/src/app/(marketing)/features/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { Card } from '@/components/ui/Card';
import { CtaBand } from '@/components/sections/CtaBand';

export const metadata: Metadata = {
  title: 'Features',
  description:
    'Six pillars of PRISM — AI Pipeline, Multi-tenant, Semantic Search, Consumer SDK, Distribution, Audit & Security.',
};

interface Pillar {
  title: string;
  overline: string;
  body: string;
  bullets: string[];
}

const PILLARS: Pillar[] = [
  {
    overline: 'Pillar 01',
    title: '10-agent AI pipeline',
    body:
      'Every brief flows through ten specialized agents — each owning one job, one prompt, one output schema. Failures in any single agent never crash the pipeline.',
    bullets: [
      'Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image → Publish → (optional) Distribute',
      'Per-tenant agent config: pick the model, prompt, or temperature you want',
      'Live step tracker in /admin shows tokens, latency, and output preview',
    ],
  },
  {
    overline: 'Pillar 02',
    title: 'Multi-tenant by default',
    body:
      'Built on the Payload multi-tenant plugin. Every collection is tenant-scoped at the SQL layer — no leak risk from forgotten manual filters.',
    bullets: [
      'Unlimited tenants per instance, isolated content scopes',
      'Per-tenant brand voice, image style, agent config, translation languages',
      'Read-only `prk_*` and write `prag_*` API keys auto-generated per tenant',
    ],
  },
  {
    overline: 'Pillar 03',
    title: 'Semantic search via pgvector',
    body:
      'Multi-chunk embeddings (512-token chunks, 128-token overlap) indexed with the pgvector HNSW index. Search by meaning across all your content.',
    bullets: [
      'Public `/api/search` endpoint with prk_* / prag_* auth',
      'DISTINCT-ON deduplication — best chunk per document',
      'Bring your own embedding model: OpenAI default, Ollama supported',
    ],
  },
  {
    overline: 'Pillar 04',
    title: 'Consumer SDK',
    body:
      'Four packages cover every consumer surface — server-side fetching, React hooks, Next.js ISR helpers, and an MCP server.',
    bullets: [
      '@prism/core — typed REST client with retry and error hierarchy',
      '@prism/react — SWR hooks (usePosts, useSearch, …)',
      '@prism/next — ISR static-params and revalidation handler',
      '@prism/mcp — Model Context Protocol server for Claude Desktop',
    ],
  },
  {
    overline: 'Pillar 05',
    title: 'Distribution & A/B testing',
    body:
      'Auto-post to LinkedIn and Twitter (with thread support) the moment a post goes live. Compare headline variants by impression-weighted CTR.',
    bullets: [
      'pg-boss queue with exponential retry + HMAC webhook signing',
      'Headline variants array per post; winner declared once statistically significant',
      'Distribution records track external IDs, URLs, and status',
    ],
  },
  {
    overline: 'Pillar 06',
    title: 'Audit, security, & compliance',
    body:
      'Immutable audit log on every write. TOTP 2FA, SSRF protection on outbound scrapes, and per-tenant rate limiting on the public API.',
    bullets: [
      'AuditEvents collection — append-only, even admins cannot delete',
      'TOTP 2FA via pure node:crypto (RFC 6238); recovery codes single-use, hashed',
      'Sliding-window rate limiter — 100 req/min for read keys, 30 req/min for agent keys',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <>
      <section className="px-10 pt-20 pb-12 max-w-5xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Features
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-6 leading-[1.05]">
          Six pillars. <span className="accent">One platform.</span>
        </h1>
        <p className="text-[17px] text-text-2 max-w-2xl leading-relaxed">
          PRISM is not a CMS bolted onto an LLM. It is a content operating system designed
          around AI — every collection, every hook, every API route was written for the
          way agentic systems produce and ship content.
        </p>
      </section>

      <section className="px-10 pb-24 max-w-5xl mx-auto space-y-16">
        {PILLARS.map((pillar) => (
          <article key={pillar.title} className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-12 border-t border-[var(--pulse-border)] first:border-t-0 first:pt-0">
            <header>
              <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
                {pillar.overline}
              </div>
              <h2 className="text-[28px] font-extrabold text-text-1 -tracking-[0.025em] leading-tight">
                {pillar.title}
              </h2>
            </header>
            <div className="lg:col-span-2 space-y-5">
              <p className="text-[15px] text-text-2 leading-relaxed">{pillar.body}</p>
              <ul className="space-y-2">
                {pillar.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-[13px] text-text-3 leading-relaxed">
                    <span className="text-indigo mt-1">›</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <CtaBand />
    </>
  );
}
```

- [ ] **Step 2: Verify typecheck passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/features/page.tsx
git commit -m "feat(marketing): add features page with 6 pillar deep-dives"
```

---

## Task 27: About page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/about/page.tsx`

- [ ] **Step 1: Create `apps/marketing/src/app/(marketing)/about/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { CtaBand } from '@/components/sections/CtaBand';

export const metadata: Metadata = {
  title: 'About',
  description: 'PRISM is part of the Praxiom Suite — a family of products built for teams that ship.',
};

const PHASES = [
  { v: 'Phase 1', title: 'Foundation', body: 'Multi-tenant CMS skeleton, Tenants/Authors/Tags/Media collections, Cloudflare R2 storage, GraphQL + REST gates.' },
  { v: 'Phase 2', title: 'Content collections', body: 'Six content collections (Posts, Newsletters, Case Studies, Docs, Snippets, Pages) with publishing pipeline + signed webhooks.' },
  { v: 'Phase 3', title: 'AI engine', body: '10-agent pipeline, pgvector embeddings, pg-boss queue, content briefs and agent jobs, strategy layer.' },
  { v: 'Phase 4', title: 'Operations & security', body: 'Resend email, TOTP 2FA, immutable audit log, distributions, webhook retry queue, SSRF protection, health endpoint.' },
  { v: 'Phase 5', title: 'AI completeness', body: 'Distribution agent (LinkedIn + Twitter), multi-chunk embeddings, analytics dashboard, A/B headline testing, localization, semantic search API.' },
  { v: 'Phase 6', title: 'Consumer platform', body: '@prism/next, @prism/react, @prism/mcp, subdomain routing, per-tenant theming, sliding-window rate limiter.' },
];

export default function AboutPage() {
  return (
    <>
      <section className="px-10 pt-20 pb-12 max-w-3xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          About
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-8 leading-[1.05]">
          Built for teams<br />
          <span className="accent">that ship.</span>
        </h1>

        <div className="space-y-6 text-[16px] text-text-2 leading-[1.7]">
          <p>
            PRISM started as the content layer inside Praxiom — the parent product that
            unifies research, planning, and publishing for AI-first teams. We needed
            a CMS that understood agents the way modern CMSs understand humans.
            None of the existing ones did. So we built one.
          </p>
          <p>
            Today PRISM ships as the <strong className="text-text-1">P</strong> in the Praxiom Suite —
            a family of five products (Praxiom · Polaris · Pulse · Pylon · Prism) that share
            one design system, one deployment model, and one philosophy: <em>operate the
            primitives, automate the chores, ship every day.</em>
          </p>
          <p>
            Every line of PRISM is open source. Every phase ships behind a TDD-driven plan.
            Every release is signed, audited, and deployable on a free Neon tier or your own metal.
          </p>
        </div>
      </section>

      <section className="bg-surface-1 px-10 py-20 border-y border-[var(--pulse-border)]">
        <div className="max-w-3xl mx-auto">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
            Timeline
          </div>
          <h2 className="text-[36px] font-extrabold text-text-1 -tracking-[0.03em] mb-10">
            Six phases. <span className="accent">One year.</span>
          </h2>
          <div className="space-y-3">
            {PHASES.map((phase) => (
              <div key={phase.v} className="bg-surface-2 border border-[var(--pulse-border)] rounded-lg p-5">
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-indigo">{phase.v}</span>
                  <span className="text-[15px] font-bold text-text-1">{phase.title}</span>
                </div>
                <p className="text-[13px] text-text-3 leading-relaxed">{phase.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
```

- [ ] **Step 2: Verify typecheck passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/about/page.tsx
git commit -m "feat(marketing): add about page with phase timeline"
```

---

## Task 28: Contact page (form + Resend)

**Files:**
- Create: `apps/marketing/src/app/(marketing)/contact/page.tsx`
- Create: `apps/marketing/src/app/(marketing)/contact/ContactForm.tsx`
- Create: `apps/marketing/src/app/(marketing)/contact/ContactForm.test.tsx`

- [ ] **Step 1: Write the failing ContactForm test**

```tsx
// apps/marketing/src/app/(marketing)/contact/ContactForm.test.tsx
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ContactForm } from './ContactForm';

describe('ContactForm', () => {
  it('renders all required fields', () => {
    render(<ContactForm />);
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/message/i)).toBeInTheDocument();
  });

  it('shows a success message when submission resolves', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Jane' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'jane@example.com' } });
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: 'Hello' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));
    await waitFor(() => {
      expect(screen.getByText(/got it/i)).toBeInTheDocument();
    });
  });

  it('shows an error when submission fails', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'oops' }),
    });
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'X' } });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'x@y.z' } });
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: 'hi' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));
    await waitFor(() => {
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
    });
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test ContactForm`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/app/(marketing)/contact/ContactForm.tsx`**

```tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

type State = 'idle' | 'sending' | 'sent' | 'error';

export function ContactForm() {
  const [state, setState] = useState<State>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('sending');
    setErrorMessage('');

    const formData = new FormData(e.currentTarget);
    const payload = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      company: String(formData.get('company') ?? ''),
      message: String(formData.get('message') ?? ''),
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? 'Submission failed');
      }
      setState('sent');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className="bg-surface-1 border border-[var(--pulse-indigo-border)] rounded-xl p-8 text-center">
        <div className="text-[20px] font-bold text-text-1 mb-2">Got it. ✓</div>
        <p className="text-[14px] text-text-2">We'll be back to you within one business day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Field label="Your name" id="name" name="name" required />
      <Field label="Email" id="email" name="email" type="email" required />
      <Field label="Company (optional)" id="company" name="company" />
      <FieldText label="Message" id="message" name="message" required />

      {state === 'error' && (
        <p className="text-[13px] text-status-red">Something went wrong: {errorMessage}</p>
      )}

      <Button type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send →'}
      </Button>
    </form>
  );
}

function Field({
  label,
  id,
  name,
  type = 'text',
  required,
}: {
  label: string;
  id: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[12px] font-semibold text-text-2 mb-2">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        className="w-full bg-surface-2 border border-[var(--pulse-border)] rounded-lg px-4 py-2.5 text-[14px] text-text-1 placeholder:text-text-3 focus:outline-none focus:border-[var(--pulse-indigo-border)] focus:ring-2 focus:ring-indigo/30"
      />
    </div>
  );
}

function FieldText({
  label,
  id,
  name,
  required,
}: {
  label: string;
  id: string;
  name: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[12px] font-semibold text-text-2 mb-2">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        required={required}
        rows={5}
        className="w-full bg-surface-2 border border-[var(--pulse-border)] rounded-lg px-4 py-3 text-[14px] text-text-1 placeholder:text-text-3 focus:outline-none focus:border-[var(--pulse-indigo-border)] focus:ring-2 focus:ring-indigo/30 resize-y"
      />
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test ContactForm`
Expected: PASS — 3 tests.

- [ ] **Step 5: Create `apps/marketing/src/app/(marketing)/contact/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with the PRISM team.',
};

export default function ContactPage() {
  return (
    <section className="px-10 py-20 max-w-3xl mx-auto">
      <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
        Contact
      </div>
      <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-6 leading-[1.05]">
        Tell us what <span className="accent">you're building.</span>
      </h1>
      <p className="text-[16px] text-text-2 mb-10 leading-relaxed max-w-xl">
        We respond within one business day. For pricing questions, sales calls,
        or partnership inquiries, drop us a line.
      </p>
      <ContactForm />
    </section>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/contact/page.tsx apps/marketing/src/app/\(marketing\)/contact/ContactForm.tsx apps/marketing/src/app/\(marketing\)/contact/ContactForm.test.tsx
git commit -m "feat(marketing): add contact page with submission form"
```

---

## Task 29: Blog index + post pages

**Files:**
- Create: `apps/marketing/src/app/blog/page.tsx`
- Create: `apps/marketing/src/app/blog/[slug]/page.tsx`

- [ ] **Step 1: Create `apps/marketing/src/app/blog/page.tsx`**

```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { prism } from '@/lib/prism-client';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Posts and updates from the PRISM team.',
};

export const revalidate = 60;

export default async function BlogIndexPage() {
  const result = await prism.posts
    .list({ limit: 24, sort: '-publishedAt' })
    .catch(() => ({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }));

  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-5xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Blog
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-12 leading-[1.05]">
          Posts and updates.
        </h1>
        {result.docs.length === 0 ? (
          <p className="text-[14px] text-text-3">No posts yet.</p>
        ) : (
          <div className="space-y-1">
            {result.docs.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="block py-6 border-t border-[var(--pulse-border)] hover:bg-surface-1 -mx-4 px-4 rounded-lg group transition-colors"
              >
                <div className="flex items-baseline justify-between gap-6 flex-wrap">
                  <h2 className="text-[20px] font-bold text-text-1 -tracking-[0.015em] group-hover:text-indigo transition-colors max-w-2xl">
                    {post.title}
                  </h2>
                  {post.publishedAt && (
                    <time className="text-[11px] text-text-3 uppercase tracking-wider whitespace-nowrap">
                      {new Date(post.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      {post.readingTime ? ` · ${post.readingTime} min` : ''}
                    </time>
                  )}
                </div>
                {post.excerpt && (
                  <p className="text-[14px] text-text-3 leading-relaxed max-w-3xl mt-2">
                    {post.excerpt}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </LenisProvider>
  );
}
```

- [ ] **Step 2: Create `apps/marketing/src/app/blog/[slug]/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { prism } from '@/lib/prism-client';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await prism.posts.list({ where: { slug: { equals: slug } }, limit: 1 }).catch(() => null);
  const post = result?.docs[0];
  if (!post) return { title: 'Not found' };
  return {
    title: post.title,
    description: post.excerpt ?? '',
  };
}

export const revalidate = false;

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const result = await prism.posts.list({ where: { slug: { equals: slug } }, limit: 1 }).catch(() => null);
  const post = result?.docs[0];
  if (!post) notFound();

  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-3xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          {post.publishedAt
            ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            : 'Draft'}
          {post.readingTime ? ` · ${post.readingTime} min read` : ''}
        </div>
        <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-8 leading-[1.05]">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="text-[18px] text-text-2 leading-relaxed mb-10">{post.excerpt}</p>
        )}
        <div className="prose prose-invert max-w-none text-[16px] text-text-2 leading-[1.75]">
          {/* Body is Lexical JSON in PRISM — render via @prism/react LexicalRenderer when available */}
          {/* For now, show the body as JSON-rendered text or empty placeholder */}
          {typeof post.body === 'string' ? (
            <div dangerouslySetInnerHTML={{ __html: post.body }} />
          ) : (
            <p className="text-text-3 italic">Post body rendering pending Lexical → HTML helper.</p>
          )}
        </div>
      </main>
      <Footer />
    </LenisProvider>
  );
}
```

- [ ] **Step 3: Verify typecheck passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/marketing/src/app/blog/page.tsx apps/marketing/src/app/blog/\[slug\]/page.tsx
git commit -m "feat(marketing): add blog index and post pages with PRISM ISR"
```

---

## Task 30: Case Studies index + detail pages

**Files:**
- Create: `apps/marketing/src/app/case-studies/page.tsx`
- Create: `apps/marketing/src/app/case-studies/[slug]/page.tsx`

- [ ] **Step 1: Create `apps/marketing/src/app/case-studies/page.tsx`**

```tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { prism } from '@/lib/prism-client';

export const metadata: Metadata = {
  title: 'Case Studies',
  description: 'How teams use PRISM to ship.',
};

export const revalidate = 60;

export default async function CaseStudiesIndexPage() {
  const result = await prism.caseStudies
    .list({ limit: 24, sort: '-publishedAt' })
    .catch(() => ({ docs: [], totalDocs: 0, page: 1, totalPages: 0 }));

  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-6xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          Case Studies
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-12 leading-[1.05]">
          Teams that <span className="accent">shipped.</span>
        </h1>
        {result.docs.length === 0 ? (
          <p className="text-[14px] text-text-3">No case studies yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {result.docs.map((cs) => (
              <Link
                key={cs.id}
                href={`/case-studies/${cs.slug}`}
                className="bg-surface-1 border border-[var(--pulse-border)] rounded-xl p-6 hover:border-[var(--pulse-indigo-border)] hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3 mb-3 text-[11px] uppercase tracking-wider text-text-3">
                  {cs.client && <span>{cs.client}</span>}
                  {cs.industry && (
                    <>
                      <span>·</span>
                      <span>{cs.industry}</span>
                    </>
                  )}
                </div>
                <h2 className="text-[20px] font-bold text-text-1 -tracking-[0.015em] mb-2 group-hover:text-indigo transition-colors">
                  {cs.title}
                </h2>
                {cs.outcome && <p className="text-[13px] text-text-3 leading-relaxed">{cs.outcome}</p>}
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </LenisProvider>
  );
}
```

- [ ] **Step 2: Create `apps/marketing/src/app/case-studies/[slug]/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { prism } from '@/lib/prism-client';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await prism.caseStudies.list({ where: { slug: { equals: slug } }, limit: 1 }).catch(() => null);
  const cs = result?.docs[0];
  if (!cs) return { title: 'Not found' };
  return { title: cs.title, description: cs.outcome ?? '' };
}

export const revalidate = false;

export default async function CaseStudyDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await prism.caseStudies.list({ where: { slug: { equals: slug } }, limit: 1 }).catch(() => null);
  const cs = result?.docs[0];
  if (!cs) notFound();

  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-4xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          {cs.client ?? 'Case Study'}
          {cs.industry ? ` · ${cs.industry}` : ''}
        </div>
        <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-8 leading-[1.05]">
          {cs.title}
        </h1>
        {cs.outcome && (
          <p className="text-[18px] text-text-2 leading-relaxed mb-10">{cs.outcome}</p>
        )}
      </main>
      <Footer />
    </LenisProvider>
  );
}
```

- [ ] **Step 3: Verify typecheck passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/marketing/src/app/case-studies/page.tsx apps/marketing/src/app/case-studies/\[slug\]/page.tsx
git commit -m "feat(marketing): add case studies index and detail pages"
```

---

## Task 31: Legal pages (Privacy + Terms)

**Files:**
- Create: `apps/marketing/src/app/legal/privacy/page.tsx`
- Create: `apps/marketing/src/app/legal/terms/page.tsx`

- [ ] **Step 1: Create `apps/marketing/src/app/legal/privacy/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'PRISM privacy policy.',
};

export default function PrivacyPage() {
  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-3xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Legal</div>
        <h1 className="text-[clamp(2rem,5vw,3rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-4">Privacy Policy</h1>
        <p className="text-[12px] text-text-3 mb-10">Last updated: 7 May 2026.</p>

        <div className="space-y-7 text-[15px] text-text-2 leading-[1.75]">
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">What we collect</h2>
            <p>Account email, name, and the contents of any forms you submit. PRISM-hosted CMS data lives in your tenant scope and is never accessed without your authorization.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">How we use it</h2>
            <p>To provide the PRISM service, send transactional email (account, billing, security), and respond to support requests. We do not sell or share data with third-party advertisers.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Subprocessors</h2>
            <p>Vercel (hosting), Neon (Postgres), Cloudflare R2 (media storage), Resend (email delivery). Full subprocessor list available on request.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Your rights</h2>
            <p>You can export, modify, or delete your data at any time via the admin dashboard or by contacting <a href="mailto:privacy@praxiomai.xyz" className="text-indigo">privacy@praxiomai.xyz</a>.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Changes</h2>
            <p>We will notify you of material changes via email at least 30 days in advance.</p>
          </section>
        </div>
      </main>
      <Footer />
    </LenisProvider>
  );
}
```

- [ ] **Step 2: Create `apps/marketing/src/app/legal/terms/page.tsx`**

```tsx
import type { Metadata } from 'next';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'PRISM terms of service.',
};

export default function TermsPage() {
  return (
    <LenisProvider>
      <Nav />
      <main className="px-10 py-20 max-w-3xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Legal</div>
        <h1 className="text-[clamp(2rem,5vw,3rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-4">Terms of Service</h1>
        <p className="text-[12px] text-text-3 mb-10">Last updated: 7 May 2026.</p>

        <div className="space-y-7 text-[15px] text-text-2 leading-[1.75]">
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Acceptance</h2>
            <p>By creating a PRISM account, you accept these terms and the linked privacy policy.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Service</h2>
            <p>PRISM provides a multi-tenant content platform with AI agents. Service availability is targeted at 99.9% per month for paid tiers; the Starter tier is best-effort.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Acceptable use</h2>
            <p>No content that violates law, infringes third-party IP, or facilitates harm. We reserve the right to suspend accounts that repeatedly violate these terms.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Billing</h2>
            <p>Pro and Enterprise tiers are billed monthly or annually in advance. Refunds available within 14 days of an annual upgrade.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Termination</h2>
            <p>You may cancel any time. Account data is retained for 30 days after cancellation, then deleted irrevocably.</p>
          </section>
          <section>
            <h2 className="text-[20px] font-bold text-text-1 mb-2">Liability</h2>
            <p>The service is provided "as is". Our maximum aggregate liability is limited to fees paid in the prior 12 months.</p>
          </section>
        </div>
      </main>
      <Footer />
    </LenisProvider>
  );
}
```

- [ ] **Step 3: Verify typecheck passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add apps/marketing/src/app/legal/privacy/page.tsx apps/marketing/src/app/legal/terms/page.tsx
git commit -m "feat(marketing): add privacy and terms legal pages"
```

---

## Task 32: API route — /api/revalidate (PRISM webhook)

**Files:**
- Create: `apps/marketing/src/app/api/revalidate/route.ts`
- Create: `apps/marketing/src/app/api/revalidate/route.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// apps/marketing/src/app/api/revalidate/route.test.ts
import { describe, expect, it, beforeEach, vi } from 'vitest';
import { createHmac } from 'node:crypto';

beforeEach(() => {
  process.env.REVALIDATE_SECRET = 'test-secret';
  vi.resetModules();
});

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

describe('/api/revalidate', () => {
  it('rejects requests with no signature', async () => {
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/revalidate', {
      method: 'POST',
      body: JSON.stringify({ collection: 'posts', doc: { slug: 'hi' } }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('accepts a correctly signed payload and revalidates', async () => {
    const body = JSON.stringify({ collection: 'posts', doc: { slug: 'hello' } });
    const sig = `sha256=${createHmac('sha256', 'test-secret').update(body).digest('hex')}`;
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/revalidate', {
      method: 'POST',
      headers: { 'x-prism-signature': sig },
      body,
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.revalidated).toBe(true);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/app/api/revalidate`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/app/api/revalidate/route.ts`**

```typescript
import { revalidatePath } from 'next/cache';
import { createRevalidateHandler } from '@prism/next';

const secret = process.env.REVALIDATE_SECRET;

if (!secret) {
  // Defer the throw to request time so build does not fail in environments
  // that read this module without env. The handler checks at runtime.
  console.warn('[marketing] REVALIDATE_SECRET not set — webhook will reject all requests');
}

const handler = createRevalidateHandler(secret ?? '');

export async function POST(req: Request): Promise<Response> {
  if (!secret) {
    return Response.json({ error: 'REVALIDATE_SECRET not configured' }, { status: 500 });
  }

  const result = await handler({
    headers: { get: (name: string) => req.headers.get(name) },
    json: async () => req.clone().json(),
  });

  // Trigger ISR revalidation based on the payload
  if (result.status === 200) {
    const collection = result.body.collection as string | undefined;
    const slug = result.body.slug as string | undefined;

    if (collection === 'posts') {
      revalidatePath('/blog');
      if (slug) revalidatePath(`/blog/${slug}`);
    } else if (collection === 'case-studies') {
      revalidatePath('/case-studies');
      if (slug) revalidatePath(`/case-studies/${slug}`);
    }
    revalidatePath('/'); // home page live widget
  }

  return Response.json(result.body, { status: result.status });
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/app/api/revalidate`
Expected: PASS — 2 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/api/revalidate/route.ts apps/marketing/src/app/api/revalidate/route.test.ts
git commit -m "feat(marketing): add /api/revalidate webhook handler with HMAC verification"
```

---

## Task 33: API route — /api/contact (Resend submission)

**Files:**
- Create: `apps/marketing/src/app/api/contact/route.ts`
- Create: `apps/marketing/src/app/api/contact/route.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// apps/marketing/src/app/api/contact/route.test.ts
import { describe, expect, it, beforeEach, vi } from 'vitest';

beforeEach(() => {
  process.env.RESEND_API_KEY = 'test_key';
  process.env.CONTACT_TO_EMAIL = 'hello@example.com';
  process.env.CONTACT_FROM_EMAIL = 'noreply@example.com';
  vi.resetModules();
  global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ id: 'm1' }) });
});

describe('/api/contact', () => {
  it('rejects missing fields', async () => {
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/contact', {
      method: 'POST',
      body: JSON.stringify({ name: '', email: '', message: '' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('submits valid contact data', async () => {
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'Jane', email: 'j@x.com', message: 'Hi' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(global.fetch).toHaveBeenCalledOnce();
  });

  it('returns 500 if RESEND_API_KEY is missing', async () => {
    delete process.env.RESEND_API_KEY;
    vi.resetModules();
    const { POST } = await import('./route');
    const req = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'a@b.c', message: 'msg' }),
    });
    const res = await POST(req);
    expect(res.status).toBe(500);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/app/api/contact`
Expected: FAIL — module does not exist.

- [ ] **Step 3: Implement `apps/marketing/src/app/api/contact/route.ts`**

```typescript
interface ContactPayload {
  name: string;
  email: string;
  company?: string;
  message: string;
}

export async function POST(req: Request): Promise<Response> {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL ?? 'hello@praxiomai.xyz';
  const fromEmail = process.env.CONTACT_FROM_EMAIL ?? 'noreply@praxiomai.xyz';

  if (!apiKey) {
    return Response.json({ error: 'Email service not configured' }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as ContactPayload | null;

  if (!body || !body.name || !body.email || !body.message) {
    return Response.json({ error: 'name, email, and message are required' }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    return Response.json({ error: 'Invalid email' }, { status: 400 });
  }

  const subject = `New PRISM contact from ${body.name}${body.company ? ` (${body.company})` : ''}`;
  const html = `
    <p><strong>Name:</strong> ${escape(body.name)}</p>
    <p><strong>Email:</strong> ${escape(body.email)}</p>
    ${body.company ? `<p><strong>Company:</strong> ${escape(body.company)}</p>` : ''}
    <p><strong>Message:</strong></p>
    <p>${escape(body.message).replace(/\n/g, '<br/>')}</p>
  `;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: body.email,
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    return Response.json({ error: `Resend rejected: ${text}` }, { status: 502 });
  }

  return Response.json({ ok: true });
}

function escape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test src/app/api/contact`
Expected: PASS — 3 tests.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/api/contact/route.ts apps/marketing/src/app/api/contact/route.test.ts
git commit -m "feat(marketing): add /api/contact endpoint with Resend submission"
```

---

## Task 34: not-found page + sitemap + robots

**Files:**
- Create: `apps/marketing/src/app/not-found.tsx`
- Create: `apps/marketing/src/app/sitemap.ts`
- Create: `apps/marketing/src/app/robots.ts`

- [ ] **Step 1: Create `apps/marketing/src/app/not-found.tsx`**

```tsx
import Link from 'next/link';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="px-10 py-32 max-w-2xl mx-auto text-center">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
          404
        </div>
        <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-4 leading-tight">
          Page not <span className="accent">found.</span>
        </h1>
        <p className="text-[15px] text-text-2 mb-8">
          The page you're looking for either moved or never existed.
        </p>
        <Button href="/">← Back to home</Button>
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 2: Create `apps/marketing/src/app/sitemap.ts`**

```typescript
import type { MetadataRoute } from 'next';
import { prism } from '@/lib/prism-client';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://prism.praxiomai.xyz';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`,                lastModified: new Date(), priority: 1.0 },
    { url: `${BASE_URL}/features`,        lastModified: new Date(), priority: 0.9 },
    { url: `${BASE_URL}/pricing`,         lastModified: new Date(), priority: 0.9 },
    { url: `${BASE_URL}/blog`,            lastModified: new Date(), priority: 0.8 },
    { url: `${BASE_URL}/case-studies`,    lastModified: new Date(), priority: 0.8 },
    { url: `${BASE_URL}/about`,           lastModified: new Date(), priority: 0.5 },
    { url: `${BASE_URL}/contact`,         lastModified: new Date(), priority: 0.5 },
    { url: `${BASE_URL}/legal/privacy`,   lastModified: new Date(), priority: 0.3 },
    { url: `${BASE_URL}/legal/terms`,     lastModified: new Date(), priority: 0.3 },
  ];

  // Pull blog + case studies dynamically
  const [posts, cases] = await Promise.all([
    prism.posts.list({ limit: 200, sort: '-publishedAt' }).catch(() => ({ docs: [] })),
    prism.caseStudies.list({ limit: 200, sort: '-publishedAt' }).catch(() => ({ docs: [] })),
  ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...posts.docs.map((p) => ({
      url: `${BASE_URL}/blog/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
      priority: 0.7,
    })),
    ...cases.docs.map((c) => ({
      url: `${BASE_URL}/case-studies/${c.slug}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : new Date(),
      priority: 0.7,
    })),
  ];

  return [...staticRoutes, ...dynamicRoutes];
}
```

- [ ] **Step 3: Create `apps/marketing/src/app/robots.ts`**

```typescript
import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://prism.praxiomai.xyz';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
```

- [ ] **Step 4: Verify typecheck passes**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/not-found.tsx apps/marketing/src/app/sitemap.ts apps/marketing/src/app/robots.ts
git commit -m "feat(marketing): add 404, sitemap, and robots.txt"
```

---

## Task 35: Build, lint, and root docs update

**Files:**
- Modify: root `README.md`
- Modify: `docs/architecture.md`

- [ ] **Step 1: Run a full production build to verify everything compiles**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing build`
Expected: Build completes with no errors. Output shows route count for all pages.

- [ ] **Step 2: Run lint**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing lint`
Expected: Biome reports no errors.

- [ ] **Step 3: Run all tests in the marketing app**

Run: `cd /Users/abhishek/prism && pnpm --filter @prism/marketing test`
Expected: All tests pass.

- [ ] **Step 4: Run all tests across the entire monorepo (regression check)**

Run: `cd /Users/abhishek/prism && pnpm vitest run`
Expected: All previously-passing tests still pass.

- [ ] **Step 5: Add a "Marketing site" section to `docs/architecture.md`**

Append the following section to `/Users/abhishek/prism/docs/architecture.md`:

```markdown
## Marketing Site (`apps/marketing`)

Production marketing website for PRISM, deployed at `prism.praxiomai.xyz`.

### Stack

- Next.js 15.4 App Router · React 19 · TypeScript
- Tailwind CSS v4 with PULSE design tokens (Praxiom Suite design system)
- Lenis smooth scroll · `motion` (Framer Motion) for scroll-triggered reveals
- MDX for design-coupled copy · `@prism/core` server-side fetch for blog and case studies (ISR)

### Pages (9)

`/` (home) · `/features` · `/pricing` · `/about` · `/contact` · `/blog` + `/blog/[slug]` ·
`/case-studies` + `/case-studies/[slug]` · `/legal/privacy` · `/legal/terms`

### Content sources

| Surface | Source |
|---------|--------|
| Hero, features, pricing, about, legal | MDX / hardcoded copy |
| Blog index + posts | `@prism/core` → ISR 60s (index), on-demand revalidation (posts) |
| Case studies index + detail | `@prism/core` → ISR 60s (index), on-demand revalidation (detail) |

### ISR webhook

`apps/cms` fires HMAC-signed publish webhooks → `apps/marketing/api/revalidate` (handled by `@prism/next`'s `createRevalidateHandler`). Revalidates `/`, `/blog`, `/blog/[slug]`, `/case-studies`, `/case-studies/[slug]` based on the published collection.

### Env vars

- `PRISM_BASE_URL` — CMS base URL
- `PRISM_API_KEY` — `prk_*` read-only key for the marketing tenant
- `REVALIDATE_SECRET` — matches PRISM tenant `webhookSecret`
- `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` — contact form submission
```

- [ ] **Step 6: Add marketing line to root `README.md` packages table**

Modify `/Users/abhishek/prism/README.md` — find the apps section and add a row for marketing. (The exact existing format depends on the README; insert under the apps section.)

Search the README for `apps/cms` and add immediately after that entry:

```markdown
- **`apps/marketing`** — Marketing website (Next.js 15, PULSE design system, deployed at prism.praxiomai.xyz)
```

- [ ] **Step 7: Commit docs**

```bash
git add docs/architecture.md README.md
git commit -m "docs: document apps/marketing in architecture and README"
```

---

## Self-Review

Running through the spec line-by-line to confirm coverage:

| Spec section | Implementation task(s) |
|--------------|------------------------|
| 1. Product Family Context | Tasks 11 (ProductFamilyStrip), 14 (Footer with suite links) |
| 2. Design System tokens | Tasks 4 (`pulse.ts`), 5 (`globals.css`) |
| 2. Typography (Geist) | Task 6 (font loader) |
| 2. Motion rules | Task 7 (LenisProvider), Task 12 (EkgLine), Task 5 (CSS animations) |
| 3. Repository structure | Tasks 1–35 cover every file in the structure |
| 4.1 Home | Task 24 |
| 4.2 Pricing | Task 25 |
| 4.3 Features | Task 26 |
| 4.4 Blog | Task 29 |
| 4.5 Case Studies | Task 30 |
| 4.6 About | Task 27 |
| 4.7 Contact | Task 28 |
| 4.8 Legal | Task 31 |
| 5. Navigation | Task 13 |
| 6. Footer | Task 14 |
| 7. Content Strategy | Tasks 24, 29, 30 (PRISM-fetched) + Tasks 25–28, 31 (MDX/hardcoded copy in pages) |
| 8. ISR & Revalidation | Task 32 |
| 9. Animations | Tasks 5, 7, 12 (Lenis + EKG draw + pulse-blink CSS) |
| 10. Env vars | Task 1 (.env.example) |
| 11. Turborepo Integration | Task 1 (workspace registration via `apps/*` glob) |
| 12. Deployment | Task 35 (architecture docs document Vercel separate project) |
| Sitemap + robots | Task 34 |
| 404 page | Task 34 |

All sections covered.

**Type consistency check:**
- `LiveWidgetPost` shape (Task 23) matches the fields used in Task 24 (home page passes posts).
- `prism.posts.list()` and `prism.caseStudies.list()` are called consistently across Tasks 24, 29, 30.
- `Button` `href` overload (Task 8) is used as `<Button href=...>` throughout sections (Tasks 16, 21, 22, 28).

**Out of scope** (per spec § 13):
- Changelog, dark/light toggle, search-within-marketing, auth, analytics, i18n — none of these have tasks. ✅
