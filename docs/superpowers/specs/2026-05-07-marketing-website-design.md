# PRISM Marketing Website — Design Spec

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a production-quality marketing website for PRISM that lives at `apps/marketing/` in the existing pnpm/Turborepo monorepo, follows the PULSE design system shared across the Praxiom product family, and dogfoods PRISM's own content delivery for blog and case studies.

**Architecture:** Next.js 15 App Router in `apps/marketing`, hybrid content strategy (MDX for structural/design-coupled copy, `@prism/core` for live blog and case studies via ISR), wired into Turborepo alongside `apps/cms`.

**Tech Stack:** Next.js 15 · TypeScript · Geist font · Lenis smooth scroll · Framer Motion (scroll-triggered reveals) · @prism/core · @prism/next · MDX via `@next/mdx` · pnpm workspace · Vercel deployment

---

## 1. Product Family Context

PRISM is one of five products in the **Praxiom Suite**:

| Product | Role |
|---------|------|
| Praxiom | Parent product / product intelligence platform |
| Polaris | TBD |
| Pulse | Design system (the system this site follows) |
| Pylon | TBD |
| **Prism** | AI-native multi-tenant content CMS ← this site |

All products share the **PULSE design system**. The marketing site must be visually consistent with the PULSE spec: near-black canvas, Electric Indigo as the sole accent, surface-depth layering instead of borders, Geist typography, and kinetic motion anchored by the EKG heartbeat motif.

---

## 2. Design System — PULSE Tokens

### Color

```ts
// lib/pulse.ts
export const pulse = {
  canvas:    '#0d0d15',   // page background
  surface1:  '#12121c',   // section background
  surface2:  '#18182a',   // card background
  surface3:  '#1e1e33',   // card hover
  surface4:  '#252540',   // active state
  indigo:    '#4f46e5',   // Electric Indigo — ONLY accent
  indigoDim: 'rgba(79,70,229,0.12)',
  indigoBorder: 'rgba(79,70,229,0.3)',
  text1:     '#f4f4f5',   // primary
  text2:     '#a1a1aa',   // secondary
  text3:     '#52525b',   // muted
  border:    'rgba(255,255,255,0.07)',
  green:     '#22c55e',   // status: stable
  amber:     '#f59e0b',   // status: beta
  red:       '#ef4444',   // status: error
}
```

### Typography — Geist

| Role | Size | Weight | Letter-spacing |
|------|------|--------|---------------|
| H1 (hero) | clamp(52px, 7vw, 88px) | 800 | -0.035em |
| H2 (section) | 36px–48px | 800 | -0.03em |
| H3 (card title) | 20px–24px | 700 | -0.02em |
| Body | 16px | 400 | default |
| Small | 13px | 400 | default |
| Overline | 11px | 700 | +0.12em |

The **accent word** at end of headline (e.g. `"ships."`) is always in `--indigo`.

### Motion Rules

- Lenis smooth scroll on all pages (damping: 0.1, lerp: 0.1)
- Section enter: `opacity: 0 → 1`, `y: 24 → 0`, duration 0.5s, Framer Motion `whileInView`
- Feature cards: stagger 0.08s between each card
- EKG line: SVG `stroke-dashoffset` animation, draws in over 3s on page load / section enter
- Hover on cards: `translateY(-2px)`, border-color transitions to `--indigo-border`
- No heavy GSAP; no parallax; no pinned horizontal scroll

---

## 3. Repository Structure

```
apps/
  cms/          ← existing Payload CMS (unchanged)
  marketing/    ← NEW
    src/
      app/
        (marketing)/           ← route group with root layout + Lenis
          layout.tsx            ← LenisProvider + nav + footer
          page.tsx              ← Home
          pricing/page.tsx
          features/page.tsx
          about/page.tsx
          contact/page.tsx
        blog/
          page.tsx              ← PRISM-fetched index, ISR 60s
          [slug]/page.tsx       ← PRISM-fetched post, ISR on-demand
        case-studies/
          page.tsx              ← PRISM-fetched index, ISR 60s
          [slug]/page.tsx       ← PRISM-fetched case study, ISR on-demand
        legal/
          privacy/page.tsx      ← MDX
          terms/page.tsx        ← MDX
        api/
          revalidate/route.ts   ← @prism/next HMAC webhook handler
      components/
        ui/                ← Button, Badge, Card, Chip, Divider
        sections/          ← Hero, Features, HowItWorks, LiveWidget,
                           ←   Testimonials, CtaBand, PricingTable,
                           ←   StatsRow, ProductFamilyStrip
        layout/            ← Nav, Footer, LenisProvider, EkgLine
      content/             ← MDX files
        features.mdx
        pricing.mdx
        about.mdx
        legal/privacy.mdx
        legal/terms.mdx
      lib/
        prism-client.ts    ← singleton @prism/core instance
        pulse.ts           ← design token constants
        mdx.ts             ← MDX loader helper
    public/
    next.config.mjs        ← @next/mdx, Geist font, env
    package.json
    tsconfig.json
```

---

## 4. Pages

### 4.1 Home (`/`)

Nine sections, top to bottom:

| # | Section | Content source | Animation |
|---|---------|---------------|-----------|
| 1 | Sticky Nav | Static | Glassmorphism on scroll |
| 2 | Product Family Strip | Static (5 product pills) | None |
| 3 | Hero | MDX / hardcoded | EKG draw-in, staggered text fade |
| 4 | Social Proof Strip | MDX (logo list) | Marquee scroll |
| 5 | Features Grid (6 cards) | MDX | Stagger reveal on enter |
| 6 | How It Works (3 steps) | MDX | Step-by-step animation |
| 7 | Live PRISM Widget | `@prism/core` — latest 3 posts, ISR 60s | Fade in |
| 8 | Testimonials | MDX (2–3 quotes) | Fade in |
| 9 | CTA Band | MDX | Indigo radial glow, fade |
| 10 | Footer | Static | None |

**Hero headline structure:**
```
[overline] ● PRISM / AI-NATIVE CMS — V1.0
[h1]       The content OS that
           thinks, writes, and
           [indigo]ships.[/indigo]
[body]     10 AI agents. Multi-tenant publishing. pgvector semantic search.
           PRISM turns your content brief into a published, distributed
           article — automatically.
[buttons]  → Start building   |   Live demo
[badges]   ● v1.0.0 — stable  ·  10 agents · 9 pages · Vercel-ready
[stats]    10× agents  |  ∞ tenants  |  6s publish→index
[ekg]      ~~~heartbeat line~~~
```

### 4.2 Pricing (`/pricing`)

- 3-tier comparison table (Starter / Pro / Enterprise)
- Feature checklist per tier
- FAQ accordion (Framer Motion AnimatePresence)
- CTA: "Get started free" + "Book a demo"
- Content: MDX

### 4.3 Features (`/features`)

- Six deep-dive sections, one per pillar
- Each: overline + H2 + body + animated diagram/screenshot
- Pillars: AI Pipeline · Multi-tenant · Semantic Search · SDK · Distribution · Security
- Content: MDX with inline React components for diagrams

### 4.4 Blog (`/blog`, `/blog/[slug]`)

- Index: grid of post cards (title, excerpt, author, readingTime, publishedAt, tags)
- Tag filter (client-side, no network call)
- Post: full Lexical JSON → HTML render, author byline, related posts
- Data: `@prism/core` · ISR 60s on index, on-demand revalidation on post pages via publish webhook
- No auth required (prk_* read key)

### 4.5 Case Studies (`/case-studies`, `/case-studies/[slug]`)

- Index: grid of case study cards (client, industry, outcome, metrics preview)
- Detail: full case study with metrics array, testimonial block, related posts
- Data: `@prism/core` · ISR 60s index, on-demand revalidation on detail pages

### 4.6 About (`/about`)

- Founder statement · mission · product timeline / phase history
- Content: MDX

### 4.7 Contact (`/contact`)

- Simple form: name, email, message, company
- Submission: POST to `/api/contact` → Resend email via `ResendService` (already built in `@prism/agents`)
- Optional: Cal.com embed iframe below the form
- Content: static

### 4.8 Legal (`/legal/privacy`, `/legal/terms`)

- Content: MDX boilerplate
- Simple single-column layout

---

## 5. Navigation

**Desktop:**
```
[P] PRISM / by Praxiom      Features  Pricing  Blog  Case Studies  Docs   [AI-NATIVE CMS badge]  [Get started →]
```

**Mobile:** Hamburger → full-screen overlay, same PULSE tokens, links stack vertically.

**Active state:** Indigo left-border on current page link (matches PULSE sidebar pattern).

**Docs link:** External — links out to docs subdomain or `/admin/docs` — no content rendered in marketing app.

---

## 6. Footer

```
[P] PRISM                    Product          Resources        Legal
    by Praxiom               Features         Blog             Privacy
                             Pricing          Case Studies     Terms
    Praxiom Suite:           Docs             About
    Praxiom · Polaris ·      Contact
    Pulse · Pylon · Prism

    © 2026 Praxiom. Built with PRISM.          [indigo] v1.0.0
```

---

## 7. Content Strategy

| Copy type | Location | Who edits |
|-----------|----------|-----------|
| Hero headline, features, pricing tiers | `content/*.mdx` | Engineer (PR) |
| Blog posts | PRISM CMS (`/admin`) | Author / AI agent |
| Case studies | PRISM CMS (`/admin`) | Author / AI agent |
| Testimonials, social proof logos | `content/home.mdx` | Engineer (PR) |
| Legal | `content/legal/*.mdx` | Engineer (PR) |

**PRISM client setup (`lib/prism-client.ts`):**
```ts
import { createPrismClient } from '@prism/core'

export const prism = createPrismClient({
  baseUrl: process.env.PRISM_BASE_URL!,
  apiKey:  process.env.PRISM_API_KEY!,   // prk_* read-only key
})
```

---

## 8. ISR & Revalidation

- Blog index + case study index: `revalidate = 60` (60-second cache)
- Blog `[slug]` + case study `[slug]`: on-demand via publish webhook
- Webhook endpoint: `apps/marketing/src/app/api/revalidate/route.ts` (uses `@prism/next` `createRevalidateHandler`)
- `REVALIDATE_SECRET` env var must match the value set in PRISM CMS tenant `webhookSecret`

---

## 9. Animations

All animations use **Framer Motion** (`motion` package):

| Element | Animation |
|---------|-----------|
| Section enter | `initial={{ opacity:0, y:24 }}` → `whileInView={{ opacity:1, y:0 }}`, 0.5s |
| Feature cards | Same + `transition.delay = index * 0.08` |
| EKG line | SVG `stroke-dashoffset` 2000→0, 3s ease, on mount + on `whileInView` |
| Stat counters | Count up from 0 on `whileInView` |
| FAQ accordion | `AnimatePresence` + `height` animation |
| Nav on scroll | `backgroundColor` transitions from transparent to `rgba(13,13,21,0.85)` + `backdrop-filter` |
| Card hover | CSS `transform: translateY(-2px)`, `border-color` to `--indigo-border` |

Lenis configuration:
```ts
new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
```

---

## 10. Environment Variables

```bash
# apps/marketing/.env.local
PRISM_BASE_URL=https://your-cms.vercel.app
PRISM_API_KEY=prk_...          # read-only key from PRISM tenant
REVALIDATE_SECRET=...          # matches PRISM tenant webhookSecret
RESEND_API_KEY=re_...          # for contact form submissions
```

---

## 11. Turborepo Integration

Add to root `turbo.json` `pipeline`:
```json
{
  "build": { "dependsOn": ["^build"] },
  "dev":   { "cache": false, "persistent": true }
}
```

Add to root `pnpm-workspace.yaml`:
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```
(already includes `apps/marketing` since it matches `apps/*`)

Add `apps/marketing` package name `@prism/marketing` in its `package.json` so Turbo can address it.

---

## 12. Deployment

- Separate Vercel project for `apps/marketing`
- Root Directory: `apps/marketing`
- "Include files outside root directory": enabled (needed for workspace packages)
- Domain: `prism.praxiomai.xyz` (or custom — configure in Vercel)
- Build command: `pnpm build` (Turbo handles workspace deps)
- Publish webhook URL in PRISM CMS tenant → `https://prism.praxiomai.xyz/api/revalidate`

---

## 13. Out of Scope (v1)

- Changelog page (deferred)
- Dark/light mode toggle (PULSE is dark-only)
- Search within the marketing site
- Authentication / gated content
- Analytics integration (add later)
- i18n / localization
