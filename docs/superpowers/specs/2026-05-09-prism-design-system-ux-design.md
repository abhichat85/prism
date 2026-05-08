# PRISM Design System & UX Redesign

**Date:** 2026-05-09
**Status:** Design — pending approval
**Scope:** Marketing site + product dashboard + Pulse design system extraction
**Future reuse:** Parallax, Pylon/Meterlane

---

## Why this exists

Two problems compound:

1. **The current PRISM UI is a stub.** The dashboard at `/dashboard` is four card-links with inline styles. Marketing surfaces use a purple-tinted palette and a single typeface (Geist) that doesn't match the Praxiom brand we're consolidating around. There is no shared design language across surfaces.
2. **Praxiom is becoming a product family.** PRISM today, Parallax and Pylon/Meterlane next. Each will need the same visual language. We need a design system, not a one-off theme.

This spec resolves both. It defines **Praxiom Pulse** — a portable design language — and applies it to PRISM as the first surface. PRISM's product UX is rebuilt around it, with an architecture that scales to the operator-grade product we're actually building (briefs, agents, distribution, analytics) instead of a thin wrapper around Payload's admin.

The output is two layers:

- **Layer 1 — Pulse design system.** Tokens, typography, spacing, surfaces, motion, component patterns. Platform-agnostic. Can be lifted into Parallax and Pylon without modification.
- **Layer 2 — PRISM product UX.** Navigation, screens, flows. Built on Pulse, specific to PRISM's operator-vs-editor split.

---

# Section 1 · Praxiom Pulse design system

## 1.1 Design philosophy

Pulse is a **monochromatic, high-contrast, minimally-decorated** design language for AI-native operator tools. Three principles guide every decision:

1. **Depth via lightness, not borders.** Surfaces stack by changing their grey value (4% → 6% → 9% → 12% → 15% lightness). Borders are reserved for inputs and the rare focus state. Cards, panels, sidebars, and modals never use borders to separate themselves from their parents.
2. **One accent, deployed sparingly.** Electric Indigo (`#4C5BFF`) is the single chromatic note. It marks state (running, suggested, primary action) and nothing else. The rest of the interface is greyscale.
3. **Typography does the heavy lifting.** Three families with clear roles: Outfit for headings (geometric, slightly compressed), Inter for body (legible at every size), JetBrains Mono for code and tabular numbers. No font is doing two jobs.

The aesthetic target: a tool that looks like Linear or Raycast crossed with a piece of monitoring hardware — calm, dense, mechanical, never decorative.

## 1.2 Color tokens

All colors are expressed as `hsl(...)` so the same scale can flip to a light theme by inverting lightness. Hex equivalents are provided for direct use.

### Surfaces (5-step depth scale)

| Token | Value | Hex | Use |
|---|---|---|---|
| `--surface-0` | `hsl(0 0% 4%)` | `#0a0a0a` | Canvas — root background, the deepest layer |
| `--surface-1` | `hsl(0 0% 6%)` | `#0f0f0f` | Sidebar, header — chrome |
| `--surface-2` | `hsl(0 0% 9%)` | `#171717` | Content area cards, list rows |
| `--surface-3` | `hsl(0 0% 12%)` | `#1f1f1f` | Nested cards, secondary panels |
| `--surface-4` | `hsl(0 0% 15%)` | `#262626` | Hover state, elevated overlays, active rows |

The current PRISM palette (`#0d0d15` → `#252540`) is replaced wholesale. The purple cast disappears.

### Accent

| Token | Value | Hex | Use |
|---|---|---|---|
| `--accent` | `hsl(235 100% 65%)` | `#4C5BFF` | Primary buttons, active nav, focused inputs, agent activity |
| `--accent-glow` | `hsl(231 100% 74%)` | `#7B8AFF` | Hover state, status text on dark surfaces, badge text |
| `--accent-soft` | `hsl(235 100% 65% / 0.12)` | — | Active nav background, suggestion banners |
| `--accent-line` | `hsl(235 100% 65% / 0.3)` | — | Focus ring, recommended-card border |

The Tailwind Indigo-600 (`#4f46e5`) used today is replaced. The new accent is brighter, more electric, and reads as a deliberate brand signature rather than a default.

### Text

| Token | Value | Hex | Use |
|---|---|---|---|
| `--text-1` | `hsl(0 0% 95%)` | `#F2F2F2` | Primary text, headings |
| `--text-2` | `hsl(220 9% 64%)` | `#a1a1aa` | Body, secondary information |
| `--text-3` | `hsl(0 0% 40%)` | `#666666` | Captions, metadata, placeholders |
| `--text-4` | `hsl(0 0% 27%)` | `#444444` | Disabled, decorative labels |

`--text-2` is unchanged from the current palette — it tested well and we keep it.

### Semantic state colors

| Token | Value | Use |
|---|---|---|
| `--success` | `hsl(142 71% 45%)` | Running agent, approved status |
| `--success-soft` | `hsl(142 71% 45% / 0.15)` | Status pill background |
| `--warning` | `hsl(38 92% 50%)` | In-review, pending action |
| `--warning-soft` | `hsl(38 92% 50% / 0.15)` | Status pill background |
| `--danger` | `hsl(0 84% 60%)` | Destructive action, error |

### Light theme

Every token has a light-theme equivalent activated by `.light` on `<html>`. Surfaces invert (canvas becomes `hsl(0 0% 98%)`, surfaces step down through 96% / 93% / 90% / 87%). The accent stays the same — it works on both. Text inverts to `hsl(0 0% 9%)` / `hsl(220 9% 36%)` / etc.

We ship dark by default. Light theme is wired but not promoted in v1.

## 1.3 Typography

Three families. Each loaded via `next/font/google` so they self-host with no FOUT.

| Family | Weights | Role | CSS variable |
|---|---|---|---|
| **Outfit** | 300, 400, 500, 600, 700 | Headings, UI labels, KPIs | `--font-display` |
| **Inter** | 300, 400, 500, 600, 700 | Body text, paragraphs | `--font-body` |
| **JetBrains Mono** | 400, 500, 600 | Code, tabular numbers, system status | `--font-mono` |

Outfit gets `letter-spacing: -0.03em` at heading sizes — the default tracking is too loose for headings.

### Type scale

| Token | Size | Line-height | Family | Tracking | Use |
|---|---|---|---|---|---|
| `--text-display` | 48px / 3rem | 1.05 | Outfit 700 | -0.03em | Hero text, page titles in marketing |
| `--text-h1` | 32px | 1.15 | Outfit 700 | -0.025em | Page heading in product |
| `--text-h2` | 24px | 1.2 | Outfit 600 | -0.02em | Section heading |
| `--text-h3` | 18px | 1.3 | Outfit 600 | -0.015em | Card heading |
| `--text-h4` | 14px | 1.35 | Outfit 700 | 0.04em uppercase | Eyebrow, section labels |
| `--text-body` | 14px | 1.6 | Inter 400 | 0 | Body copy |
| `--text-small` | 12px | 1.5 | Inter 400 | 0 | Captions, metadata |
| `--text-micro` | 11px | 1.4 | Inter 500 | 0.05em uppercase | Pills, status, table headers |
| `--text-mono` | 13px | 1.5 | JetBrains Mono 400 | 0 | Code, numbers, IDs |
| `--text-mono-stat` | 28px | 1 | JetBrains Mono 600 | -0.02em | KPI numbers |

The current Geist setup is removed. The new fonts ship as part of the global root layout.

## 1.4 Spacing & layout

A 4px base scale. We use a small fixed set of values rather than the full Tailwind range:

| Token | Value | Use |
|---|---|---|
| `--space-0.5` | 2px | Hairlines |
| `--space-1` | 4px | Tight gaps |
| `--space-2` | 8px | Default gap inside compact components |
| `--space-3` | 12px | Default gap inside cards |
| `--space-4` | 16px | Card padding (small), default spacing |
| `--space-5` | 20px | Card padding (medium) |
| `--space-6` | 24px | Section spacing |
| `--space-8` | 32px | Major section spacing |
| `--space-12` | 48px | Page padding (top) |

Border radii are similarly constrained:

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | 4px | Pills, status badges |
| `--radius-md` | 6px | Buttons, inputs |
| `--radius-lg` | 8px | Cards (small), nav items |
| `--radius-xl` | 10px | Cards (default) |
| `--radius-2xl` | 12px | Panels, modals |

## 1.5 The "no borders" rule

This is the most opinionated piece of the system. The default in `globals.css` is:

```css
* {
  border-color: transparent;
}
```

Borders are then **opted in** for three specific cases:

1. **Inputs** (text, select, textarea) — get a `1px solid var(--surface-4)` border so they read as enterable.
2. **Focus state** — every focusable element gets a 2px `box-shadow: 0 0 0 2px var(--accent-line)` ring on focus-visible.
3. **The recommended-card pattern** — when one card in a comparison set is the recommended choice, it gets a `1px solid var(--accent-line)` border to single it out.

For everything else — cards, sidebars, panels, list rows, modals — visual separation comes from the surface stack. A card on `--surface-0` uses `--surface-2`. A nested card inside that uses `--surface-3`. Hover states promote one step up the stack. The eye reads depth from lightness, not lines.

This is what gives Pulse its calm, modern feel. It's also the rule that's easiest to break by accident, so it's enforced as a default.

## 1.6 Motion

Five animations. Used sparingly.

| Name | Duration | Easing | Use |
|---|---|---|---|
| `pulse-dot` | 2s infinite | ease-in-out | Live agent status indicator (the green/indigo dot) |
| `shimmer` | 1.4s infinite | linear | Loading skeleton, generating content placeholder |
| `streaming-cursor` | 0.9s infinite | step-end | The "AI is writing" caret in the brief editor |
| `fade-in` | 200ms | ease-out | Page transitions, modal entrance |
| `slide-in-right` | 240ms | cubic-bezier(0.16,1,0.3,1) | Side panels, drawers |

No bounce. No spring. No "fun" interactions. Motion is functional — it tells you something is alive (pulse-dot), loading (shimmer), or arriving (fade/slide).

## 1.7 Component patterns

The system specifies three foundational components. Everything else composes from these.

### Button

Three variants × three sizes:

| Variant | Background | Text | Hover |
|---|---|---|---|
| `primary` | `--accent` | `#fff` | `--accent-glow` |
| `secondary` | `--surface-3` | `--text-1` | `--surface-4` |
| `ghost` | `transparent` | `--text-2` | `--surface-2` |

Sizes: `sm` (28px height, 11px font), `md` (32px, 13px), `lg` (40px, 14px). Always `--radius-md`. Outfit at 600 weight. No icons-only without aria-label.

### Card

The default content container. `--surface-2` background, `--radius-xl`, `--space-5` padding. No border. No shadow. Hover state (when interactive) promotes to `--surface-3`.

When cards nest inside cards, the inner cards step up: `--surface-2` → `--surface-3` → `--surface-4`.

### Input

`--surface-2` background, `1px solid --surface-4` border (the only place borders show up by default), `--radius-md`, 36px height. Focus state adds the 2px accent-line ring and removes the border to keep alignment.

### Status pill

`--text-micro` (11px, uppercase), `--radius-sm`, 2px × 8px padding. Six color variants matched to states: draft (text-2 on surface-3), in-review (warning on warning-soft), approved (success on success-soft), suggested (accent-glow on accent-soft), running (success on success-soft with pulse-dot), idle (text-3 on surface-3).

### AI banner (Pulse-specific)

A compact banner that appears at the top of a card or screen when an AI agent has done something the user should know about. `--accent-soft` background, 8px indigo dot with `pulse-dot` animation, agent name in `--accent-glow`, body in `--text-2`. This is how we mark agent provenance throughout the UI.

## 1.8 Visual reference

The complete token-by-token comparison of current PRISM vs Pulse is at `nav-approaches.html` and `design-tokens-comparison.html` in the brainstorm session.

---

# Section 2 · PRISM product UX

## 2.1 Two personas, two surfaces

PRISM has two distinct users with different needs:

- **The operator** — strategist, content lead, founder. Plans pillars, configures agents, reviews briefs, watches analytics. Spends time at a high level, makes decisions, delegates execution. Wants a *cockpit*.
- **The editor** — writer, content producer. Sits inside drafts, fights with rich-text editors, manages revisions, uploads media. Wants a *workshop*.

Today both people are dropped onto Payload's `/admin`, which is a great workshop and a poor cockpit. We split the surface:

| Surface | Path | Audience | Purpose |
|---|---|---|---|
| **Operator dashboard** | `/dashboard` | Operator | Mission control — strategy, briefs, agents, distribution, analytics |
| **Editor admin** | `/admin` | Editor | Payload's existing admin — collection CRUD, rich-text editing, media |

Both surfaces use Pulse tokens. The Payload admin gets a thin theme override so it stops looking like Payload; the operator dashboard is custom-built top to bottom.

This is a **hybrid phased** approach — we don't replace the editor experience (Payload's is genuinely good for writers); we add an operator experience on top. Phase 2, if needed, considers a custom editor surface; phase 1 doesn't.

A small "Switch to admin" link in the operator sidebar deep-links to the relevant `/admin` collection. A "Switch to dashboard" link in the admin top bar returns the user.

## 2.2 Operator shell — navigation

Left sidebar, 220px expanded, 64px collapsed. Tenant switcher at the top. Three grouped sections:

```
┌─ Acme Corp ▼ ─────────────────┐
│                               │
│  OPERATOR                     │
│  ⚡ Command          [3]      │  ← daily inbox: what needs attention
│  💡 Strategy                  │  ← pillars, voice, calendar
│  🤖 Agents                    │  ← configure & monitor agents
│                               │
│  CONTENT                      │
│  📝 Briefs           [5]      │  ← the brief queue
│  📤 Distribution              │  ← channels, schedules, sends
│                               │
│  INSIGHTS                     │
│  📈 Analytics                 │  ← performance dashboards
│                               │
│  ─────────────                │
│  ⚙️ Settings                  │
│  👤 Account                   │
└───────────────────────────────┘
```

The numbered badges show counts that demand attention: pending briefs, in-flight reviews, agent alerts.

**Why these six sections, not "Plan/Create/Distribute/Analyze":** lifecycle stages blur (a brief becomes a draft, a draft becomes scheduled). Stage-based nav forces the user to know what stage something is in before they can find it. Object-based nav (a brief is always in Briefs) is more durable. The Command screen acts as the missing "what needs my attention" view across all stages.

## 2.3 Operator screens

Eight primary screens. Each one's responsibility, layout, and key states are below.

### 2.3.1 Command

The screen the operator lands on every session. A daily digest of what changed, what needs them, and what the agents have been doing.

**Layout:** Top KPIs (4 cards: briefs pending, published 30d, subscribers, agents active), then two-column grid: Activity feed (left), Agents status (right).

**Empty state:** "No agents configured yet. Set up your first agent to start surfacing briefs." → CTA to Agents page.

**Data sources:** `content-briefs` (pending count), `posts` (published count), `subscribers` (count), agent status from a new `/api/agents/status` endpoint.

### 2.3.2 Strategy

Where the operator codifies the editorial direction the agents pull from.

**Layout:** Three cards in a row.
- **Content pillars** — list of pillars with target percentages (e.g. "AI infrastructure 42%"). Editable inline. Drives what topics the brief agent generates.
- **Voice & tone** — a tag-set of traits (Calm, Specific, Technical, No hype). Editable. Drives how briefs and content suggestions are phrased.
- **Calendar** — mini month view showing published, scheduled, in-flight. Click a day to see what's there.

Below the cards, a longer-form **brand statement** rich-text field.

**Why a single page:** these three things change together. Editing the voice without rebalancing pillars is rare. One screen keeps the strategy coherent.

### 2.3.3 Agents

Configure and monitor the workers that generate briefs, research, analyze, and distribute.

**Layout:** Grid of agent cards (2 columns). Each card shows icon, name, description, status pill (running/idle), three stats (relevant to that agent), and a row of actions (Configure, Run now).

**The four core agents in v1:**
1. **Brief writer** — generates briefs from strategy + recent activity
2. **Research agent** — pulls sources for briefs
3. **Analytics agent** — surfaces patterns in published-content performance
4. **Distribution agent** — schedules and ships approved content

**Configure modal** for each agent: prompt template, trigger (cron / event / manual), output target collection, model choice (Claude Sonnet / Opus / Haiku), max-tokens, temperature.

This is also where future agents register. The agent grid scales — `+ New agent` opens templates.

### 2.3.4 Briefs

The queue. Where the operator decides what gets written.

**Layout:** Filter chips on top (All / Suggested / Drafts / In review / Approved), then a table.

**Table columns:** Title (with subtitle showing word count + keywords), Status pill, Author (or agent name with `agent-tag`), Last updated, Actions menu.

**Brief origins:** human-created, agent-suggested. Agent-suggested briefs show the brief agent's name in the Author column with the indigo `agent-tag` chip. They start in `suggested` status — the operator approves to promote to draft, edit to draft, or reject to dismiss.

**Empty state:** "No briefs yet. Configure the brief agent to start receiving suggestions, or create your first manually."

### 2.3.5 Brief detail (split editor)

The most important screen. Where the operator reviews / edits / approves a brief before it becomes content.

**Layout:** Split editor — main canvas left (~70%), context sidebar right (320px fixed).

**Main canvas:**
- **AI banner** at top if the brief is agent-generated, naming the agent and explaining the trigger ("Suggested 2 minutes ago based on your strategy pillar 'AI infrastructure'")
- Title (editable Outfit-display sized)
- Subtitle (type, target word count, audience)
- Editable sections: Topic, Target audience, Key points, Keywords (chip input)

**Context sidebar:**
- **Status** — stage pill, created by, confidence (if agent-generated)
- **Strategy fit** — which pillar, audience, voice profile this brief maps to
- **Source signals** — for agent-generated briefs, the references that influenced it (4 referenced posts, 1 saved doc, trend score)

**Actions in topbar:** Reject (returns to suggested or deletes), Save draft, Approve & assign (promotes the brief to a draft in the relevant content collection — Posts, Newsletters, etc. — and assigns it to a human writer). A future "writer agent" that drafts content from approved briefs is intentionally out of scope for v1; approval always hands off to a human in `/admin`.

**State after approval:** the brief becomes a draft in the relevant content collection (Posts, Newsletters, etc.). The operator's job ends; the editor's begins (in `/admin`).

### 2.3.6 Distribution

Where approved content actually ships.

**Layout:** Two main tabs: **Channels** and **Schedule**.

**Channels:** list of configured outputs (newsletter mailing list, RSS, social syndication, webhook). Each channel: name, type, last send, subscriber count, status.

**Schedule:** calendar view of upcoming sends. Click a date to see what's queued. Agent-scheduled items are marked with the indigo dot.

**Add channel modal:** type selector (Email · RSS · Webhook · Social), config fields specific to type, test send.

### 2.3.7 Analytics

Performance, not vanity. What's working, what isn't, what to write more of.

**Layout:** Three sections.
- **Top row** — 4 KPIs (subscribers, opens, click-through, content velocity).
- **Middle** — line chart of subscribers over time + bar chart of post performance (last 30 days).
- **Bottom** — table of content sorted by engagement, with click-through to the post in `/admin`.

**Filter bar:** time range (7d / 30d / 90d / custom), pillar filter, content type filter.

**Insight callouts** — when the analytics agent finds something noteworthy, it surfaces as an inline callout: "Posts under 'Engineering practice' get 2.3× the click-through. Consider rebalancing pillars." → CTA links to Strategy.

### 2.3.8 Settings

Tenant config, billing, integrations, API keys, team members. Pedestrian but necessary.

**Layout:** Standard left-rail sub-nav within the page (since Settings has many subsections), main content right.

**Subsections:** General, Members, Billing, Integrations, API keys, Webhooks, Domains, Audit log.

The audit log surfaces events from the `audit-events` collection — who changed what, when. Operator-only.

## 2.4 Editor admin — themed Payload

The `/admin` route stays Payload's default UI, with a Pulse theme override. Specific changes:

1. **Custom CSS** in `apps/cms/src/app/(payload)/custom.css` overrides Payload's CSS variables to point at Pulse tokens.
2. **Custom logo** in the top-left replaces Payload's mark with PRISM's.
3. **Top-bar augmentation** — a "← Back to dashboard" link appears in the top-right, deep-linking to the operator dashboard.
4. **Rich-text editor** — minor adjustments so the toolbar reads in Pulse colors and the editor surface uses `--surface-2`.

We do **not** rebuild Payload's admin. It's hundreds of well-tuned components. We re-skin and link.

## 2.5 Marketing site

The marketing site already exists with the placeholder Pulse theme (`apps/marketing/src/lib/pulse.ts`). It updates to use real Pulse tokens — same surface stack, same accent, same fonts. The structural design of the marketing site doesn't change in this work; only the tokens.

Files that update:
- `apps/marketing/src/lib/pulse.ts` — token values
- `apps/marketing/src/app/globals.css` — CSS variables, font-faces
- `apps/marketing/src/app/layout.tsx` — font imports (Outfit + Inter + JetBrains Mono replace Geist)
- All marketing components inherit from the tokens — no per-component edits needed

## 2.6 File structure for shared tokens

To make Pulse reusable across PRISM, Parallax, and Pylon, the tokens live in a shared package:

```
packages/
  pulse/                      # NEW
    src/
      tokens.css              # CSS variables — the source of truth
      tokens.ts               # TypeScript exports of the same values
      fonts.ts                # next/font setup (Outfit, Inter, JetBrains Mono)
      reset.css               # The "no borders" reset + base styles
      animations.css          # The five motion keyframes
    package.json
    README.md                 # Usage in any Praxiom app
```

Each Praxiom app imports from `@praxiom/pulse`:

```ts
// apps/marketing/src/app/layout.tsx
import '@praxiom/pulse/tokens.css';
import '@praxiom/pulse/reset.css';
import '@praxiom/pulse/animations.css';
import { fonts } from '@praxiom/pulse/fonts';
```

When Parallax starts, it pnpm-installs `@praxiom/pulse` and gets the same look free.

The current `apps/marketing/src/lib/pulse.ts` migrates into this package and is then deleted from the marketing app.

## 2.7 Implementation order

Build in this sequence so each step delivers something working end-to-end:

1. **`packages/pulse`** — tokens, fonts, reset, animations. The foundation.
2. **Marketing migration** — point marketing at the new package, ship the new tokens. Visible win.
3. **Operator shell skeleton** — `/dashboard` route group, App Router layout with sidebar + topbar, empty page stubs for the eight screens. Navigates correctly, looks right, no data.
4. **Command screen** — first real screen, ties the shell together with live data from existing collections.
5. **Briefs index + detail** — the highest-leverage operator workflow. Talks to the existing `content-briefs` collection.
6. **Strategy** — pillars + voice + calendar. New collection (`strategy`) added to Payload.
7. **Agents** — configure & status pages. Reads from a new `agents` collection. The four built-in agents get seeded.
8. **Distribution** — channels + schedule. Reads from `distributions` (already exists).
9. **Analytics** — talks to `content-performance` (already exists). Last because it's read-only.
10. **Settings** — pedestrian but completes the surface.
11. **Payload admin theming** — `custom.css` override, deep-link in top bar.

Each step is a separate plan + implementation cycle. This spec covers all of them; the implementation plan that follows decomposes them.

## 2.8 What we're explicitly *not* doing

YAGNI'd from this redesign:

- **Custom rich-text editor.** Payload's Lexical-based editor stays. Building one is a year of work.
- **Multi-language UI.** Single locale (en) at launch.
- **Real-time collaboration.** No CRDTs, no presence indicators. Briefs are owned by one author at a time.
- **Mobile UI.** Operator shell is desktop-only at launch. Mobile gets a "use desktop" message. The marketing site stays responsive.
- **Theme switcher in v1.** Light theme is wired but not exposed as a toggle.
- **Custom dashboard widgets.** The Command screen is a fixed layout. No drag-and-drop tiles.

Each of these is a defensible follow-up, but none should block shipping the redesign.

---

## Open questions for sign-off

1. **Pulse package name.** I've used `@praxiom/pulse` throughout. Is that the org-scoped package name we want, or `@prism/pulse`? (My recommendation: `@praxiom/pulse` — it'll be reused outside PRISM.)
2. **Built-in agents in v1.** I've specified four (Brief writer, Research, Analytics, Distribution). Confirm the set, or adjust.
3. **The "Strategy" collection.** This is new. Single document per tenant (pillars, voice, brand statement, calendar settings) or multiple (one per pillar)? My recommendation: single document, simpler.
4. **Settings → Audit log.** The `audit-events` collection exists. Should the audit log be operator-only (current spec) or also visible to editors? My recommendation: operator-only.

---

## Appendix · Visual references

Three live mockups exist for this spec:

- `design-tokens-comparison.html` — current PRISM tokens vs Pulse spec, side by side
- `nav-approaches.html` — three nav structure approaches with the recommended option deep-dive
- `screen-library.html` — Briefs index, Brief detail, Agents, Strategy fully rendered

These aren't part of the deliverable but should be reviewed alongside the spec.
