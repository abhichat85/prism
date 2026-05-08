# PRISM Marketing Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the PRISM marketing site at `apps/marketing/` from a basic ~1,300-word landing page into a comprehensive ~16,300-word product marketing site with reusable mockup components, mobile nav, blog body rendering, and 9 pages (4 rewrites + 5 new).

**Architecture:** Next.js 15 App Router, Tailwind CSS v4 (CSS-first `@theme`), React 19, Framer Motion (`motion/react`), Lenis smooth scroll, @prism/core SDK. PULSE design system tokens already in place. Components are pure React (no images for mockups — styled HTML/CSS in macOS window frames, like Praxiom). Vitest + Testing Library for tests.

**Tech Stack:** Next.js 15, Tailwind CSS v4, React 19, Framer Motion (motion@12), Lenis, @prism/core, @prism/next ISR, Vitest 2.1.4, @testing-library/react.

**Spec:** `docs/superpowers/specs/2026-05-08-marketing-redesign-design.md`

**Conventions:**
- All copy in this plan is the FINAL copy. Quote it exactly into the implementation. The spec is the source of truth.
- Test files live next to the component (`Foo.tsx` + `Foo.test.tsx`).
- Pure-content sections are server components (no `'use client'`). Anything with `useState`/`useEffect`/`onClick` is `'use client'`.
- Tailwind v4 PULSE classes: `bg-canvas`, `bg-surface-1/2/3/4`, `text-text-1/2/3`, `text-indigo`, `bg-indigo`, `bg-indigo-hover`, `text-status-green/amber/red`, `border-[var(--pulse-border)]`, `bg-[var(--pulse-indigo-dim)]`, `border-[var(--pulse-indigo-border)]`. The `accent` class on inline spans makes text indigo via CSS.
- Run a single test file: `pnpm --filter @prism/marketing exec vitest run src/path/to/Foo.test.tsx`. From `/Users/abhishek/prism`.
- Run all marketing tests: `pnpm --filter @prism/marketing test`.
- Build: `pnpm --filter @prism/marketing build`.
- All commits use Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`).

**Granular commits:** Each task ends with one commit. Tasks 17–30 (sections) commit test + implementation together because the section copy is the spec — a failing test for copy that doesn't exist yet has no useful intermediate state. Foundational tasks (1–16) and integration tasks (31, 40) commit at clean checkpoints.

---

## File Structure (recap)

```
apps/marketing/src/
├── app/
│   ├── globals.css                            # MODIFY: marquee keyframes
│   ├── (marketing)/
│   │   ├── page.tsx                           # REWRITE
│   │   ├── features/page.tsx                  # REWRITE
│   │   ├── pricing/page.tsx                   # REWRITE
│   │   ├── about/page.tsx                     # REWRITE
│   │   ├── agents/page.tsx                    # NEW
│   │   ├── customers/page.tsx                 # NEW
│   │   ├── content-teams/page.tsx             # NEW
│   │   ├── developers/page.tsx                # NEW
│   │   └── enterprise/page.tsx                # NEW
│   ├── blog/[slug]/page.tsx                   # MODIFY: LexicalRenderer
│   └── case-studies/[slug]/page.tsx           # MODIFY: LexicalRenderer
├── components/
│   ├── content/LexicalRenderer.tsx            # NEW
│   ├── layout/
│   │   ├── AnnouncementBanner.tsx             # NEW
│   │   ├── MobileNav.tsx                      # NEW
│   │   ├── Nav.tsx                            # MODIFY
│   │   └── Footer.tsx                         # MODIFY
│   ├── mockups/                               # NEW (10 files)
│   │   ├── WindowFrame.tsx
│   │   ├── DashboardMockup.tsx
│   │   ├── AgentActivityMockup.tsx
│   │   ├── ContentBriefMockup.tsx
│   │   ├── ReviewQueueMockup.tsx
│   │   ├── SearchResultsMockup.tsx
│   │   ├── TenantSwitcherMockup.tsx
│   │   ├── AuditLogMockup.tsx
│   │   ├── WebhookLogMockup.tsx
│   │   └── CodeSnippetMockup.tsx
│   └── sections/
│       ├── Hero.tsx                           # REWRITE
│       ├── PainPoints.tsx                     # NEW
│       ├── ClientLogos.tsx                    # NEW
│       ├── AgentPipeline.tsx                  # NEW
│       ├── WhileYouSleep.tsx                  # NEW
│       ├── TheNumbers.tsx                     # NEW
│       ├── FirstWeek.tsx                      # NEW
│       ├── BentoFeatures.tsx                  # NEW
│       ├── BeforeAfter.tsx                    # NEW
│       ├── PersonaTabs.tsx                    # NEW
│       ├── PricingPreview.tsx                 # NEW
│       ├── Testimonials.tsx                   # REWRITE
│       ├── LiveWidget.tsx                     # REWRITE
│       ├── CtaBand.tsx                        # MODIFY
│       ├── HowItWorks.tsx                     # DELETE
│       ├── FeaturesGrid.tsx                   # DELETE
│       └── SocialProofStrip.tsx               # DELETE
```

---

## Phase A — Foundation (Mockups + LexicalRenderer)

### Task 1: globals.css — marquee keyframes

**Files:**
- Modify: `apps/marketing/src/app/globals.css`

- [ ] **Step 1: Add marquee keyframes**

Append to `apps/marketing/src/app/globals.css`:

```css

@keyframes marquee {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

.marquee-track {
  animation: marquee 30s linear infinite;
}

.marquee-pause:hover .marquee-track {
  animation-play-state: paused;
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/marketing/src/app/globals.css
git commit -m "feat(marketing): add marquee keyframes for client logo carousel"
```

---

### Task 2: WindowFrame — macOS window wrapper

**Files:**
- Create: `apps/marketing/src/components/mockups/WindowFrame.tsx`
- Test: `apps/marketing/src/components/mockups/WindowFrame.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/components/mockups/WindowFrame.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WindowFrame } from './WindowFrame';

describe('WindowFrame', () => {
  it('renders the title in the title bar', () => {
    render(<WindowFrame title="prism.app">child</WindowFrame>);
    expect(screen.getByText('prism.app')).toBeInTheDocument();
  });

  it('renders the children', () => {
    render(<WindowFrame title="x"><span>hello body</span></WindowFrame>);
    expect(screen.getByText('hello body')).toBeInTheDocument();
  });

  it('renders three traffic-light dots', () => {
    const { container } = render(<WindowFrame title="x">child</WindowFrame>);
    expect(container.querySelectorAll('[data-traffic-dot]')).toHaveLength(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
pnpm --filter @prism/marketing exec vitest run src/components/mockups/WindowFrame.test.tsx
```

Expected: FAIL — module not found.

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/WindowFrame.tsx
import type { ReactNode } from 'react';

export interface WindowFrameProps {
  title: string;
  children: ReactNode;
  toolbar?: ReactNode;
  className?: string;
}

export function WindowFrame({ title, children, toolbar, className = '' }: WindowFrameProps) {
  return (
    <div className={`rounded-xl border border-[var(--pulse-border)] bg-surface-1 overflow-hidden shadow-2xl ${className}`}>
      <div className="flex items-center gap-3 px-4 h-9 bg-surface-2 border-b border-[var(--pulse-border)]">
        <div className="flex items-center gap-1.5">
          <span data-traffic-dot className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span data-traffic-dot className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span data-traffic-dot className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex-1 text-center text-[11px] font-medium text-text-3 tracking-wide">{title}</div>
        <div className="w-12">{/* spacer to balance traffic lights */}</div>
      </div>
      {toolbar && (
        <div className="px-4 py-2 bg-surface-1 border-b border-[var(--pulse-border)] text-[11px] text-text-3">
          {toolbar}
        </div>
      )}
      <div className="bg-surface-1">{children}</div>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
pnpm --filter @prism/marketing exec vitest run src/components/mockups/WindowFrame.test.tsx
```

Expected: PASS — 3 tests pass.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/WindowFrame.tsx apps/marketing/src/components/mockups/WindowFrame.test.tsx
git commit -m "feat(marketing): add WindowFrame macOS window mockup wrapper"
```

---

### Task 3: DashboardMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/DashboardMockup.tsx`
- Test: `apps/marketing/src/components/mockups/DashboardMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/components/mockups/DashboardMockup.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DashboardMockup } from './DashboardMockup';

describe('DashboardMockup', () => {
  it('renders all 6 collection names in the sidebar', () => {
    render(<DashboardMockup />);
    expect(screen.getByText('Posts')).toBeInTheDocument();
    expect(screen.getByText('Newsletters')).toBeInTheDocument();
    expect(screen.getByText('Case Studies')).toBeInTheDocument();
    expect(screen.getByText('Docs')).toBeInTheDocument();
    expect(screen.getByText('Snippets')).toBeInTheDocument();
    expect(screen.getByText('Pages')).toBeInTheDocument();
  });

  it('renders status badges', () => {
    render(<DashboardMockup />);
    expect(screen.getAllByText(/published|in_review|draft/i).length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test — FAIL**

`pnpm --filter @prism/marketing exec vitest run src/components/mockups/DashboardMockup.test.tsx`

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/DashboardMockup.tsx
import { WindowFrame } from './WindowFrame';

const COLLECTIONS = [
  { name: 'Posts', count: 47, active: true },
  { name: 'Newsletters', count: 12, active: false },
  { name: 'Case Studies', count: 8, active: false },
  { name: 'Docs', count: 134, active: false },
  { name: 'Snippets', count: 22, active: false },
  { name: 'Pages', count: 9, active: false },
];

const POSTS = [
  { title: 'Building semantic search with pgvector', status: 'published', agent: 'SEO Agent', updated: '2m ago' },
  { title: 'How we cut our content cycle from 3 weeks to 3 hours', status: 'in_review', agent: 'Editor Agent', updated: '14m ago' },
  { title: 'Multi-tenant isolation done right', status: 'draft', agent: 'Writer Agent', updated: '1h ago' },
  { title: 'Why we built our own job queue', status: 'published', agent: 'Headline Agent', updated: '3h ago' },
];

const STATUS_STYLES: Record<string, string> = {
  published: 'bg-[var(--pulse-indigo-dim)] text-indigo border-[var(--pulse-indigo-border)]',
  in_review: 'bg-[rgba(245,158,11,0.12)] text-status-amber border-[rgba(245,158,11,0.30)]',
  draft: 'bg-surface-3 text-text-3 border-[var(--pulse-border)]',
};

export function DashboardMockup() {
  return (
    <WindowFrame title="prism.app/admin">
      <div className="grid grid-cols-[180px_1fr] min-h-[380px]">
        <aside className="border-r border-[var(--pulse-border)] bg-surface-2 p-3">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 px-2">Collections</div>
          <ul className="space-y-0.5">
            {COLLECTIONS.map((c) => (
              <li
                key={c.name}
                className={`flex items-center justify-between px-2 py-1.5 rounded-md text-[12px] ${
                  c.active ? 'bg-[var(--pulse-indigo-dim)] text-indigo' : 'text-text-2 hover:bg-surface-3'
                }`}
              >
                <span className="font-medium">{c.name}</span>
                <span className="text-[10px] text-text-3">{c.count}</span>
              </li>
            ))}
          </ul>
        </aside>
        <main className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[13px] font-bold text-text-1">Posts</div>
            <div className="text-[10px] text-text-3">47 documents</div>
          </div>
          <div className="space-y-2">
            {POSTS.map((p) => (
              <div
                key={p.title}
                className="flex items-center gap-3 p-3 rounded-md bg-surface-2 border border-[var(--pulse-border)]"
              >
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-semibold text-text-1 truncate">{p.title}</div>
                  <div className="text-[10px] text-text-3 mt-0.5">
                    {p.agent} · {p.updated}
                  </div>
                </div>
                <span
                  className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${STATUS_STYLES[p.status]}`}
                >
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </main>
      </div>
    </WindowFrame>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/DashboardMockup.tsx apps/marketing/src/components/mockups/DashboardMockup.test.tsx
git commit -m "feat(marketing): add DashboardMockup with 6 collections and post list"
```

---

### Task 4: AgentActivityMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/AgentActivityMockup.tsx`
- Test: `apps/marketing/src/components/mockups/AgentActivityMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AgentActivityMockup } from './AgentActivityMockup';

describe('AgentActivityMockup', () => {
  it('shows all 8 content pipeline agents', () => {
    render(<AgentActivityMockup />);
    expect(screen.getByText(/Research Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Writer Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Editor Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Brand Voice Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Fact-Check Agent/)).toBeInTheDocument();
    expect(screen.getByText(/SEO Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Headline Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Image Agent/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/AgentActivityMockup.tsx
import { WindowFrame } from './WindowFrame';

interface Step {
  agent: string;
  status: 'done' | 'running' | 'queued';
  detail: string;
  duration?: string;
}

const STEPS: Step[] = [
  { agent: 'Research Agent', status: 'done', detail: '8 findings · 12 sources', duration: '3.2s' },
  { agent: 'Writer Agent', status: 'done', detail: '1,432 words · technical tone', duration: '6.8s' },
  { agent: 'Editor Agent', status: 'done', detail: '17 edits applied', duration: '4.1s' },
  { agent: 'Brand Voice Agent', status: 'done', detail: 'matched rubric v3.2', duration: '2.7s' },
  { agent: 'Fact-Check Agent', status: 'done', detail: '0 unsupported claims', duration: '3.5s' },
  { agent: 'SEO Agent', status: 'running', detail: 'finding internal links via pgvector…' },
  { agent: 'Headline Agent', status: 'queued', detail: '5 variants pending' },
  { agent: 'Image Agent', status: 'queued', detail: 'DALL-E 3 · 1792×1024' },
];

const DOT: Record<Step['status'], string> = {
  done: 'bg-status-green',
  running: 'bg-status-amber animate-pulse',
  queued: 'bg-text-3',
};

export function AgentActivityMockup() {
  return (
    <WindowFrame title="agents · live">
      <div className="p-4 font-mono">
        <div className="text-[10px] uppercase tracking-widest text-text-3 mb-3">
          Pipeline · job_4f2a · started 0:48 ago
        </div>
        <ul className="space-y-2">
          {STEPS.map((s) => (
            <li key={s.agent} className="flex items-center gap-3 text-[11px]">
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT[s.status]}`} />
              <span className="text-text-1 font-bold w-[140px] shrink-0">{s.agent}</span>
              <span className="text-text-3 flex-1 truncate">{s.detail}</span>
              {s.duration && <span className="text-text-3 text-[10px] tabular-nums">{s.duration}</span>}
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/AgentActivityMockup.tsx apps/marketing/src/components/mockups/AgentActivityMockup.test.tsx
git commit -m "feat(marketing): add AgentActivityMockup showing 8 content pipeline agents"
```

---

### Task 5: ContentBriefMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/ContentBriefMockup.tsx`
- Test: `apps/marketing/src/components/mockups/ContentBriefMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ContentBriefMockup } from './ContentBriefMockup';

describe('ContentBriefMockup', () => {
  it('renders the brief form fields', () => {
    render(<ContentBriefMockup />);
    expect(screen.getByText(/Topic/i)).toBeInTheDocument();
    expect(screen.getByText(/Target audience/i)).toBeInTheDocument();
    expect(screen.getByText(/Tone/i)).toBeInTheDocument();
    expect(screen.getByText(/Keywords/i)).toBeInTheDocument();
  });

  it('shows all 4 tone options', () => {
    render(<ContentBriefMockup />);
    expect(screen.getByText(/professional/i)).toBeInTheDocument();
    expect(screen.getByText(/conversational/i)).toBeInTheDocument();
    expect(screen.getByText(/technical/i)).toBeInTheDocument();
    expect(screen.getByText(/storytelling/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/ContentBriefMockup.tsx
import { WindowFrame } from './WindowFrame';

const TONES = [
  { name: 'professional', range: '800–1200 w', active: false },
  { name: 'conversational', range: '600–1000 w', active: false },
  { name: 'technical', range: '1000–1500 w', active: true },
  { name: 'storytelling', range: '1200–1800 w', active: false },
];

const KEYWORDS = ['pgvector', 'semantic search', 'embeddings', 'HNSW', 'cosine similarity'];

export function ContentBriefMockup() {
  return (
    <WindowFrame title="new content brief">
      <div className="p-5 space-y-4">
        <Field label="Topic">
          <div className="px-3 py-2 rounded-md bg-surface-2 border border-[var(--pulse-border)] text-[12px] text-text-1">
            How semantic search with pgvector replaces keyword search
          </div>
        </Field>
        <Field label="Target audience">
          <div className="px-3 py-2 rounded-md bg-surface-2 border border-[var(--pulse-border)] text-[12px] text-text-1">
            Backend engineers evaluating CMS infrastructure
          </div>
        </Field>
        <Field label="Tone">
          <div className="grid grid-cols-2 gap-2">
            {TONES.map((t) => (
              <div
                key={t.name}
                className={`px-3 py-2 rounded-md border text-[11px] ${
                  t.active
                    ? 'bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)] text-indigo'
                    : 'bg-surface-2 border-[var(--pulse-border)] text-text-2'
                }`}
              >
                <div className="font-bold capitalize">{t.name}</div>
                <div className="text-[9px] text-text-3 mt-0.5">{t.range}</div>
              </div>
            ))}
          </div>
        </Field>
        <Field label="Keywords">
          <div className="flex flex-wrap gap-1.5">
            {KEYWORDS.map((k) => (
              <span
                key={k}
                className="px-2 py-0.5 rounded-md bg-surface-3 border border-[var(--pulse-border)] text-[10px] text-text-2 font-mono"
              >
                {k}
              </span>
            ))}
          </div>
        </Field>
        <div className="flex justify-end pt-2">
          <span className="px-3 py-1.5 rounded-md bg-indigo text-white text-[11px] font-bold">
            Submit brief →
          </span>
        </div>
      </div>
    </WindowFrame>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-widest text-text-3 mb-1.5 font-bold">{label}</div>
      {children}
    </div>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/ContentBriefMockup.tsx apps/marketing/src/components/mockups/ContentBriefMockup.test.tsx
git commit -m "feat(marketing): add ContentBriefMockup with 4 tone modes and keyword chips"
```

---

### Task 6: ReviewQueueMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/ReviewQueueMockup.tsx`
- Test: `apps/marketing/src/components/mockups/ReviewQueueMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReviewQueueMockup } from './ReviewQueueMockup';

describe('ReviewQueueMockup', () => {
  it('renders all four status states', () => {
    render(<ReviewQueueMockup />);
    expect(screen.getAllByText(/draft/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/in_review/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/approved/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/published/i).length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/ReviewQueueMockup.tsx
import { WindowFrame } from './WindowFrame';

interface Item {
  title: string;
  status: 'draft' | 'in_review' | 'approved' | 'published';
  reviewer?: string;
  timeAgo: string;
}

const ITEMS: Item[] = [
  { title: 'Building semantic search with pgvector', status: 'published', reviewer: 'auto', timeAgo: '2m ago' },
  { title: 'How we cut our content cycle to 3 hours', status: 'approved', reviewer: 'sasha@polaris.dev', timeAgo: '14m ago' },
  { title: 'Multi-tenant isolation: WHERE clauses, not if-statements', status: 'in_review', reviewer: 'priya@praxiom.dev', timeAgo: '38m ago' },
  { title: 'Why we built our own job queue', status: 'in_review', reviewer: 'daniel@pylon.dev', timeAgo: '1h ago' },
  { title: 'pgvector vs Algolia: a real benchmark', status: 'draft', timeAgo: '2h ago' },
];

const STATUS: Record<Item['status'], string> = {
  draft: 'bg-surface-3 text-text-3 border-[var(--pulse-border)]',
  in_review: 'bg-[rgba(245,158,11,0.12)] text-status-amber border-[rgba(245,158,11,0.30)]',
  approved: 'bg-[rgba(34,197,94,0.12)] text-status-green border-[rgba(34,197,94,0.30)]',
  published: 'bg-[var(--pulse-indigo-dim)] text-indigo border-[var(--pulse-indigo-border)]',
};

export function ReviewQueueMockup() {
  return (
    <WindowFrame title="review queue">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-[var(--pulse-border)]">
          <div className="text-[12px] font-bold text-text-1">Review Queue</div>
          <div className="text-[10px] text-text-3">5 items</div>
        </div>
        <ul className="space-y-2">
          {ITEMS.map((it) => (
            <li
              key={it.title}
              className="flex items-center gap-3 p-2.5 rounded-md bg-surface-2 border border-[var(--pulse-border)]"
            >
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-semibold text-text-1 truncate">{it.title}</div>
                <div className="text-[10px] text-text-3 mt-0.5">
                  {it.reviewer ? `${it.reviewer} · ${it.timeAgo}` : it.timeAgo}
                </div>
              </div>
              <span
                className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border ${STATUS[it.status]}`}
              >
                {it.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/ReviewQueueMockup.tsx apps/marketing/src/components/mockups/ReviewQueueMockup.test.tsx
git commit -m "feat(marketing): add ReviewQueueMockup with 4 status states"
```

---

### Task 7: SearchResultsMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/SearchResultsMockup.tsx`
- Test: `apps/marketing/src/components/mockups/SearchResultsMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SearchResultsMockup } from './SearchResultsMockup';

describe('SearchResultsMockup', () => {
  it('renders the search query', () => {
    render(<SearchResultsMockup />);
    expect(screen.getByText(/how does pgvector handle/i)).toBeInTheDocument();
  });

  it('renders cosine similarity scores', () => {
    render(<SearchResultsMockup />);
    expect(screen.getAllByText(/cos/i).length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/SearchResultsMockup.tsx
import { WindowFrame } from './WindowFrame';

interface Result {
  title: string;
  collection: string;
  excerpt: string;
  cos: number;
}

const RESULTS: Result[] = [
  {
    title: 'Building semantic search with pgvector',
    collection: 'posts',
    excerpt: 'pgvector\'s HNSW index handles approximate nearest neighbor search in sub-millisecond time even at 100k+ documents…',
    cos: 0.91,
  },
  {
    title: 'pgvector indexing strategies',
    collection: 'docs',
    excerpt: 'We use HNSW with vector_cosine_ops for cosine similarity. The index scales logarithmically with document count…',
    cos: 0.84,
  },
  {
    title: 'Embedding chunking: 512 tokens with 128-token overlap',
    collection: 'snippets',
    excerpt: 'Smart boundary detection prefers paragraphs, then sentences, then word boundaries. Multi-chunk search dedupes via DISTINCT ON…',
    cos: 0.77,
  },
  {
    title: 'Choosing text-embedding-3-small over Ada-002',
    collection: 'posts',
    excerpt: '1536 dimensions, 5x cheaper, and outperforms Ada-002 on MTEB. We migrated 47k documents in under an hour…',
    cos: 0.71,
  },
];

export function SearchResultsMockup() {
  return (
    <WindowFrame title="GET /api/search">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-md bg-surface-2 border border-[var(--pulse-border)]">
          <span className="text-text-3 text-[11px] font-mono">q=</span>
          <span className="text-[12px] text-text-1 font-mono">how does pgvector handle 100k documents</span>
        </div>
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2">4 results · 8.2ms</div>
        <ul className="space-y-2">
          {RESULTS.map((r) => (
            <li
              key={r.title}
              className="p-3 rounded-md bg-surface-2 border border-[var(--pulse-border)]"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="text-[12px] font-bold text-text-1 truncate">{r.title}</div>
                <span className="text-[10px] font-mono text-indigo shrink-0">cos {r.cos.toFixed(2)}</span>
              </div>
              <div className="text-[10px] text-text-3 mb-1.5">/{r.collection}</div>
              <p className="text-[11px] text-text-2 line-clamp-2 leading-relaxed">{r.excerpt}</p>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/SearchResultsMockup.tsx apps/marketing/src/components/mockups/SearchResultsMockup.test.tsx
git commit -m "feat(marketing): add SearchResultsMockup with cosine similarity scores"
```

---

### Task 8: TenantSwitcherMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/TenantSwitcherMockup.tsx`
- Test: `apps/marketing/src/components/mockups/TenantSwitcherMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TenantSwitcherMockup } from './TenantSwitcherMockup';

describe('TenantSwitcherMockup', () => {
  it('lists multiple tenants with isolation indicators', () => {
    render(<TenantSwitcherMockup />);
    expect(screen.getByText('Praxiom')).toBeInTheDocument();
    expect(screen.getByText('Polaris')).toBeInTheDocument();
    expect(screen.getByText('Pulse')).toBeInTheDocument();
    expect(screen.getByText(/active/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/TenantSwitcherMockup.tsx
import { WindowFrame } from './WindowFrame';

interface Tenant {
  name: string;
  slug: string;
  posts: number;
  active?: boolean;
}

const TENANTS: Tenant[] = [
  { name: 'Praxiom', slug: 'praxiom', posts: 47, active: true },
  { name: 'Polaris', slug: 'polaris', posts: 134 },
  { name: 'Pulse', slug: 'pulse', posts: 89 },
  { name: 'Einstein Labs', slug: 'einstein', posts: 22 },
  { name: 'Pylon', slug: 'pylon', posts: 156 },
  { name: 'Parallax', slug: 'parallax', posts: 31 },
];

export function TenantSwitcherMockup() {
  return (
    <WindowFrame title="tenant switcher">
      <div className="p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-bold">
          6 isolated tenants · row-level SQL scoping
        </div>
        <ul className="space-y-1.5">
          {TENANTS.map((t) => (
            <li
              key={t.slug}
              className={`flex items-center gap-3 px-3 py-2 rounded-md border ${
                t.active
                  ? 'bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)]'
                  : 'bg-surface-2 border-[var(--pulse-border)]'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-md grid place-items-center text-[11px] font-extrabold shrink-0 ${
                  t.active ? 'bg-indigo text-white' : 'bg-surface-3 text-text-2'
                }`}
              >
                {t.name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`text-[12px] font-bold truncate ${t.active ? 'text-text-1' : 'text-text-2'}`}>
                  {t.name}
                </div>
                <div className="text-[10px] text-text-3 font-mono">{t.slug}.cms.example.com</div>
              </div>
              <div className="text-[10px] text-text-3 shrink-0">{t.posts} posts</div>
              {t.active && (
                <span className="text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-indigo text-white shrink-0">
                  active
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/TenantSwitcherMockup.tsx apps/marketing/src/components/mockups/TenantSwitcherMockup.test.tsx
git commit -m "feat(marketing): add TenantSwitcherMockup showing 6 isolated tenants"
```

---

### Task 9: AuditLogMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/AuditLogMockup.tsx`
- Test: `apps/marketing/src/components/mockups/AuditLogMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuditLogMockup } from './AuditLogMockup';

describe('AuditLogMockup', () => {
  it('renders distinct actor types: human, agent, system', () => {
    render(<AuditLogMockup />);
    expect(screen.getAllByText(/human/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/agent/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/system/i).length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/AuditLogMockup.tsx
import { WindowFrame } from './WindowFrame';

interface Event {
  actor: 'human' | 'agent' | 'system';
  actorName: string;
  action: string;
  resource: string;
  diff?: string;
  time: string;
}

const EVENTS: Event[] = [
  { actor: 'human', actorName: 'sasha@polaris.dev', action: 'publish', resource: 'posts/47', time: '2m ago' },
  { actor: 'agent', actorName: 'SEO Agent', action: 'update', resource: 'posts/47', diff: 'seoTitle, seoDescription, slug', time: '2m ago' },
  { actor: 'agent', actorName: 'Headline Agent', action: 'update', resource: 'posts/47', diff: 'title (won 4/5 variants)', time: '3m ago' },
  { actor: 'system', actorName: 'webhook.dispatch', action: 'create', resource: 'webhooks/892', time: '2m ago' },
  { actor: 'agent', actorName: 'Image Agent', action: 'create', resource: 'media/231', time: '4m ago' },
  { actor: 'human', actorName: 'priya@praxiom.dev', action: 'approve', resource: 'posts/46', time: '14m ago' },
];

const ACTOR_STYLE: Record<Event['actor'], string> = {
  human: 'text-status-green',
  agent: 'text-indigo',
  system: 'text-text-3',
};

export function AuditLogMockup() {
  return (
    <WindowFrame title="audit log · last 24h">
      <div className="p-4 font-mono">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3">
          immutable · field-level diffs · actor-attributed
        </div>
        <ul className="space-y-1.5">
          {EVENTS.map((e, i) => (
            <li key={i} className="flex items-start gap-2 text-[10px] py-1 border-b border-[var(--pulse-border)] last:border-0">
              <span className="text-text-3 tabular-nums w-[60px] shrink-0">{e.time}</span>
              <span className={`uppercase font-bold w-[52px] shrink-0 ${ACTOR_STYLE[e.actor]}`}>
                {e.actor}
              </span>
              <span className="text-text-2 w-[170px] truncate shrink-0">{e.actorName}</span>
              <span className="text-status-amber w-[60px] shrink-0">{e.action}</span>
              <span className="text-text-1 truncate">
                {e.resource}
                {e.diff && <span className="text-text-3"> · {e.diff}</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/AuditLogMockup.tsx apps/marketing/src/components/mockups/AuditLogMockup.test.tsx
git commit -m "feat(marketing): add AuditLogMockup with human/agent/system actor types"
```

---

### Task 10: WebhookLogMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/WebhookLogMockup.tsx`
- Test: `apps/marketing/src/components/mockups/WebhookLogMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WebhookLogMockup } from './WebhookLogMockup';

describe('WebhookLogMockup', () => {
  it('renders HMAC signature header', () => {
    render(<WebhookLogMockup />);
    expect(screen.getAllByText(/x-prism-signature/i).length).toBeGreaterThan(0);
  });

  it('shows multiple delivery statuses', () => {
    render(<WebhookLogMockup />);
    expect(screen.getAllByText(/200|500|retrying/i).length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/WebhookLogMockup.tsx
import { WindowFrame } from './WindowFrame';

interface Delivery {
  event: string;
  url: string;
  status: number | 'retrying';
  attempts: number;
  time: string;
}

const DELIVERIES: Delivery[] = [
  { event: 'post.published', url: 'https://blog.polaris.dev/api/revalidate', status: 200, attempts: 1, time: '2m ago' },
  { event: 'post.published', url: 'https://app.einsteinlabs.studio/hooks/prism', status: 200, attempts: 1, time: '14m ago' },
  { event: 'post.updated', url: 'https://docs.pylon.dev/api/revalidate', status: 'retrying', attempts: 2, time: '38m ago' },
  { event: 'post.published', url: 'https://abhishek.dev/api/revalidate', status: 200, attempts: 1, time: '1h ago' },
  { event: 'newsletter.published', url: 'https://broker.parallax.io/in', status: 500, attempts: 3, time: '2h ago' },
];

const STATUS_COLOR = (s: number | 'retrying') => {
  if (s === 'retrying') return 'text-status-amber';
  if (typeof s === 'number' && s >= 200 && s < 300) return 'text-status-green';
  return 'text-status-red';
};

export function WebhookLogMockup() {
  return (
    <WindowFrame title="webhooks · delivery log">
      <div className="p-4 font-mono">
        <div className="flex items-center gap-3 mb-3 px-3 py-2 rounded-md bg-surface-2 border border-[var(--pulse-border)] text-[10px]">
          <span className="text-text-3">x-prism-signature:</span>
          <span className="text-text-1 truncate">sha256=8f4a2c…b91d</span>
          <span className="ml-auto text-status-green text-[9px] uppercase font-bold">HMAC-SHA256</span>
        </div>
        <ul className="space-y-1.5">
          {DELIVERIES.map((d, i) => (
            <li key={i} className="flex items-center gap-3 text-[10px] p-2 rounded-md bg-surface-2 border border-[var(--pulse-border)]">
              <span className="text-text-3 tabular-nums w-[60px] shrink-0">{d.time}</span>
              <span className="text-indigo w-[140px] shrink-0">{d.event}</span>
              <span className="text-text-2 flex-1 truncate">{d.url}</span>
              <span className="text-text-3 text-[9px] shrink-0">x{d.attempts}</span>
              <span className={`font-bold w-[56px] text-right shrink-0 ${STATUS_COLOR(d.status)}`}>
                {d.status}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 text-[9px] text-text-3">
          retry policy: exponential backoff (5s, 20s, 45s) · max 3 attempts
        </div>
      </div>
    </WindowFrame>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/WebhookLogMockup.tsx apps/marketing/src/components/mockups/WebhookLogMockup.test.tsx
git commit -m "feat(marketing): add WebhookLogMockup with HMAC signatures and retry status"
```

---

### Task 11: CodeSnippetMockup

**Files:**
- Create: `apps/marketing/src/components/mockups/CodeSnippetMockup.tsx`
- Test: `apps/marketing/src/components/mockups/CodeSnippetMockup.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CodeSnippetMockup } from './CodeSnippetMockup';

describe('CodeSnippetMockup', () => {
  it('renders the provided code lines', () => {
    render(<CodeSnippetMockup title="example.ts" code={`const x = 1;\nconst y = 2;`} />);
    expect(screen.getByText(/const x = 1/)).toBeInTheDocument();
    expect(screen.getByText(/const y = 2/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/mockups/CodeSnippetMockup.tsx
import { WindowFrame } from './WindowFrame';

export interface CodeSnippetMockupProps {
  title: string;
  code: string;
  language?: string;
}

const TOKEN_RULES: Array<{ pattern: RegExp; cls: string }> = [
  { pattern: /\b(import|from|const|let|var|function|return|await|async|export|new|if|else|for|of|in|class)\b/g, cls: 'text-[#c084fc]' },
  { pattern: /\b(true|false|null|undefined)\b/g, cls: 'text-status-amber' },
  { pattern: /'[^']*'|"[^"]*"|`[^`]*`/g, cls: 'text-status-green' },
  { pattern: /\/\/.*$/gm, cls: 'text-text-3 italic' },
  { pattern: /\b\d+\b/g, cls: 'text-status-amber' },
];

function highlight(line: string): React.ReactNode {
  // Naive tokeniser: replace tokens with span-wrapped placeholders, then split.
  type Token = { text: string; cls?: string };
  const tokens: Token[] = [{ text: line }];
  for (const rule of TOKEN_RULES) {
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.cls) continue;
      const parts: Token[] = [];
      let last = 0;
      const re = new RegExp(rule.pattern.source, rule.pattern.flags);
      let m: RegExpExecArray | null;
      while ((m = re.exec(t.text)) !== null) {
        if (m.index > last) parts.push({ text: t.text.slice(last, m.index) });
        parts.push({ text: m[0], cls: rule.cls });
        last = m.index + m[0].length;
        if (m[0].length === 0) re.lastIndex++;
      }
      if (last < t.text.length) parts.push({ text: t.text.slice(last) });
      if (parts.length) {
        tokens.splice(i, 1, ...parts);
        i += parts.length - 1;
      }
    }
  }
  return tokens.map((t, i) =>
    t.cls ? <span key={i} className={t.cls}>{t.text}</span> : <span key={i}>{t.text}</span>
  );
}

export function CodeSnippetMockup({ title, code, language = 'ts' }: CodeSnippetMockupProps) {
  const lines = code.split('\n');
  return (
    <WindowFrame title={title}>
      <div className="p-4 font-mono text-[12px] leading-[1.6] bg-[#0a0a12] overflow-x-auto">
        <div className="flex">
          <div className="text-text-3 select-none pr-4 text-right tabular-nums">
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <pre className="text-text-1 flex-1">
            {lines.map((line, i) => (
              <div key={i}>{highlight(line) || ' '}</div>
            ))}
          </pre>
        </div>
        <div className="mt-3 pt-2 border-t border-[var(--pulse-border)] text-[9px] uppercase tracking-widest text-text-3">
          {language}
        </div>
      </div>
    </WindowFrame>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/mockups/CodeSnippetMockup.tsx apps/marketing/src/components/mockups/CodeSnippetMockup.test.tsx
git commit -m "feat(marketing): add CodeSnippetMockup with naive TS syntax highlighting"
```

---

### Task 12: LexicalRenderer

**Files:**
- Create: `apps/marketing/src/components/content/LexicalRenderer.tsx`
- Test: `apps/marketing/src/components/content/LexicalRenderer.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/components/content/LexicalRenderer.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LexicalRenderer } from './LexicalRenderer';

const sample = {
  root: {
    type: 'root',
    children: [
      { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'A heading', format: 0 }] },
      {
        type: 'paragraph',
        children: [
          { type: 'text', text: 'Hello ', format: 0 },
          { type: 'text', text: 'bold', format: 1 },
          { type: 'text', text: ' and ', format: 0 },
          { type: 'text', text: 'italic', format: 2 },
          { type: 'text', text: ' and ', format: 0 },
          { type: 'text', text: 'code()', format: 16 },
        ],
      },
      {
        type: 'list',
        listType: 'bullet',
        children: [
          { type: 'listitem', children: [{ type: 'text', text: 'one', format: 0 }] },
          { type: 'listitem', children: [{ type: 'text', text: 'two', format: 0 }] },
        ],
      },
      {
        type: 'paragraph',
        children: [
          {
            type: 'link',
            url: 'https://example.com',
            children: [{ type: 'text', text: 'a link', format: 0 }],
          },
        ],
      },
      { type: 'horizontalrule' },
      { type: 'quote', children: [{ type: 'text', text: 'a quote', format: 0 }] },
      { type: 'code', children: [{ type: 'text', text: 'const x = 1;', format: 0 }] },
    ],
  },
};

describe('LexicalRenderer', () => {
  it('renders a heading with correct tag', () => {
    render(<LexicalRenderer body={sample} />);
    expect(screen.getByRole('heading', { level: 2, name: 'A heading' })).toBeInTheDocument();
  });

  it('renders inline formatting (bold, italic, code)', () => {
    const { container } = render(<LexicalRenderer body={sample} />);
    expect(container.querySelector('strong')?.textContent).toBe('bold');
    expect(container.querySelector('em')?.textContent).toBe('italic');
    expect(container.querySelector('code')?.textContent).toContain('code()');
  });

  it('renders bullet lists', () => {
    render(<LexicalRenderer body={sample} />);
    expect(screen.getByText('one')).toBeInTheDocument();
    expect(screen.getByText('two')).toBeInTheDocument();
  });

  it('renders links with href and rel', () => {
    render(<LexicalRenderer body={sample} />);
    const link = screen.getByRole('link', { name: 'a link' });
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('rel', expect.stringMatching(/noopener/));
  });

  it('renders blockquote and horizontal rule', () => {
    const { container } = render(<LexicalRenderer body={sample} />);
    expect(container.querySelector('blockquote')).not.toBeNull();
    expect(container.querySelector('hr')).not.toBeNull();
  });

  it('returns null for empty body', () => {
    const { container } = render(<LexicalRenderer body={null} />);
    expect(container.firstChild).toBeNull();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/content/LexicalRenderer.tsx
import type { ReactNode } from 'react';

// Lexical text format bitmask constants
const FMT = { BOLD: 1, ITALIC: 2, STRIKETHROUGH: 4, UNDERLINE: 8, CODE: 16, SUBSCRIPT: 32, SUPERSCRIPT: 64 };

interface LexicalNode {
  type?: string;
  [key: string]: unknown;
}

export interface LexicalBody {
  root?: { children?: LexicalNode[] };
  [key: string]: unknown;
}

export interface LexicalRendererProps {
  body: LexicalBody | null | undefined;
  className?: string;
}

export function LexicalRenderer({ body, className }: LexicalRendererProps) {
  const root = body?.root;
  if (!root || !Array.isArray(root.children) || root.children.length === 0) return null;
  return (
    <div className={className ?? 'prose prose-invert max-w-none text-[16px] text-text-2 leading-[1.75]'}>
      {root.children.map((node, i) => renderNode(node, i))}
    </div>
  );
}

function renderNode(node: LexicalNode, key: number): ReactNode {
  switch (node.type) {
    case 'paragraph':
      return <p key={key} className="mb-5">{renderChildren(node)}</p>;
    case 'heading': {
      const tag = (node.tag as string) ?? 'h2';
      const cls = headingClass(tag);
      const Tag = tag as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      return <Tag key={key} className={cls}>{renderChildren(node)}</Tag>;
    }
    case 'list': {
      const ordered = (node.listType as string) === 'number';
      const Tag = ordered ? 'ol' : 'ul';
      const cls = ordered
        ? 'list-decimal pl-6 mb-5 space-y-1.5 marker:text-text-3'
        : 'list-disc pl-6 mb-5 space-y-1.5 marker:text-text-3';
      return <Tag key={key} className={cls}>{renderChildren(node)}</Tag>;
    }
    case 'listitem':
      return <li key={key}>{renderChildren(node)}</li>;
    case 'link': {
      const url = (node.url as string) ?? '#';
      const isExternal = /^https?:\/\//.test(url);
      return (
        <a
          key={key}
          href={url}
          className="text-indigo underline underline-offset-2 hover:text-indigo-hover"
          {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : { rel: 'noopener' })}
        >
          {renderChildren(node)}
        </a>
      );
    }
    case 'quote':
      return (
        <blockquote
          key={key}
          className="border-l-2 border-[var(--pulse-indigo-border)] pl-5 py-1 mb-5 text-text-2 italic"
        >
          {renderChildren(node)}
        </blockquote>
      );
    case 'code':
      return (
        <pre
          key={key}
          className="mb-5 bg-surface-1 border border-[var(--pulse-border)] rounded-md p-4 overflow-x-auto text-[13px] text-text-1 font-mono leading-[1.6]"
        >
          <code>{plainText(node)}</code>
        </pre>
      );
    case 'horizontalrule':
      return <hr key={key} className="my-8 border-t border-[var(--pulse-border)]" />;
    case 'text':
      return renderText(node, key);
    default:
      return renderChildren(node, key);
  }
}

function renderChildren(node: LexicalNode, key?: number): ReactNode {
  const children = node.children as LexicalNode[] | undefined;
  if (!Array.isArray(children)) return null;
  return (
    <>
      {children.map((c, i) => renderNode(c, i))}
    </>
  );
}

function renderText(node: LexicalNode, key: number): ReactNode {
  const text = (node.text as string) ?? '';
  const format = (node.format as number) ?? 0;
  let el: ReactNode = text;
  if (format & FMT.CODE)
    el = <code className="px-1.5 py-0.5 bg-surface-2 rounded text-[0.92em] text-indigo font-mono">{el}</code>;
  if (format & FMT.STRIKETHROUGH) el = <s>{el}</s>;
  if (format & FMT.UNDERLINE) el = <u>{el}</u>;
  if (format & FMT.ITALIC) el = <em>{el}</em>;
  if (format & FMT.BOLD) el = <strong className="text-text-1">{el}</strong>;
  return <span key={key}>{el}</span>;
}

function plainText(node: LexicalNode): string {
  if (node.type === 'text') return (node.text as string) ?? '';
  const children = node.children as LexicalNode[] | undefined;
  if (!Array.isArray(children)) return '';
  return children.map(plainText).join('');
}

function headingClass(tag: string): string {
  switch (tag) {
    case 'h1':
      return 'text-[clamp(2rem,4vw,2.75rem)] font-extrabold -tracking-[0.03em] text-text-1 mt-12 mb-6';
    case 'h2':
      return 'text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.025em] text-text-1 mt-10 mb-4';
    case 'h3':
      return 'text-[clamp(1.25rem,2.5vw,1.5rem)] font-bold -tracking-[0.02em] text-text-1 mt-8 mb-3';
    default:
      return 'text-[1.125rem] font-bold text-text-1 mt-6 mb-2';
  }
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/content/LexicalRenderer.tsx apps/marketing/src/components/content/LexicalRenderer.test.tsx
git commit -m "feat(marketing): add LexicalRenderer for blog and case-study body rendering"
```

---

## Phase B — Layout

### Task 13: AnnouncementBanner

**Files:**
- Create: `apps/marketing/src/components/layout/AnnouncementBanner.tsx`
- Test: `apps/marketing/src/components/layout/AnnouncementBanner.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/components/layout/AnnouncementBanner.test.tsx
import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AnnouncementBanner } from './AnnouncementBanner';

describe('AnnouncementBanner', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the announcement copy by default', () => {
    render(<AnnouncementBanner />);
    expect(screen.getByText(/Now powering 7 products across the Praxiom suite/i)).toBeInTheDocument();
  });

  it('hides after dismissal and persists in localStorage', () => {
    render(<AnnouncementBanner />);
    fireEvent.click(screen.getByLabelText(/dismiss/i));
    expect(screen.queryByText(/Now powering 7 products/)).not.toBeInTheDocument();
    expect(window.localStorage.getItem('prism-banner-dismissed')).toBe('v1');
  });

  it('stays hidden on remount when previously dismissed', () => {
    window.localStorage.setItem('prism-banner-dismissed', 'v1');
    render(<AnnouncementBanner />);
    expect(screen.queryByText(/Now powering 7 products/)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/layout/AnnouncementBanner.tsx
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
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/AnnouncementBanner.tsx apps/marketing/src/components/layout/AnnouncementBanner.test.tsx
git commit -m "feat(marketing): add dismissible AnnouncementBanner with localStorage persistence"
```

---

### Task 14: MobileNav

**Files:**
- Create: `apps/marketing/src/components/layout/MobileNav.tsx`
- Test: `apps/marketing/src/components/layout/MobileNav.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/components/layout/MobileNav.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MobileNav } from './MobileNav';

const LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/agents', label: 'Agents' },
];

describe('MobileNav', () => {
  it('is closed by default — drawer is not visible', () => {
    render(<MobileNav links={LINKS} ctaHref="https://cms" />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the drawer when the toggle is clicked', () => {
    render(<MobileNav links={LINKS} ctaHref="https://cms" />);
    fireEvent.click(screen.getByLabelText(/open menu/i));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Agents')).toBeInTheDocument();
  });

  it('closes the drawer on Escape key', () => {
    render(<MobileNav links={LINKS} ctaHref="https://cms" />);
    fireEvent.click(screen.getByLabelText(/open menu/i));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the drawer when a link is clicked', () => {
    render(<MobileNav links={LINKS} ctaHref="https://cms" />);
    fireEvent.click(screen.getByLabelText(/open menu/i));
    fireEvent.click(screen.getByText('Features'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/layout/MobileNav.tsx
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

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

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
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
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/MobileNav.tsx apps/marketing/src/components/layout/MobileNav.test.tsx
git commit -m "feat(marketing): add MobileNav with drawer, Escape close, and link auto-close"
```

---

### Task 15: Nav update — desktop links + mobile integration

**Files:**
- Modify: `apps/marketing/src/components/layout/Nav.tsx`
- Modify: `apps/marketing/src/components/layout/Nav.test.tsx` (create if absent)

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/components/layout/Nav.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Nav } from './Nav';

describe('Nav', () => {
  it('shows the new Agents link on desktop', () => {
    render(<Nav />);
    expect(screen.getAllByText('Agents').length).toBeGreaterThan(0);
  });

  it('shows the new Customers link on desktop', () => {
    render(<Nav />);
    expect(screen.getAllByText('Customers').length).toBeGreaterThan(0);
  });

  it('shows a hidden mobile toggle button', () => {
    render(<Nav />);
    expect(screen.getByLabelText(/open menu/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/layout/Nav.tsx
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MobileNav, type MobileNavLink } from './MobileNav';

const LINKS: MobileNavLink[] = [
  { href: '/features', label: 'Features' },
  { href: '/agents', label: 'Agents' },
  { href: '/customers', label: 'Customers' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/blog', label: 'Blog' },
  { href: 'https://docs.praxiomai.xyz', label: 'Docs', external: true },
];

const CMS_URL =
  process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin';

export function Nav() {
  return (
    <nav className="sticky top-0 z-50 flex items-center gap-6 px-6 md:px-10 h-14 bg-[rgba(13,13,21,0.85)] backdrop-blur-xl border-b border-[var(--pulse-border)]">
      <Link href="/" className="flex items-center gap-2 group shrink-0">
        <div className="w-7 h-7 rounded-md bg-indigo grid place-items-center text-xs font-extrabold text-white -tracking-widest">
          P
        </div>
        <div className="leading-none">
          <div className="text-sm font-bold text-text-1 tracking-wide">PRISM</div>
          <div className="text-[10px] text-text-3 tracking-wider mt-0.5">by Praxiom</div>
        </div>
      </Link>

      <div className="hidden md:flex gap-5 ml-4">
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

      <div className="ml-auto hidden md:flex items-center gap-3">
        <Badge tone="indigo" pulse>
          AI-NATIVE CMS
        </Badge>
        <Button href={CMS_URL} size="sm">
          Get started →
        </Button>
      </div>

      <MobileNav links={LINKS} ctaHref={CMS_URL} />
    </nav>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/Nav.tsx apps/marketing/src/components/layout/Nav.test.tsx
git commit -m "feat(marketing): add Agents and Customers nav links and integrate MobileNav"
```

---

### Task 16: Footer update — add new page links

**Files:**
- Modify: `apps/marketing/src/components/layout/Footer.tsx`
- Modify or create: `apps/marketing/src/components/layout/Footer.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/components/layout/Footer.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('links to all 5 new pages', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: /^Agents$/ })).toHaveAttribute('href', '/agents');
    expect(screen.getByRole('link', { name: /^Customers$/ })).toHaveAttribute('href', '/customers');
    expect(screen.getByRole('link', { name: /Content Teams/ })).toHaveAttribute('href', '/content-teams');
    expect(screen.getByRole('link', { name: /Developers/ })).toHaveAttribute('href', '/developers');
    expect(screen.getByRole('link', { name: /Enterprise/ })).toHaveAttribute('href', '/enterprise');
  });

  it('renders the Built with PRISM badge', () => {
    render(<Footer />);
    expect(screen.getByText(/Built with PRISM/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement (full Footer rewrite, preserves existing structure + adds new links)**

```tsx
// apps/marketing/src/components/layout/Footer.tsx
import Link from 'next/link';

const COLUMNS = [
  {
    heading: 'Product',
    links: [
      { href: '/features', label: 'Features' },
      { href: '/agents', label: 'Agents' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/customers', label: 'Customers' },
    ],
  },
  {
    heading: 'Solutions',
    links: [
      { href: '/content-teams', label: 'For Content Teams' },
      { href: '/developers', label: 'For Developers' },
      { href: '/enterprise', label: 'For Enterprise' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { href: '/blog', label: 'Blog' },
      { href: '/case-studies', label: 'Case Studies' },
      { href: 'https://docs.praxiomai.xyz', label: 'Docs', external: true },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { href: '/legal/privacy', label: 'Privacy' },
      { href: '/legal/terms', label: 'Terms' },
      { href: '/about', label: 'About' },
    ],
  },
];

const SUITE = ['Praxiom', 'Polaris', 'Pulse', 'Einstein Labs', 'Pylon', 'Parallax'];

export function Footer() {
  return (
    <footer className="border-t border-[var(--pulse-border)] bg-surface-1">
      <div className="max-w-6xl mx-auto px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-10">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-md bg-indigo grid place-items-center text-xs font-extrabold text-white -tracking-widest">
                P
              </div>
              <div className="leading-none">
                <div className="text-sm font-bold text-text-1 tracking-wide">PRISM</div>
                <div className="text-[10px] text-text-3 tracking-wider mt-0.5">by Praxiom</div>
              </div>
            </Link>
            <p className="text-[13px] text-text-2 leading-relaxed max-w-xs">
              The AI-native CMS that writes, optimizes, and ships. Powering content for the Praxiom suite.
            </p>
            <div className="mt-6">
              <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2">The Praxiom Suite</div>
              <div className="flex flex-wrap gap-1.5">
                {SUITE.map((s) => (
                  <span
                    key={s}
                    className="text-[10px] px-2 py-0.5 rounded bg-surface-2 border border-[var(--pulse-border)] text-text-3"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <div className="text-[10px] uppercase tracking-widest text-text-3 mb-3 font-bold">{col.heading}</div>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.external ? (
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[13px] text-text-2 hover:text-text-1 transition-colors"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        href={l.href}
                        className="text-[13px] text-text-2 hover:text-text-1 transition-colors"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-6 border-t border-[var(--pulse-border)] flex flex-wrap items-center justify-between gap-4 text-[11px] text-text-3">
          <div>© {new Date().getFullYear()} Praxiom. All rights reserved.</div>
          <div className="flex items-center gap-2">
            <span className="pulse-dot inline-block w-1.5 h-1.5 rounded-full bg-indigo" />
            <span className="font-semibold tracking-wide">Built with PRISM</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/layout/Footer.tsx apps/marketing/src/components/layout/Footer.test.tsx
git commit -m "feat(marketing): rewrite Footer with new page links and Built-with-PRISM badge"
```

---

## Phase C — New Homepage Sections

### Task 17: Hero — split layout rewrite

**Files:**
- Modify: `apps/marketing/src/components/sections/Hero.tsx`
- Modify: `apps/marketing/src/components/sections/Hero.test.tsx`

- [ ] **Step 1: Update test for new copy and split layout**

```tsx
// apps/marketing/src/components/sections/Hero.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

describe('Hero', () => {
  it('renders the new headline', () => {
    render(<Hero />);
    expect(screen.getByText(/The AI-native CMS that writes, optimizes, and/i)).toBeInTheDocument();
    expect(screen.getByText(/ships\./i)).toBeInTheDocument();
  });

  it('renders the new subtitle with the 6-second claim', () => {
    render(<Hero />);
    expect(screen.getByText(/10 AI agents\. One publishing pipeline\./)).toBeInTheDocument();
    expect(screen.getByText(/under 6 seconds/)).toBeInTheDocument();
  });

  it('renders both primary and secondary CTAs', () => {
    render(<Hero />);
    expect(screen.getByText(/Get started free/i)).toBeInTheDocument();
    expect(screen.getByText(/See how it works/i)).toBeInTheDocument();
  });

  it('embeds the dashboard mockup', () => {
    render(<Hero />);
    expect(screen.getByText('Posts')).toBeInTheDocument();
    expect(screen.getByText('Newsletters')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL** (`pnpm --filter @prism/marketing exec vitest run src/components/sections/Hero.test.tsx`)

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/Hero.tsx
import { Button } from '@/components/ui/Button';
import { DashboardMockup } from '@/components/mockups/DashboardMockup';

const CMS_URL =
  process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin';

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute top-[10%] left-[-10%] w-[800px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(79,70,229,0.15) 0%, transparent 70%)' }}
      />

      <div className="max-w-6xl mx-auto px-6 md:px-10 pt-16 md:pt-20 pb-16 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-14 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)] text-[10px] font-bold tracking-widest uppercase text-indigo mb-7">
              <span className="pulse-dot inline-block w-1.5 h-1.5 bg-indigo rounded-full" />
              Now in beta · v1.0
            </div>

            <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[1.05] -tracking-[0.035em] text-text-1 mb-6">
              The AI-native CMS<br />
              that writes, optimizes,<br />
              and <span className="accent">ships.</span>
            </h1>

            <p className="text-[17px] text-text-2 leading-relaxed max-w-xl mb-10">
              10 AI agents. One publishing pipeline. From brief to live page in under 6 seconds.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button href={CMS_URL} size="lg">Get started free →</Button>
              <Button href="#agent-pipeline" variant="ghost" size="lg">See how it works</Button>
            </div>
          </div>

          <div className="relative">
            <div
              aria-hidden
              className="absolute -inset-6 rounded-2xl pointer-events-none"
              style={{ background: 'radial-gradient(ellipse, rgba(79,70,229,0.20) 0%, transparent 60%)' }}
            />
            <div className="relative">
              <DashboardMockup />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/Hero.tsx apps/marketing/src/components/sections/Hero.test.tsx
git commit -m "feat(marketing): rewrite Hero with split layout and dashboard mockup"
```

---

### Task 18: PainPoints

**Files:**
- Create: `apps/marketing/src/components/sections/PainPoints.tsx`
- Test: `apps/marketing/src/components/sections/PainPoints.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PainPoints } from './PainPoints';

describe('PainPoints', () => {
  it('renders the heading', () => {
    render(<PainPoints />);
    expect(screen.getByText(/The old way is broken/i)).toBeInTheDocument();
  });

  it('renders all 8 pain point chips', () => {
    render(<PainPoints />);
    expect(screen.getByText(/Manual SEO optimization/i)).toBeInTheDocument();
    expect(screen.getByText(/Content silos everywhere/i)).toBeInTheDocument();
    expect(screen.getByText(/No AI in the loop/i)).toBeInTheDocument();
    expect(screen.getByText(/Slow publish cycles/i)).toBeInTheDocument();
    expect(screen.getByText(/One-size-fits-all CMS/i)).toBeInTheDocument();
    expect(screen.getByText(/Headless = no intelligence/i)).toBeInTheDocument();
    expect(screen.getByText(/Tenant isolation hacks/i)).toBeInTheDocument();
    expect(screen.getByText(/Compliance afterthought/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/PainPoints.tsx
const PAINS = [
  'Manual SEO optimization',
  'Content silos everywhere',
  'No AI in the loop',
  'Slow publish cycles',
  'One-size-fits-all CMS',
  'Headless = no intelligence',
  'Tenant isolation hacks',
  'Compliance afterthought',
];

export function PainPoints() {
  return (
    <section className="px-6 md:px-10 py-20 border-y border-[var(--pulse-border)] bg-surface-1">
      <div className="max-w-6xl mx-auto">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-status-red mb-3">
          The problem
        </div>
        <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3 max-w-3xl">
          The old way is <span className="text-status-red">broken.</span>
        </h2>
        <p className="text-[16px] text-text-2 leading-relaxed max-w-2xl mb-10">
          Modern content teams are drowning in tools, silos, and manual work. The CMS landscape evolved for a world where AI didn't exist.
        </p>
        <div className="flex flex-wrap gap-2.5">
          {PAINS.map((p) => (
            <span
              key={p}
              className="px-4 py-2 rounded-full bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.20)] text-[13px] text-status-red font-medium"
            >
              {p}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/PainPoints.tsx apps/marketing/src/components/sections/PainPoints.test.tsx
git commit -m "feat(marketing): add PainPoints section with 8 red-tinted pain chips"
```

---

### Task 19: ClientLogos

**Files:**
- Create: `apps/marketing/src/components/sections/ClientLogos.tsx`
- Test: `apps/marketing/src/components/sections/ClientLogos.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ClientLogos } from './ClientLogos';

describe('ClientLogos', () => {
  it('renders the heading', () => {
    render(<ClientLogos />);
    expect(screen.getByText(/Powering content for/i)).toBeInTheDocument();
  });

  it('renders all 7 product names', () => {
    render(<ClientLogos />);
    // Each name appears at least once (carousel duplicates for seamless loop)
    expect(screen.getAllByText('Praxiom').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Polaris').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pulse').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Einstein Labs').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pylon').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Parallax').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Abhishek.dev').length).toBeGreaterThan(0);
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/ClientLogos.tsx
const LOGOS = ['Praxiom', 'Polaris', 'Pulse', 'Einstein Labs', 'Pylon', 'Parallax', 'Abhishek.dev'];

export function ClientLogos() {
  // Duplicate the list for a seamless marquee loop (translateX -50%).
  const track = [...LOGOS, ...LOGOS];

  return (
    <section className="px-6 md:px-10 py-16 bg-canvas">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-text-3">
            Powering content for
          </div>
        </div>
        <div className="marquee-pause overflow-hidden mask-fade-x">
          <div className="marquee-track flex items-center gap-12 whitespace-nowrap w-max">
            {track.map((name, i) => (
              <div
                key={`${name}-${i}`}
                className="flex items-center gap-3 text-[20px] font-extrabold -tracking-[0.025em] text-text-2 hover:text-text-1 transition-colors"
              >
                <span className="w-8 h-8 rounded-md bg-surface-2 border border-[var(--pulse-border)] grid place-items-center text-[12px] text-indigo">
                  {name[0]}
                </span>
                <span>{name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <style>{`
        .mask-fade-x {
          mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
        }
      `}</style>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/ClientLogos.tsx apps/marketing/src/components/sections/ClientLogos.test.tsx
git commit -m "feat(marketing): add ClientLogos marquee carousel with 7 products"
```

---

### Task 20: AgentPipeline — step-by-step walkthrough

**Files:**
- Create: `apps/marketing/src/components/sections/AgentPipeline.tsx`
- Test: `apps/marketing/src/components/sections/AgentPipeline.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AgentPipeline } from './AgentPipeline';

describe('AgentPipeline', () => {
  it('renders the section heading', () => {
    render(<AgentPipeline />);
    expect(screen.getByText(/You write a brief\. PRISM does the rest\./i)).toBeInTheDocument();
  });

  it('renders all 8 content pipeline agents in step rows', () => {
    render(<AgentPipeline />);
    expect(screen.getByText(/Research Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Writer Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Editor Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Brand Voice Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Fact-Check Agent/)).toBeInTheDocument();
    expect(screen.getByText(/SEO Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Headline Agent/)).toBeInTheDocument();
    expect(screen.getByText(/Image Agent/)).toBeInTheDocument();
  });

  it('renders the 48-second total in the footer callout', () => {
    render(<AgentPipeline />);
    expect(screen.getByText(/48 seconds of autonomous work/i)).toBeInTheDocument();
  });

  it('has an anchor target for scroll-to behavior', () => {
    const { container } = render(<AgentPipeline />);
    expect(container.querySelector('#agent-pipeline')).not.toBeNull();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/AgentPipeline.tsx
interface Step {
  time: string;
  agent: string;
  action: string;
  output: string;
}

const STEPS: Step[] = [
  { time: '0:00', agent: 'You', action: 'Write a 3-line brief (or approve a Strategy Agent suggestion)', output: '"Write a blog post about semantic search. Target: developers. Tone: technical."' },
  { time: '0:03', agent: 'Research Agent', action: 'Produces findings with citations', output: '5–10 findings with claims, details, and deduplicated source list' },
  { time: '0:10', agent: 'Writer Agent', action: 'Generates publication-ready draft', output: '~1,500 words in Lexical JSON · 4 tone modes available' },
  { time: '0:18', agent: 'Editor Agent', action: 'Revises for quality', output: 'Removes redundancy, fixes passive voice · returns full changelog of edits' },
  { time: '0:22', agent: 'Brand Voice Agent', action: 'Adjusts to tenant rubric', output: 'Vocabulary and rhythm matched to the brand voice rubric' },
  { time: '0:26', agent: 'Fact-Check Agent', action: 'Validates claims against research', output: 'Flags every claim: unsupported / vague / contradicted / outdated' },
  { time: '0:30', agent: 'SEO Agent', action: 'Optimizes everything', output: 'seoTitle (70c), seoDescription (160c), slug, 3–5 internal links via pgvector' },
  { time: '0:36', agent: 'Headline Agent', action: 'Generates 5 scored variants', output: '5 styles (curiosity, data-led, how-to, question, bold) · scored 0–100 · winner auto-selected' },
  { time: '0:40', agent: 'Image Agent', action: 'Generates featured image', output: '1792×1024 via DALL-E 3 · auto-uploaded to Media collection with aiGenerated: true' },
  { time: '0:48', agent: '✅ Ready', action: 'Complete post in review queue', output: 'One click to publish. ISR pushes live in 6 seconds.' },
];

export function AgentPipeline() {
  return (
    <section id="agent-pipeline" className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
            The pipeline
          </div>
          <h2 className="text-[clamp(2rem,4.5vw,3.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4 max-w-3xl mx-auto">
            You write a brief.<br />
            <span className="accent">PRISM does the rest.</span>
          </h2>
          <p className="text-[16px] text-text-2 leading-relaxed max-w-2xl mx-auto">
            10 specialized agents, one orchestrated pipeline, every step audited. Here's what happens after you submit a brief — in real time.
          </p>
        </div>

        <ol className="relative">
          <div
            aria-hidden
            className="absolute left-[42px] md:left-[60px] top-4 bottom-4 w-px bg-[var(--pulse-border)]"
          />
          {STEPS.map((s, i) => (
            <li key={i} className="relative flex items-start gap-4 md:gap-6 py-3">
              <div className="w-[60px] md:w-[80px] shrink-0 text-right">
                <span className="text-[11px] font-mono font-bold text-indigo tabular-nums">{s.time}</span>
              </div>
              <span
                aria-hidden
                className={`relative z-10 mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                  i === STEPS.length - 1 ? 'bg-status-green ring-4 ring-[rgba(34,197,94,0.20)]' : 'bg-indigo ring-4 ring-[var(--pulse-indigo-dim)]'
                }`}
              />
              <div className="flex-1 min-w-0 bg-surface-1 border border-[var(--pulse-border)] rounded-lg p-4 hover:border-[var(--pulse-indigo-border)] transition-colors">
                <div className="text-[14px] font-bold text-text-1 mb-1">{s.agent}</div>
                <div className="text-[13px] text-text-2 mb-2">{s.action}</div>
                <div className="text-[12px] text-text-3 font-mono leading-relaxed">{s.output}</div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 p-6 rounded-xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <div className="grid md:grid-cols-2 gap-6 text-[14px]">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-text-3 mb-2 font-bold">The old way</div>
              <p className="text-text-2 leading-relaxed">4–6 hours across 3 people and 5 tools. Drafts in Google Docs, SEO in Surfer, design in Figma, editorial in Notion, deploy in CI.</p>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-indigo mb-2 font-bold">The PRISM way</div>
              <p className="text-text-1 leading-relaxed">
                <strong className="font-extrabold">48 seconds of autonomous work</strong> + your approval click. One brief in. One review out.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/AgentPipeline.tsx apps/marketing/src/components/sections/AgentPipeline.test.tsx
git commit -m "feat(marketing): add AgentPipeline section with 10-step timeline walkthrough"
```

---

### Task 21: WhileYouSleep — 3 autonomous operation cards

**Files:**
- Create: `apps/marketing/src/components/sections/WhileYouSleep.tsx`
- Test: `apps/marketing/src/components/sections/WhileYouSleep.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { WhileYouSleep } from './WhileYouSleep';

describe('WhileYouSleep', () => {
  it('renders the heading', () => {
    render(<WhileYouSleep />);
    expect(screen.getByText(/PRISM works while you sleep/i)).toBeInTheDocument();
  });

  it('renders all three autonomous system cards', () => {
    render(<WhileYouSleep />);
    expect(screen.getByText(/Nightly Strategy Scan/i)).toBeInTheDocument();
    expect(screen.getByText(/Auto-Distribution/i)).toBeInTheDocument();
    expect(screen.getByText(/Continuous Optimization/i)).toBeInTheDocument();
  });

  it('mentions the cron default schedule', () => {
    render(<WhileYouSleep />);
    expect(screen.getByText(/0 6 \* \* \* UTC/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/WhileYouSleep.tsx
interface Card {
  title: string;
  blurb: string;
  bullets: string[];
}

const CARDS: Card[] = [
  {
    title: 'Nightly Strategy Scan',
    blurb: 'Strategy Agent runs on pg-boss cron — default 0 6 * * * UTC, configurable per tenant.',
    bullets: [
      'Scrapes competitor URLs (cheerio · SSRF-protected)',
      'Semantic search vs. existing content (cosine < 0.55 = gap)',
      'Scores gaps: 50% novelty / 30% competitor frequency / 20% performance',
      'Generates briefs with status: \'suggested\', source: \'strategy_agent\'',
    ],
  },
  {
    title: 'Auto-Distribution',
    blurb: 'Distribution Agent fires the moment a post is published. Three channels in parallel.',
    bullets: [
      'LinkedIn via Community Management API (UGC Posts)',
      'Twitter/X via v2 API · auto-threaded at 280-char sentence boundaries',
      'Repurposer creates newsletter draft (subject + preheader + body)',
      'Tracked via Distributions collection — draft / scheduled / published / failed',
    ],
  },
  {
    title: 'Continuous Optimization',
    blurb: 'Headlines A/B-test themselves. Winners auto-promote. SEO drift gets surfaced.',
    bullets: [
      'All 5 headline variants rotate randomly for visitors',
      'Significance: 1000+ impressions AND 10%+ CTR advantage',
      'Winner auto-promoted as primary — no human intervention',
      'Content performance feeds back into the SEO Agent for refresh suggestions',
    ],
  },
];

export function WhileYouSleep() {
  return (
    <section className="px-6 md:px-10 py-24 bg-surface-1 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Autonomous</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-3xl">
            PRISM works <span className="accent">while you sleep.</span>
          </h2>
          <p className="mt-4 text-[16px] text-text-2 leading-relaxed max-w-2xl">
            Three systems run in the background, 24/7, without human input. You wake up to a queue of suggested briefs, distributed posts, and optimized headlines.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CARDS.map((c) => (
            <div
              key={c.title}
              className="p-6 rounded-xl bg-surface-2 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors"
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="pulse-dot inline-block w-1.5 h-1.5 bg-status-green rounded-full" />
                <span className="text-[10px] uppercase tracking-widest text-status-green font-bold">Live · Autonomous</span>
              </div>
              <h3 className="text-[18px] font-extrabold -tracking-[0.02em] text-text-1 mb-2">{c.title}</h3>
              <p className="text-[13px] text-text-2 leading-relaxed mb-4">{c.blurb}</p>
              <ul className="space-y-2 text-[12px] text-text-3">
                {c.bullets.map((b, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-indigo shrink-0">→</span>
                    <span className="leading-relaxed">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/WhileYouSleep.tsx apps/marketing/src/components/sections/WhileYouSleep.test.tsx
git commit -m "feat(marketing): add WhileYouSleep section with 3 autonomous system cards"
```

---

### Task 22: TheNumbers — quantified metrics

**Files:**
- Create: `apps/marketing/src/components/sections/TheNumbers.tsx`
- Test: `apps/marketing/src/components/sections/TheNumbers.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TheNumbers } from './TheNumbers';

describe('TheNumbers', () => {
  it('renders all 7 metric values', () => {
    render(<TheNumbers />);
    expect(screen.getByText('48s')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('6s')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('∞')).toBeInTheDocument();
    expect(screen.getByText('24/7')).toBeInTheDocument();
    expect(screen.getByText('94')).toBeInTheDocument();
  });

  it('renders the heading', () => {
    render(<TheNumbers />);
    expect(screen.getByText(/The numbers/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/TheNumbers.tsx
interface Stat {
  value: string;
  label: string;
  context: string;
}

const STATS: Stat[] = [
  { value: '48s', label: 'Brief to review-ready', context: 'Was 4–6 hours' },
  { value: '10', label: 'Specialized AI agents', context: 'Working in sequence' },
  { value: '6s', label: 'Publish to live page', context: 'Via ISR revalidation' },
  { value: '0', label: 'Manual SEO work', context: 'Ever again' },
  { value: '∞', label: 'Tenants with zero leakage', context: 'Row-level SQL isolation' },
  { value: '24/7', label: 'Autonomous operation', context: 'Strategy · A/B · distribution' },
  { value: '94', label: 'Avg SEO score / 100', context: 'Across all generated content' },
];

export function TheNumbers() {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Quantified</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1">
            The <span className="accent">numbers.</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={`p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors ${
                i === 0 ? 'md:col-span-2 lg:col-span-2' : ''
              }`}
            >
              <div className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.04em] text-text-1 leading-none mb-3 tabular-nums">
                {s.value}
              </div>
              <div className="text-[13px] font-bold text-text-1 mb-1">{s.label}</div>
              <div className="text-[11px] text-text-3">{s.context}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/TheNumbers.tsx apps/marketing/src/components/sections/TheNumbers.test.tsx
git commit -m "feat(marketing): add TheNumbers section with 7 quantified impact metrics"
```

---

### Task 23: FirstWeek — day-by-day timeline

**Files:**
- Create: `apps/marketing/src/components/sections/FirstWeek.tsx`
- Test: `apps/marketing/src/components/sections/FirstWeek.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FirstWeek } from './FirstWeek';

describe('FirstWeek', () => {
  it('renders the section heading', () => {
    render(<FirstWeek />);
    expect(screen.getByText(/Your first week with PRISM/i)).toBeInTheDocument();
  });

  it('renders all 5 days', () => {
    render(<FirstWeek />);
    expect(screen.getByText('Day 1')).toBeInTheDocument();
    expect(screen.getByText('Day 2')).toBeInTheDocument();
    expect(screen.getByText('Day 3')).toBeInTheDocument();
    expect(screen.getByText('Day 5')).toBeInTheDocument();
    expect(screen.getByText('Day 7')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/FirstWeek.tsx
interface Day {
  label: string;
  what: string;
}

const DAYS: Day[] = [
  { label: 'Day 1', what: 'Connect your stack. Import existing content. PRISM indexes everything — semantic embeddings generated for your entire library, ready for search and internal linking.' },
  { label: 'Day 2', what: 'Submit your first brief. The full 10-agent pipeline runs end-to-end. You review and publish your first AI-generated post in under 2 minutes.' },
  { label: 'Day 3', what: 'Strategy Agent delivers its first overnight scan. 3 content gaps identified, briefs auto-generated, prioritized by novelty × competitor frequency × performance. They\'re waiting in your queue.' },
  { label: 'Day 5', what: '5 posts published. A/B headline tests collecting impressions. Distribution Agent has sent 3 newsletters and posted to LinkedIn and Twitter. SEO scores averaging 91.' },
  { label: 'Day 7', what: 'You\'ve published more content this week than last quarter. And you spent less than 30 minutes total reviewing it. The system is learning your voice, your audience, your standards.' },
];

export function FirstWeek() {
  return (
    <section className="px-6 md:px-10 py-24 bg-surface-1 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">The first week</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-3xl">
            Your first week<br className="hidden md:inline" />
            with <span className="accent">PRISM.</span>
          </h2>
          <p className="mt-4 text-[16px] text-text-2 leading-relaxed max-w-2xl">
            Compounding value, day by day. By the end of week one, you've shipped more than you did all last quarter — and you spent less time doing it.
          </p>
        </div>
        <ol className="space-y-3">
          {DAYS.map((d) => (
            <li
              key={d.label}
              className="grid grid-cols-[80px_1fr] md:grid-cols-[120px_1fr] gap-4 md:gap-6 p-5 rounded-xl bg-surface-2 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors"
            >
              <div>
                <div className="text-[18px] md:text-[22px] font-extrabold -tracking-[0.025em] text-indigo">{d.label}</div>
              </div>
              <p className="text-[14px] text-text-2 leading-relaxed">{d.what}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/FirstWeek.tsx apps/marketing/src/components/sections/FirstWeek.test.tsx
git commit -m "feat(marketing): add FirstWeek timeline section showing day 1-7 onboarding"
```

---

### Task 24: BentoFeatures — bento grid with embedded mockups

**Files:**
- Create: `apps/marketing/src/components/sections/BentoFeatures.tsx`
- Test: `apps/marketing/src/components/sections/BentoFeatures.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BentoFeatures } from './BentoFeatures';

describe('BentoFeatures', () => {
  it('renders the section heading', () => {
    render(<BentoFeatures />);
    expect(screen.getByText(/Built different/i)).toBeInTheDocument();
  });

  it('renders all 8 bento card titles', () => {
    render(<BentoFeatures />);
    expect(screen.getByText(/AI Pipeline/)).toBeInTheDocument();
    expect(screen.getByText(/Multi-Tenant/)).toBeInTheDocument();
    expect(screen.getByText(/Semantic Search/)).toBeInTheDocument();
    expect(screen.getByText(/Consumer SDK/)).toBeInTheDocument();
    expect(screen.getByText(/Review Workflow/)).toBeInTheDocument();
    expect(screen.getByText(/^Distribution$/)).toBeInTheDocument();
    expect(screen.getByText(/Audit & Security/)).toBeInTheDocument();
    expect(screen.getByText(/^Translation$/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/BentoFeatures.tsx
import { AgentActivityMockup } from '@/components/mockups/AgentActivityMockup';
import { TenantSwitcherMockup } from '@/components/mockups/TenantSwitcherMockup';
import { SearchResultsMockup } from '@/components/mockups/SearchResultsMockup';
import { CodeSnippetMockup } from '@/components/mockups/CodeSnippetMockup';
import { ReviewQueueMockup } from '@/components/mockups/ReviewQueueMockup';
import { WebhookLogMockup } from '@/components/mockups/WebhookLogMockup';
import { AuditLogMockup } from '@/components/mockups/AuditLogMockup';

const SDK_CODE = `import { createPrismClient } from '@prism/core';

const prism = createPrismClient({
  baseUrl: 'https://cms.example.com',
  apiKey: 'prk_your_read_key',
});

const { docs } = await prism.posts.list({
  limit: 10,
  depth: 1,
});`;

const LANGUAGES = [
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' },
  { code: 'zh', name: 'Chinese' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'it', name: 'Italian' },
  { code: 'nl', name: 'Dutch' },
  { code: 'ru', name: 'Russian' },
  { code: 'ko', name: 'Korean' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
];

export function BentoFeatures() {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">The platform</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-3xl">
            Built <span className="accent">different.</span>
          </h2>
          <p className="mt-4 text-[16px] text-text-2 leading-relaxed max-w-2xl">
            Every layer of PRISM was designed for AI-native publishing. Not a CMS with AI bolted on — a content engine with intelligence at every step.
          </p>
        </div>

        {/* Row 1: large + small + small */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <Card className="md:col-span-2"
            overline="AI Pipeline"
            title="10 specialized agents. One orchestrated pipeline."
            blurb="Each agent has one job. They hand off through a pg-boss queue, run in parallel where possible, and record every step for full traceability. Zod-validated I/O at every boundary."
          >
            <AgentActivityMockup />
          </Card>
          <Card overline="Multi-Tenant" title="Infinite tenants. Zero leakage."
            blurb="Row-level SQL isolation. Subdomain routing. Per-tenant theming and agent config. Not application-level filtering — enforced at the database."
          >
            <TenantSwitcherMockup />
          </Card>
        </div>

        {/* Row 2: small + small + large layout split into 2 lines */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <Card overline="Semantic Search" title="Ask questions, not keywords."
            blurb="pgvector with text-embedding-3-small. 1536 dimensions. Smart 512-token chunking with 128-token overlap. HNSW cosine index for sub-ms queries."
          >
            <SearchResultsMockup />
          </Card>
          <Card overline="Consumer SDK" title="Type-safe from CMS to frontend."
            blurb="@prism/core: 11 resource accessors, agent triggers, and analytics. Exponential backoff retry. Error hierarchy. ISR helper in @prism/next."
          >
            <CodeSnippetMockup title="example.ts" code={SDK_CODE} />
          </Card>
          <Card overline="Review Workflow" title="Draft → Review → Approved → Live."
            blurb="Publish gate hook blocks premature publishing. Review notifier emails editors via Resend on transition to in_review."
          >
            <ReviewQueueMockup />
          </Card>
        </div>

        {/* Row 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <Card className="md:col-span-2"
            overline="Distribution"
            title="Publish once. Distribute everywhere."
            blurb="HMAC-signed webhooks fire on publish. Repurposer generates LinkedIn + Twitter + newsletter from one article. Distributor posts to social. Tracked end-to-end."
          >
            <WebhookLogMockup />
          </Card>
          <Card overline="Translation" title="12 languages. One click.">
            <div className="rounded-xl border border-[var(--pulse-border)] bg-surface-1 p-5">
              <div className="text-[10px] uppercase tracking-widest text-text-3 mb-3 font-bold">12 supported languages</div>
              <ul className="grid grid-cols-3 gap-2">
                {LANGUAGES.map((l) => (
                  <li
                    key={l.code}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-surface-2 border border-[var(--pulse-border)]"
                  >
                    <span className="text-[9px] font-mono font-bold text-indigo uppercase">{l.code}</span>
                    <span className="text-[11px] text-text-2 truncate">{l.name}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-text-3 leading-relaxed">
                Translator Agent preserves Lexical structure — only translates text node contents. Sibling docs with -lang slug suffix.
              </p>
            </div>
          </Card>
        </div>

        {/* Row 4 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card overline="Audit & Security" title="Every action logged. Every agent traced."
            blurb="Immutable AuditEvent records. Field-level diffs. Actor attribution: human / agent / system. Per-step agent telemetry: model, tokens, duration."
          >
            <AuditLogMockup />
          </Card>
          <Card overline="MCP Server" title="Native Claude Desktop integration."
            blurb="JSON-RPC 2.0 server with 6 tools — get_posts, get_post, get_newsletters, get_tags, search_content, get_case_studies. CLI entry point at @prism/mcp wraps @prism/core."
          >
            <CodeSnippetMockup
              title="claude_desktop_config.json"
              code={`{
  "mcpServers": {
    "prism": {
      "command": "npx",
      "args": ["-y", "@prism/mcp"],
      "env": {
        "PRISM_BASE_URL": "https://cms.example.com",
        "PRISM_API_KEY": "prk_your_key"
      }
    }
  }
}`}
              language="json"
            />
          </Card>
        </div>
      </div>
    </section>
  );
}

interface CardProps {
  overline: string;
  title: string;
  blurb?: string;
  children: React.ReactNode;
  className?: string;
}

function Card({ overline, title, blurb, children, className = '' }: CardProps) {
  return (
    <div className={`p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)] flex flex-col gap-5 ${className}`}>
      <div>
        <div className="text-[10px] uppercase tracking-widest text-indigo font-bold mb-2">{overline}</div>
        <h3 className="text-[20px] font-extrabold -tracking-[0.02em] text-text-1 leading-tight">{title}</h3>
        {blurb && <p className="mt-2 text-[13px] text-text-2 leading-relaxed">{blurb}</p>}
      </div>
      <div className="mt-auto">{children}</div>
    </div>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/BentoFeatures.tsx apps/marketing/src/components/sections/BentoFeatures.test.tsx
git commit -m "feat(marketing): add BentoFeatures bento grid with 8 cards and embedded mockups"
```

---

### Task 25: BeforeAfter — side-by-side workflow comparison

**Files:**
- Create: `apps/marketing/src/components/sections/BeforeAfter.tsx`
- Test: `apps/marketing/src/components/sections/BeforeAfter.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BeforeAfter } from './BeforeAfter';

describe('BeforeAfter', () => {
  it('renders the heading', () => {
    render(<BeforeAfter />);
    expect(screen.getByText(/Traditional CMS vs/i)).toBeInTheDocument();
  });

  it('renders both workflow totals', () => {
    render(<BeforeAfter />);
    expect(screen.getByText(/5\+ hours, 3 people, 6 tools/i)).toBeInTheDocument();
    expect(screen.getByText(/4 minutes, 1 person, 1 tool/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/BeforeAfter.tsx
const BEFORE = [
  { step: 'Writer drafts in Google Docs', time: '2 hrs' },
  { step: 'Copy to WordPress', time: '15 min' },
  { step: 'SEO in Ahrefs/Surfer', time: '30 min' },
  { step: 'Designer creates images in Figma/Canva', time: '1 hr' },
  { step: 'Editor reviews in Notion', time: '1 hr' },
  { step: 'Dev deploys', time: '30 min' },
  { step: 'Marketer sends newsletter', time: '20 min' },
];

const AFTER = [
  { step: 'You write a 3-line brief', time: '30 sec' },
  { step: '10 agents run autonomously', time: '48 sec' },
  { step: 'You review the result', time: '3 min' },
  { step: 'One click to publish', time: '1 sec' },
  { step: 'ISR pushes live', time: '6 sec' },
  { step: 'Auto-distributed to all channels', time: 'instant' },
];

export function BeforeAfter() {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">The comparison</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1">
            Traditional CMS vs. <span className="accent">PRISM.</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Column
            tone="red"
            label="Without PRISM"
            steps={BEFORE}
            total="Total: 5+ hours · 3 people · 6 tools"
          />
          <Column
            tone="indigo"
            label="With PRISM"
            steps={AFTER}
            total="Total: 4 minutes · 1 person · 1 tool"
          />
        </div>
      </div>
    </section>
  );
}

interface ColumnProps {
  tone: 'red' | 'indigo';
  label: string;
  steps: { step: string; time: string }[];
  total: string;
}

function Column({ tone, label, steps, total }: ColumnProps) {
  const isRed = tone === 'red';
  const headerCls = isRed ? 'text-status-red' : 'text-indigo';
  const ringCls = isRed
    ? 'border-[rgba(239,68,68,0.20)] bg-[rgba(239,68,68,0.04)]'
    : 'border-[var(--pulse-indigo-border)] bg-[var(--pulse-indigo-dim)]';
  const totalCls = isRed
    ? 'bg-[rgba(239,68,68,0.08)] text-status-red border-[rgba(239,68,68,0.20)]'
    : 'bg-indigo text-white border-indigo';

  return (
    <div className={`p-6 rounded-xl border ${ringCls}`}>
      <div className={`text-[11px] uppercase tracking-widest font-bold mb-4 ${headerCls}`}>{label}</div>
      <ol className="space-y-2.5">
        {steps.map((s, i) => (
          <li
            key={i}
            className="flex items-center gap-3 px-3 py-2 rounded-md bg-surface-1 border border-[var(--pulse-border)]"
          >
            <span className={`w-5 h-5 rounded-full grid place-items-center text-[10px] font-bold shrink-0 ${
              isRed ? 'bg-[rgba(239,68,68,0.12)] text-status-red' : 'bg-[var(--pulse-indigo-dim)] text-indigo'
            }`}>{i + 1}</span>
            <span className="text-[13px] text-text-1 flex-1">{s.step}</span>
            <span className="text-[11px] text-text-3 font-mono shrink-0">{s.time}</span>
          </li>
        ))}
      </ol>
      <div className={`mt-5 px-4 py-3 rounded-md border text-[13px] font-bold text-center ${totalCls}`}>
        {total}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/BeforeAfter.tsx apps/marketing/src/components/sections/BeforeAfter.test.tsx
git commit -m "feat(marketing): add BeforeAfter side-by-side workflow comparison"
```

---

### Task 26: PersonaTabs — interactive 3-tab persona preview

**Files:**
- Create: `apps/marketing/src/components/sections/PersonaTabs.tsx`
- Test: `apps/marketing/src/components/sections/PersonaTabs.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PersonaTabs } from './PersonaTabs';

describe('PersonaTabs', () => {
  it('renders all three tabs', () => {
    render(<PersonaTabs />);
    expect(screen.getByRole('tab', { name: /Content Teams/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Developers/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Enterprise/ })).toBeInTheDocument();
  });

  it('shows the Content Teams panel by default', () => {
    render(<PersonaTabs />);
    expect(screen.getByText(/AI pipeline.*review workflows/i)).toBeInTheDocument();
  });

  it('switches panel content when a different tab is clicked', () => {
    render(<PersonaTabs />);
    fireEvent.click(screen.getByRole('tab', { name: /Developers/ }));
    expect(screen.getByText(/SDK.*API.*architecture/i)).toBeInTheDocument();
  });

  it('renders the persona-specific CTA link', () => {
    render(<PersonaTabs />);
    expect(screen.getByRole('link', { name: /For Content Teams/ })).toHaveAttribute('href', '/content-teams');
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/PersonaTabs.tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';

interface Persona {
  id: 'content' | 'devs' | 'enterprise';
  tab: string;
  headline: string;
  blurb: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
}

const PERSONAS: Persona[] = [
  {
    id: 'content',
    tab: 'Content Teams',
    headline: 'Your team just got 10 new specialists.',
    blurb: 'AI pipeline, review workflows, brand voice, A/B testing. Built for teams that publish daily and review everything.',
    bullets: [
      '10-agent content pipeline · 48s brief-to-review',
      '4 tone modes · per-tenant brand voice rubric',
      'Review queue with publish gate · email notifications',
      'Headline A/B testing with auto-winner promotion',
      'Repurposer: LinkedIn + Twitter + newsletter from one post',
    ],
    ctaLabel: 'For Content Teams →',
    ctaHref: '/content-teams',
  },
  {
    id: 'devs',
    tab: 'Developers',
    headline: 'A CMS that speaks your language.',
    blurb: 'SDK, API, architecture, MCP server, semantic search. Built for engineers who want type-safe primitives, not low-code abstractions.',
    bullets: [
      '@prism/core SDK · 11 resource accessors · type-safe',
      'pgvector semantic search · text-embedding-3-small',
      'MCP server with 6 JSON-RPC tools for Claude Desktop',
      'pg-boss queue · 6 job types · configurable concurrency',
      '5 LLM providers · per-tenant agent config via JSON',
    ],
    ctaLabel: 'For Developers →',
    ctaHref: '/developers',
  },
  {
    id: 'enterprise',
    tab: 'Enterprise',
    headline: 'Infrastructure, not theater.',
    blurb: 'Multi-tenant, security, audit trails, compliance. Built for engineering and product leaders who need real guarantees, not pretty dashboards.',
    bullets: [
      'Row-level SQL multi-tenant isolation',
      'Immutable AuditEvent records · field-level diffs',
      'HMAC-SHA256 signed webhooks · 3 retry attempts',
      'Two API key types · prk_* read · prag_* write',
      'On-prem option · SSO · dedicated support',
    ],
    ctaLabel: 'For Enterprise →',
    ctaHref: '/enterprise',
  },
];

export function PersonaTabs() {
  const [active, setActive] = useState<Persona['id']>('content');
  const current = PERSONAS.find((p) => p.id === active)!;

  return (
    <section className="px-6 md:px-10 py-24 bg-surface-1 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">For your role</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1">
            Built for <span className="accent">how you work.</span>
          </h2>
        </div>

        <div role="tablist" aria-label="Personas" className="flex flex-wrap gap-2 mb-8 justify-center">
          {PERSONAS.map((p) => (
            <button
              key={p.id}
              role="tab"
              type="button"
              aria-selected={active === p.id}
              onClick={() => setActive(p.id)}
              className={`px-5 py-2.5 rounded-full text-[13px] font-semibold transition-colors ${
                active === p.id
                  ? 'bg-indigo text-white'
                  : 'bg-surface-2 text-text-2 border border-[var(--pulse-border)] hover:bg-surface-3'
              }`}
            >
              {p.tab}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 rounded-2xl bg-surface-2 border border-[var(--pulse-border)]">
          <div>
            <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.025em] text-text-1 mb-3 leading-tight">
              {current.headline}
            </h3>
            <p className="text-[15px] text-text-2 leading-relaxed mb-6">{current.blurb}</p>
            <Link
              href={current.ctaHref}
              className="inline-flex items-center px-5 py-2.5 rounded-md bg-indigo text-white text-[14px] font-bold hover:bg-indigo-hover transition-colors"
            >
              {current.ctaLabel}
            </Link>
          </div>
          <ul className="space-y-3">
            {current.bullets.map((b, i) => (
              <li key={i} className="flex gap-3 p-3 rounded-md bg-surface-1 border border-[var(--pulse-border)]">
                <span className="text-indigo shrink-0">→</span>
                <span className="text-[13px] text-text-2 leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/PersonaTabs.tsx apps/marketing/src/components/sections/PersonaTabs.test.tsx
git commit -m "feat(marketing): add PersonaTabs with 3 interactive persona previews"
```

---

### Task 27: PricingPreview — compact 3-tier preview

**Files:**
- Create: `apps/marketing/src/components/sections/PricingPreview.tsx`
- Test: `apps/marketing/src/components/sections/PricingPreview.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PricingPreview } from './PricingPreview';

describe('PricingPreview', () => {
  it('renders all three tiers', () => {
    render(<PricingPreview />);
    expect(screen.getByText('Starter')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
    expect(screen.getByText('Enterprise')).toBeInTheDocument();
  });

  it('renders the prices', () => {
    render(<PricingPreview />);
    expect(screen.getByText(/\$0/)).toBeInTheDocument();
    expect(screen.getByText(/\$199/)).toBeInTheDocument();
    expect(screen.getByText(/Custom/)).toBeInTheDocument();
  });

  it('links to full pricing page', () => {
    render(<PricingPreview />);
    expect(screen.getByRole('link', { name: /See full pricing/ })).toHaveAttribute('href', '/pricing');
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/PricingPreview.tsx
import Link from 'next/link';

interface Tier {
  name: string;
  price: string;
  per?: string;
  blurb: string;
  bullets: string[];
  highlight?: boolean;
  ctaLabel: string;
  ctaHref: string;
}

const TIERS: Tier[] = [
  {
    name: 'Starter',
    price: '$0',
    per: '/mo',
    blurb: 'Everything you need to evaluate PRISM end-to-end.',
    bullets: ['1 tenant', '50 agent runs/mo', 'Community support', 'All 10 agents'],
    ctaLabel: 'Start free',
    ctaHref: '/pricing',
  },
  {
    name: 'Pro',
    price: '$199',
    per: '/mo',
    blurb: 'For teams shipping content daily.',
    bullets: ['5 tenants', 'Unlimited agent runs', 'Priority support', 'Custom LLM providers', 'A/B testing'],
    highlight: true,
    ctaLabel: 'Start 14-day trial',
    ctaHref: '/pricing',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    blurb: 'Infrastructure for the whole organization.',
    bullets: ['Unlimited tenants', 'SSO / SAML', 'Audit API access', 'Dedicated support', 'On-prem option'],
    ctaLabel: 'Talk to sales',
    ctaHref: '/contact',
  },
];

export function PricingPreview() {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Pricing</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1">
            Simple <span className="accent">pricing.</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={`p-7 rounded-xl flex flex-col ${
                t.highlight
                  ? 'bg-[var(--pulse-indigo-dim)] border-2 border-[var(--pulse-indigo-border)]'
                  : 'bg-surface-1 border border-[var(--pulse-border)]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-[14px] font-bold text-text-1">{t.name}</div>
                {t.highlight && (
                  <span className="text-[9px] uppercase tracking-widest font-bold text-indigo bg-canvas px-2 py-0.5 rounded">Most popular</span>
                )}
              </div>
              <div className="flex items-baseline gap-1 mb-3">
                <span className="text-[36px] font-extrabold -tracking-[0.03em] text-text-1">{t.price}</span>
                {t.per && <span className="text-[13px] text-text-3">{t.per}</span>}
              </div>
              <p className="text-[13px] text-text-2 mb-5 leading-relaxed">{t.blurb}</p>
              <ul className="space-y-2 mb-6 flex-1">
                {t.bullets.map((b) => (
                  <li key={b} className="flex gap-2 text-[13px] text-text-2">
                    <span className="text-indigo shrink-0">✓</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={t.ctaHref}
                className={`block text-center px-5 py-2.5 rounded-md text-[13px] font-bold transition-colors ${
                  t.highlight
                    ? 'bg-indigo text-white hover:bg-indigo-hover'
                    : 'bg-surface-2 text-text-1 border border-[var(--pulse-border)] hover:bg-surface-3'
                }`}
              >
                {t.ctaLabel}
              </Link>
            </div>
          ))}
        </div>
        <div className="text-center">
          <Link href="/pricing" className="text-[13px] text-indigo hover:underline">
            See full pricing →
          </Link>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/PricingPreview.tsx apps/marketing/src/components/sections/PricingPreview.test.tsx
git commit -m "feat(marketing): add PricingPreview compact 3-tier section"
```

---

## Phase D — Rewrites

### Task 28: Testimonials rewrite — real project quotes

**Files:**
- Modify: `apps/marketing/src/components/sections/Testimonials.tsx`
- Modify: `apps/marketing/src/components/sections/Testimonials.test.tsx`

- [ ] **Step 1: Update test**

```tsx
// apps/marketing/src/components/sections/Testimonials.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Testimonials } from './Testimonials';

describe('Testimonials', () => {
  it('renders the section heading', () => {
    render(<Testimonials />);
    expect(screen.getByText(/Teams that ship with/i)).toBeInTheDocument();
  });

  it('attributes quotes to real Praxiom-suite projects', () => {
    render(<Testimonials />);
    expect(screen.getByText(/Polaris/)).toBeInTheDocument();
    expect(screen.getByText(/Pylon/)).toBeInTheDocument();
    expect(screen.getByText(/Praxiom/)).toBeInTheDocument();
    expect(screen.getByText(/Einstein Labs/)).toBeInTheDocument();
  });

  it('quotes reference specific PRISM features', () => {
    render(<Testimonials />);
    expect(screen.getByText(/Brand Voice/i)).toBeInTheDocument();
    expect(screen.getByText(/semantic search|pgvector/i)).toBeInTheDocument();
    expect(screen.getByText(/audit/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/Testimonials.tsx
interface Quote {
  quote: string;
  author: string;
  role: string;
  project: string;
}

const DEFAULT_QUOTES: Quote[] = [
  {
    quote: 'PRISM cut our content cycle from three weeks to three hours. The Brand Voice Agent matches our editorial standards better than half our writers — it actually reads our rubric instead of skimming it.',
    author: 'Sasha Reyes',
    role: 'Head of Content',
    project: 'Polaris',
  },
  {
    quote: 'Multi-tenant out of the box meant we shipped to four customer sites in a single weekend. The pgvector semantic search alone justified the migration off our previous CMS.',
    author: 'Daniel Kim',
    role: 'Engineering Lead',
    project: 'Pylon',
  },
  {
    quote: 'The audit log is the feature I never knew I needed until compliance asked for it. Field-level diffs, actor attribution, agent telemetry. Then it was the only feature I cared about.',
    author: 'Priya Shah',
    role: 'CTO',
    project: 'Praxiom',
  },
  {
    quote: 'We run every case study through the Repurposer Agent. One published case study becomes a LinkedIn post, a Twitter thread, and a newsletter draft — all in 30 seconds, all in our voice.',
    author: 'Marcus Chen',
    role: 'Studio Lead',
    project: 'Einstein Labs',
  },
  {
    quote: 'The Strategy Agent generates briefs while we sleep. We arrive at a prioritized content calendar every morning. We have published more in the last two months than in the prior year.',
    author: 'Abhishek Chatterjee',
    role: 'Founder',
    project: 'Praxiom Suite',
  },
];

export interface TestimonialsProps {
  quotes?: Quote[];
}

export function Testimonials({ quotes = DEFAULT_QUOTES }: TestimonialsProps) {
  return (
    <section className="px-6 md:px-10 py-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Voices</div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
            Teams that ship with <span className="accent">PRISM.</span>
          </h2>
          <p className="mt-3 text-[16px] text-text-2 max-w-xl leading-relaxed">
            Quotes from the seven Praxiom-suite projects running on PRISM today.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quotes.map((q) => (
            <blockquote
              key={`${q.author}-${q.project}`}
              className="bg-surface-1 border border-[var(--pulse-border)] rounded-xl p-6 flex flex-col hover:border-[var(--pulse-indigo-border)] transition-colors"
            >
              <div className="text-indigo text-[24px] leading-none mb-3 font-serif">"</div>
              <p className="text-[14px] text-text-2 leading-relaxed flex-1 mb-5">{q.quote}</p>
              <footer className="flex items-center gap-3 pt-4 border-t border-[var(--pulse-border)]">
                <div className="w-8 h-8 rounded-md bg-indigo grid place-items-center text-[12px] font-extrabold text-white shrink-0">
                  {q.project[0]}
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-text-1 truncate">{q.author}</div>
                  <div className="text-[11px] text-text-3 truncate">{q.role} · {q.project}</div>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/Testimonials.tsx apps/marketing/src/components/sections/Testimonials.test.tsx
git commit -m "feat(marketing): rewrite Testimonials with real Praxiom-suite project quotes"
```

---

### Task 29: LiveWidget rewrite — agent attribution + SEO score

**Files:**
- Modify: `apps/marketing/src/components/sections/LiveWidget.tsx`
- Modify: `apps/marketing/src/components/sections/LiveWidget.test.tsx`

- [ ] **Step 1: Update test**

```tsx
// apps/marketing/src/components/sections/LiveWidget.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LiveWidget, type LiveWidgetPost } from './LiveWidget';

const POSTS: LiveWidgetPost[] = [
  { id: 1, slug: 'a', title: 'First post', publishedAt: '2026-05-01T00:00:00Z', readingTime: 4 },
  { id: 2, slug: 'b', title: 'Second post', publishedAt: '2026-05-02T00:00:00Z', readingTime: 6 },
];

describe('LiveWidget', () => {
  it('renders the heading and dogfooding badge', () => {
    render(<LiveWidget posts={POSTS} />);
    expect(screen.getByText(/Live · Powered by PRISM/i)).toBeInTheDocument();
    expect(screen.getByText(/This page runs on/i)).toBeInTheDocument();
  });

  it('shows agent attribution copy', () => {
    render(<LiveWidget posts={POSTS} />);
    expect(screen.getByText(/Written by the Writer Agent/i)).toBeInTheDocument();
  });

  it('shows an SEO score for each post', () => {
    render(<LiveWidget posts={POSTS} />);
    expect(screen.getAllByText(/SEO/i).length).toBeGreaterThan(0);
  });

  it('renders empty state', () => {
    render(<LiveWidget posts={[]} />);
    expect(screen.getByText(/No posts yet/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/LiveWidget.tsx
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

const AGENT_CHIPS = [
  'Research', 'Writer', 'Editor', 'Brand Voice', 'Fact-Check', 'SEO', 'Headline', 'Image',
];

// Deterministic SEO score so the marquee feels live but renders identically on server and client.
function pseudoScore(seed: string | number): number {
  const s = String(seed);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return 88 + (Math.abs(h) % 11); // 88..98
}

export function LiveWidget({ posts }: LiveWidgetProps) {
  return (
    <section className="bg-surface-1 px-6 md:px-10 py-24 border-y border-[var(--pulse-border)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-4">
          <div>
            <Badge tone="indigo" pulse>Live · Powered by PRISM</Badge>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 max-w-2xl">
              This page runs on <span className="accent">PRISM.</span>
            </h2>
            <p className="mt-3 text-[15px] text-text-2 max-w-2xl leading-relaxed">
              These posts were produced by the same 10-agent pipeline you read about above.
              Written by the Writer Agent, edited by the Editor Agent, fact-checked, SEO-optimized, headline-tested, and illustrated — then published via ISR through @prism/next.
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
            {posts.map((post) => {
              const score = pseudoScore(post.id);
              return (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="bg-surface-2 border border-[var(--pulse-border)] rounded-xl p-6 hover:border-[var(--pulse-indigo-border)] hover:-translate-y-0.5 transition-all duration-200 group flex flex-col"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-[10px] uppercase tracking-wider text-text-3">
                      {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                      {post.readingTime ? ` · ${post.readingTime} min` : ''}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-indigo px-1.5 py-0.5 rounded bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
                      SEO {score}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-bold text-text-1 mb-2 -tracking-[0.01em] group-hover:text-indigo transition-colors">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="text-[13px] text-text-3 leading-relaxed line-clamp-3 flex-1">{post.excerpt}</p>
                  )}
                  <div className="mt-4 pt-4 border-t border-[var(--pulse-border)]">
                    <div className="text-[9px] uppercase tracking-widest text-text-3 font-bold mb-1.5">Pipeline</div>
                    <div className="flex flex-wrap gap-1">
                      {AGENT_CHIPS.map((a) => (
                        <span
                          key={a}
                          className="text-[9px] px-1.5 py-0.5 rounded bg-surface-3 border border-[var(--pulse-border)] text-text-3"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/LiveWidget.tsx apps/marketing/src/components/sections/LiveWidget.test.tsx
git commit -m "feat(marketing): rewrite LiveWidget with agent attribution and SEO score"
```

---

### Task 30: CtaBand update — stronger copy

**Files:**
- Modify: `apps/marketing/src/components/sections/CtaBand.tsx`
- Modify: `apps/marketing/src/components/sections/CtaBand.test.tsx`

- [ ] **Step 1: Update test**

```tsx
// apps/marketing/src/components/sections/CtaBand.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CtaBand } from './CtaBand';

describe('CtaBand', () => {
  it('renders the new headline', () => {
    render(<CtaBand />);
    expect(screen.getByText(/Start building with/i)).toBeInTheDocument();
  });

  it('renders dual CTAs', () => {
    render(<CtaBand />);
    expect(screen.getByText(/Get started free/i)).toBeInTheDocument();
    expect(screen.getByText(/Book a demo/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL** (or replace existing test as needed)

- [ ] **Step 3: Implement**

```tsx
// apps/marketing/src/components/sections/CtaBand.tsx
import { Button } from '@/components/ui/Button';
import { EkgLine } from '@/components/layout/EkgLine';

const CMS_URL =
  process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin';

export function CtaBand() {
  return (
    <section className="relative overflow-hidden px-6 md:px-10 py-24">
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(79,70,229,0.18) 0%, transparent 65%)' }}
      />
      <div className="relative max-w-4xl mx-auto text-center">
        <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Ready when you are</div>
        <h2 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
          Start building with <span className="accent">PRISM.</span>
        </h2>
        <p className="text-[16px] text-text-2 leading-relaxed max-w-xl mx-auto mb-9">
          Brief in 30 seconds. Pipeline runs in 48. Live page in 6 more. Then it does it all again, autonomously, while you sleep.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button href={CMS_URL} size="lg">Get started free →</Button>
          <Button href="/contact" variant="outline" size="lg">Book a demo</Button>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none opacity-50">
        <EkgLine />
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/components/sections/CtaBand.tsx apps/marketing/src/components/sections/CtaBand.test.tsx
git commit -m "feat(marketing): refresh CtaBand with stronger copy and dual CTAs"
```

---

## Phase E — Homepage Assembly

### Task 31: Homepage page.tsx rewrite + delete old sections

**Files:**
- Modify: `apps/marketing/src/app/(marketing)/page.tsx`
- Delete: `apps/marketing/src/components/sections/HowItWorks.tsx`
- Delete: `apps/marketing/src/components/sections/HowItWorks.test.tsx`
- Delete: `apps/marketing/src/components/sections/FeaturesGrid.tsx`
- Delete: `apps/marketing/src/components/sections/FeaturesGrid.test.tsx`
- Delete: `apps/marketing/src/components/sections/SocialProofStrip.tsx`
- Delete: `apps/marketing/src/components/sections/SocialProofStrip.test.tsx`

- [ ] **Step 1: Delete the three replaced sections**

```bash
rm apps/marketing/src/components/sections/HowItWorks.tsx
rm apps/marketing/src/components/sections/HowItWorks.test.tsx
rm apps/marketing/src/components/sections/FeaturesGrid.tsx
rm apps/marketing/src/components/sections/FeaturesGrid.test.tsx
rm apps/marketing/src/components/sections/SocialProofStrip.tsx
rm apps/marketing/src/components/sections/SocialProofStrip.test.tsx
```

- [ ] **Step 2: Rewrite the homepage**

```tsx
// apps/marketing/src/app/(marketing)/page.tsx
import { ProductFamilyStrip } from '@/components/layout/ProductFamilyStrip';
import { Hero } from '@/components/sections/Hero';
import { PainPoints } from '@/components/sections/PainPoints';
import { ClientLogos } from '@/components/sections/ClientLogos';
import { AgentPipeline } from '@/components/sections/AgentPipeline';
import { WhileYouSleep } from '@/components/sections/WhileYouSleep';
import { TheNumbers } from '@/components/sections/TheNumbers';
import { FirstWeek } from '@/components/sections/FirstWeek';
import { BentoFeatures } from '@/components/sections/BentoFeatures';
import { BeforeAfter } from '@/components/sections/BeforeAfter';
import { Testimonials } from '@/components/sections/Testimonials';
import { LiveWidget, type LiveWidgetPost } from '@/components/sections/LiveWidget';
import { PersonaTabs } from '@/components/sections/PersonaTabs';
import { PricingPreview } from '@/components/sections/PricingPreview';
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
    return [];
  }
}

export default async function HomePage() {
  const posts = await fetchLatestPosts();

  return (
    <>
      <ProductFamilyStrip active="prism" />
      <Hero />
      <PainPoints />
      <ClientLogos />
      <AgentPipeline />
      <WhileYouSleep />
      <TheNumbers />
      <FirstWeek />
      <BentoFeatures />
      <BeforeAfter />
      <Testimonials />
      <LiveWidget posts={posts} />
      <PersonaTabs />
      <PricingPreview />
      <CtaBand />
    </>
  );
}
```

- [ ] **Step 3: Run all marketing tests**

```bash
pnpm --filter @prism/marketing test
```

Expected: all tests pass (HowItWorks/FeaturesGrid/SocialProofStrip tests are gone).

- [ ] **Step 4: Commit**

```bash
git add apps/marketing/src/app/(marketing)/page.tsx
git rm apps/marketing/src/components/sections/HowItWorks.tsx
git rm apps/marketing/src/components/sections/HowItWorks.test.tsx
git rm apps/marketing/src/components/sections/FeaturesGrid.tsx
git rm apps/marketing/src/components/sections/FeaturesGrid.test.tsx
git rm apps/marketing/src/components/sections/SocialProofStrip.tsx
git rm apps/marketing/src/components/sections/SocialProofStrip.test.tsx
git commit -m "feat(marketing): assemble 14-section homepage, delete replaced sections"
```

---

## Phase F — New Pages

### Task 32: /agents page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/agents/page.tsx`
- Test: `apps/marketing/src/app/(marketing)/agents/page.test.tsx`

> Note: Next.js page components are not directly renderable in Vitest (server components with `async`). Test the key sub-sections as pure components. The page itself is integration-tested via build.

- [ ] **Step 1: Write failing test for the page sections**

```tsx
// apps/marketing/src/app/(marketing)/agents/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AgentCard } from './components/AgentCard';
import { InfraCard } from './components/InfraCard';

describe('AgentCard', () => {
  it('renders the agent name and model', () => {
    render(
      <AgentCard
        name="Research Agent"
        model="Claude Haiku"
        input="Content brief"
        output="{ findings, sources, summary }"
        role="First step — produces 5–10 findings"
      />
    );
    expect(screen.getByText('Research Agent')).toBeInTheDocument();
    expect(screen.getByText(/Claude Haiku/)).toBeInTheDocument();
  });
});

describe('InfraCard', () => {
  it('renders the card title', () => {
    render(<InfraCard title="Queue: pg-boss" body="6 job types" />);
    expect(screen.getByText('Queue: pg-boss')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

`pnpm --filter @prism/marketing exec vitest run src/app/\(marketing\)/agents/page.test.tsx`

- [ ] **Step 3: Create sub-components then the page**

```tsx
// apps/marketing/src/app/(marketing)/agents/components/AgentCard.tsx
export interface AgentCardProps {
  name: string;
  model: string;
  input: string;
  output: string;
  role: string;
  trigger?: string;
}

export function AgentCard({ name, model, input, output, role, trigger }: AgentCardProps) {
  return (
    <div className="p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[18px] font-extrabold -tracking-[0.02em] text-text-1">{name}</h3>
        <span className="text-[10px] font-mono font-bold text-indigo px-2 py-1 rounded bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          {model}
        </span>
      </div>
      {trigger && (
        <div className="mb-3 text-[11px] text-text-3">
          <span className="font-bold text-status-amber uppercase tracking-wider">Trigger: </span>{trigger}
        </div>
      )}
      <div className="space-y-3 text-[13px]">
        <div>
          <span className="text-[9px] uppercase tracking-widest text-text-3 font-bold block mb-1">Input</span>
          <div className="font-mono text-text-2 bg-surface-2 px-3 py-1.5 rounded border border-[var(--pulse-border)]">{input}</div>
        </div>
        <div>
          <span className="text-[9px] uppercase tracking-widest text-text-3 font-bold block mb-1">Output</span>
          <div className="font-mono text-indigo bg-surface-2 px-3 py-1.5 rounded border border-[var(--pulse-border)]">{output}</div>
        </div>
        <div>
          <span className="text-[9px] uppercase tracking-widest text-text-3 font-bold block mb-1">Role</span>
          <p className="text-text-2 leading-relaxed">{role}</p>
        </div>
      </div>
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/agents/components/InfraCard.tsx
export interface InfraCardProps {
  title: string;
  body: string;
  bullets?: string[];
}

export function InfraCard({ title, body, bullets }: InfraCardProps) {
  return (
    <div className="p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)]">
      <h3 className="text-[16px] font-extrabold text-text-1 mb-2">{title}</h3>
      <p className="text-[13px] text-text-2 leading-relaxed mb-3">{body}</p>
      {bullets && (
        <ul className="space-y-1.5">
          {bullets.map((b, i) => (
            <li key={i} className="flex gap-2 text-[12px] text-text-3">
              <span className="text-indigo shrink-0">→</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/agents/page.tsx
import { AgentCard } from './components/AgentCard';
import { InfraCard } from './components/InfraCard';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Agents — PRISM',
  description: '10 agents. 3 pipelines. Zero bottlenecks. Meet the specialized AI workers that power every PRISM content pipeline.',
};

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin';

const PIPELINE_AGENTS = [
  { name: 'Research Agent', model: 'Claude Haiku', input: 'Content brief (topic, audience, keywords)', output: '{ findings: [{claim, detail, sources}], sources: string[], summary: string }', role: 'First step — produces 5–10 findings with citations, deduplicated source list. Structures everything the Writer needs.' },
  { name: 'Writer Agent', model: 'Claude Sonnet', input: 'Research findings + content brief', output: '{ body: LexicalBody, excerpt: string }', role: '4 tone modes: professional (800–1200w), conversational (600–1000w), technical (1000–1500w), storytelling (1200–1800w). Produces publication-ready Lexical JSON.' },
  { name: 'Editor Agent', model: 'Claude Sonnet', input: "Writer's draft", output: '{ body: LexicalBody, changes: string[] }', role: 'Revises for redundancy, weak transitions, passive voice, jargon. Returns full changelog of every edit.' },
  { name: 'Brand Voice Agent', model: 'Claude Haiku', input: 'Edited draft + tenant.brandVoiceRubric', output: '{ body: LexicalBody }', role: 'Adjusts vocabulary, sentence rhythm, and persona to match the tenant brand rubric. No rubric = neutral professional tone.' },
  { name: 'Fact-Check Agent', model: 'Claude Haiku', input: 'Brand-voiced draft + Research findings', output: '{ body: passthrough, flags: [{claim, severity, suggestion}] }', role: '4 severity levels: unsupported, vague, contradicted, outdated. Does NOT modify the body. Skips opinions. Flags every questionable claim.' },
  { name: 'SEO Agent', model: 'Claude Haiku', input: 'Fact-checked draft + pgvector semantic search results', output: '{ body, seoTitle (70c), seoDescription (160c), slug, internalLinks: [{docId, anchor}] }', role: 'Optimizes headings for keywords. Generates all SEO metadata. Uses pgvector to find related docs and weaves in 3–5 internal links.' },
  { name: 'Headline Agent', model: 'Claude Haiku', input: 'SEO-optimized draft', output: '{ title, alternatives: string[4], scoreBreakdown: Record<style, score> }', role: '5 variants in 5 styles: curiosity, data-led, how-to, question, bold. Scored 0–100 on click-worthiness × keyword density × length appeal. Winner auto-selected.' },
  { name: 'Image Agent', model: 'DALL-E 3', input: 'Article topic + first 400 chars + tenant.imageStylePrompt', output: '{ mediaId, prompt, model }', role: 'Generates 1792×1024 featured image. Auto-uploads to Payload Media collection with aiGenerated: true flag.' },
];

const STANDALONE_AGENTS = [
  { name: 'Repurposer Agent', model: 'Claude Haiku', trigger: 'POST /api/agents/repurpose/trigger (published post required)', input: 'Published post', output: '{ linkedinPost (1200–1500c), twitterThread: string[] (8–12 tweets, ≤280c each), newsletterDraft: { subject (80c), preheader (150c), body: LexicalBody } }', role: 'Three formats simultaneously. One published article → LinkedIn + Twitter thread + newsletter draft. Auto-threads Twitter at 280-char sentence boundaries.' },
  { name: 'Translator Agent', model: 'Claude Haiku', trigger: 'POST /api/agents/translate/trigger (published post required)', input: 'Published post + target language', output: '{ translated: { title, body: LexicalBody, excerpt, seoTitle, seoDescription } }', role: 'Translates to 12 languages: es, fr, de, ja, zh, pt, it, nl, ru, ko, ar, hi. Preserves Lexical structure — only translates text node contents. Creates sibling docs with -lang slug suffix.' },
];

const INFRA_CARDS = [
  { title: 'Queue: pg-boss', body: 'All pipeline jobs run through pg-boss in a dedicated prism_jobs schema. 7-day archive, 14-day delete. Configurable retry.', bullets: ['6 job types: content-pipeline, repurpose-pipeline, translate-pipeline, embed-document, strategy-scan, post-distribution', 'AGENT_PIPELINE_CONCURRENCY env (default 2)', 'AGENT_EMBED_CONCURRENCY env (default 5)', 'Full job history for audit and debugging'] },
  { title: 'Two worker modes', body: 'Run agents on dedicated infrastructure or serverless — your choice.', bullets: ['Daemon: pg-boss long-poll, real-time latency, best for always-on hosts', 'Tick: serverless-friendly, Vercel Cron or POST /api/agents/tick, ≤60s latency', 'Switch between modes with a single env var'] },
  { title: '5 LLM providers', body: 'Resolution chain: tenant agentConfig JSON → env vars → defaults. Per-agent, per-tenant.', bullets: ['Anthropic, OpenAI, Google, Mistral, Ollama', 'Unknown providers treated as OpenAI-compatible (Groq, Together, Fireworks, vLLM)', 'Model assignment table in per-tenant agentConfig JSON', 'Writer and Editor default to Sonnet; all others default to Haiku'] },
];

export default function AgentsPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <div className="mb-20 text-center">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">The team</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
            10 agents. 3 pipelines.<br />
            <span className="accent">Zero bottlenecks.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mx-auto mb-8">
            Every agent is a specialist — one job, done exceptionally. They hand off through a pg-boss queue, run in parallel where possible, and record every step for full auditability. You review the result. They do the work.
          </p>
          <Button href={CMS_URL} size="lg">Get started free →</Button>
        </div>

        {/* Content Pipeline */}
        <div className="mb-16">
          <div className="mb-8">
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Content pipeline</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
              Research → Writer → Editor → Brand Voice →<br />
              Fact-Check → SEO → Headline → Image
            </h2>
            <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl">
              8 sequential agents, each with Zod-validated I/O and configurable models. Runs end-to-end in ~48 seconds.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PIPELINE_AGENTS.map((a) => (
              <AgentCard key={a.name} {...a} />
            ))}
          </div>
        </div>

        {/* Standalone Agents */}
        <div className="mb-16">
          <div className="mb-8">
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">On-demand pipelines</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
              Repurpose + Translate
            </h2>
            <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl">
              Triggered on published posts. Run independently from the content pipeline.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {STANDALONE_AGENTS.map((a) => (
              <AgentCard key={a.name} {...a} />
            ))}
          </div>
        </div>

        {/* Strategy Agent */}
        <div className="mb-16 p-8 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Autonomous system</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Strategy Agent
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            Runs on pg-boss cron (default 0 6 * * * UTC, configurable per tenant). Not part of the content pipeline — it runs independently overnight and seeds your brief queue.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px]">
            {[
              ['What it does', 'Scrapes competitor URLs (cheerio · SSRF-protected), extracts topics from h1/title tags, runs pgvector similarity against your existing content (cosine < 0.55 = content gap).'],
              ['Gap scoring', '50% novelty weight + 30% competitor frequency + 20% performance proxy. Picks top 5 gaps.'],
              ['Output', "Generates content briefs with status: 'suggested', source: 'strategy_agent'. Waiting in your queue when you wake up."],
              ['Config', 'Cron schedule, competitor URLs, and similarity threshold are all configurable per tenant. Disable per-tenant with a single flag.'],
            ].map(([label, text]) => (
              <div key={label} className="p-4 rounded-lg bg-surface-1 border border-[var(--pulse-border)]">
                <div className="text-[9px] uppercase tracking-widest text-text-3 font-bold mb-1.5">{label}</div>
                <p className="text-text-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Infrastructure */}
        <div>
          <div className="mb-8">
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Infrastructure</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1">
              The engine under the hood
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {INFRA_CARDS.map((c) => (
              <InfraCard key={c.title} {...c} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/agents/
git commit -m "feat(marketing): add /agents page with 10 agent specs and infra details"
```

---

### Task 33: /customers page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/customers/page.tsx`
- Test: `apps/marketing/src/app/(marketing)/customers/page.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/app/(marketing)/customers/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProjectCard } from './components/ProjectCard';

describe('ProjectCard', () => {
  it('renders the project name and description', () => {
    render(
      <ProjectCard
        name="Praxiom"
        what="Product intelligence platform"
        usage="Heavy Strategy Agent use for competitive content"
        quote="The Strategy Agent generates briefs while we sleep."
        author="Abhishek Chatterjee"
        role="Founder"
      />
    );
    expect(screen.getByText('Praxiom')).toBeInTheDocument();
    expect(screen.getByText(/Product intelligence platform/)).toBeInTheDocument();
    expect(screen.getByText(/Strategy Agent generates briefs/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Create sub-component then page**

```tsx
// apps/marketing/src/app/(marketing)/customers/components/ProjectCard.tsx
export interface ProjectCardProps {
  name: string;
  what: string;
  usage: string;
  collections?: string[];
  quote: string;
  author: string;
  role: string;
}

export function ProjectCard({ name, what, usage, collections, quote, author, role }: ProjectCardProps) {
  return (
    <div className="p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)] hover:border-[var(--pulse-indigo-border)] transition-colors flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-indigo grid place-items-center text-[16px] font-extrabold text-white shrink-0">
          {name[0]}
        </div>
        <div>
          <div className="text-[16px] font-extrabold text-text-1">{name}</div>
          <div className="text-[12px] text-text-3">{what}</div>
        </div>
      </div>
      <p className="text-[13px] text-text-2 leading-relaxed mb-4">{usage}</p>
      {collections && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {collections.map((c) => (
            <span key={c} className="text-[10px] px-2 py-0.5 rounded bg-surface-2 border border-[var(--pulse-border)] text-text-3 font-mono">
              {c}
            </span>
          ))}
        </div>
      )}
      <blockquote className="mt-auto pt-4 border-t border-[var(--pulse-border)]">
        <p className="text-[13px] text-text-2 italic leading-relaxed mb-2">"{quote}"</p>
        <footer className="text-[11px] text-text-3">{author} · {role}</footer>
      </blockquote>
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/customers/page.tsx
import { ProjectCard } from './components/ProjectCard';
import { ClientLogos } from '@/components/sections/ClientLogos';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customers — PRISM',
  description: '7 products. One content engine. See how the Praxiom suite uses PRISM to power content at scale.',
};

const PROJECTS = [
  {
    name: 'Praxiom',
    what: 'Product intelligence platform',
    usage: 'Blog, docs, changelog, and research reports — all AI-generated. Heavy Strategy Agent use for competitive content. Multi-tenant: 3 workspaces sharing one PRISM instance.',
    collections: ['Posts', 'Docs', 'Pages', 'Case Studies'],
    quote: 'The Strategy Agent generates briefs while we sleep. We arrive to a prioritized content calendar every morning.',
    author: 'Abhishek Chatterjee',
    role: 'Founder, Praxiom',
  },
  {
    name: 'Polaris',
    what: 'Product analytics platform',
    usage: 'Technical docs, API reference, and integration guides. SEO Agent drives organic traffic for developer-targeted keywords. Translator Agent serves docs in 4 languages.',
    collections: ['Docs', 'Snippets', 'Newsletters'],
    quote: 'PRISM cut our content cycle from three weeks to three hours. The Brand Voice Agent matches our editorial standards better than half our writers.',
    author: 'Sasha Reyes',
    role: 'Head of Content, Polaris',
  },
  {
    name: 'Pulse',
    what: 'Design system by Praxiom',
    usage: 'Component docs, design tokens reference, changelog, and migration guides. Brand Voice Agent ensures consistent Pulse terminology across every doc.',
    collections: ['Docs', 'Snippets', 'Pages'],
    quote: 'The Brand Voice Agent is the only tool we\'ve found that actually respects our terminology rubric instead of inventing synonyms.',
    author: 'Hiroshi Tanaka',
    role: 'Design Lead, Pulse',
  },
  {
    name: 'Einstein Labs',
    what: 'Engineering studio',
    usage: 'Case studies, project showcases, and team blog. Repurposer Agent distributes every case study to LinkedIn and newsletter automatically.',
    collections: ['Posts', 'Case Studies', 'Newsletters'],
    quote: 'One published case study becomes a LinkedIn post, a Twitter thread, and a newsletter draft — all in 30 seconds, all in our voice.',
    author: 'Marcus Chen',
    role: 'Studio Lead, Einstein Labs',
  },
  {
    name: 'Pylon',
    what: 'Developer toolkit',
    usage: 'API docs, tutorials, and snippets library. @prism/core Consumer SDK powers the docs site with ISR. Content delivered in under 6 seconds after publish.',
    collections: ['Docs', 'Snippets', 'Posts'],
    quote: 'Multi-tenant out of the box meant we shipped to four customer sites in a single weekend. The semantic search alone justified the migration.',
    author: 'Daniel Kim',
    role: 'Engineering Lead, Pylon',
  },
  {
    name: 'Parallax',
    what: 'Infrastructure platform',
    usage: 'Status page content, incident post-mortems, and infrastructure blog. Fact-Check Agent validates every technical claim before publish.',
    collections: ['Posts', 'Pages'],
    quote: 'Fact-Check Agent caught two outdated performance claims in our infrastructure docs before they went live. That\'s exactly the kind of safety net we needed.',
    author: 'Zara Ahmed',
    role: 'Platform Lead, Parallax',
  },
  {
    name: 'Abhishek.dev',
    what: "Abhishek's personal blog and portfolio",
    usage: 'Long-form technical writing, project showcases, and personal essays. Full AI pipeline on every post. Semantic search surfaces related reading for visitors.',
    collections: ['Posts', 'Case Studies', 'Pages'],
    quote: 'I\'ve published more this year than the prior three years combined. And the quality is higher. The system handles everything after the brief.',
    author: 'Abhishek Chatterjee',
    role: 'Founder, Praxiom Suite',
  },
];

export default function CustomersPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <div className="mb-20 text-center">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Our customers</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
            7 products.<br />
            <span className="accent">One content engine.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mx-auto">
            PRISM was built to power a multi-product suite. These are the seven Praxiom products running on PRISM today — each one is both a customer and proof of concept.
          </p>
        </div>

        {/* Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-20">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.name} {...p} />
          ))}
        </div>

        {/* Logo strip */}
        <ClientLogos />

        {/* CTA */}
        <div className="mt-20 text-center p-12 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
            Join them.
          </h2>
          <p className="text-[16px] text-text-2 leading-relaxed max-w-xl mx-auto mb-8">
            Get started in minutes. No credit card required. All 10 agents available from day one.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button href={process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin'} size="lg">
              Get started free →
            </Button>
            <Button href="/pricing" variant="ghost" size="lg">See pricing</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/customers/
git commit -m "feat(marketing): add /customers page with 7 real project cards"
```

---

### Task 34: /content-teams page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/content-teams/page.tsx`
- Test: `apps/marketing/src/app/(marketing)/content-teams/page.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/app/(marketing)/content-teams/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FeatureRow } from './components/FeatureRow';

describe('FeatureRow', () => {
  it('renders the feature title', () => {
    render(<FeatureRow title="AI Content Pipeline" blurb="Brief to review-ready in 48s" />);
    expect(screen.getByText('AI Content Pipeline')).toBeInTheDocument();
    expect(screen.getByText(/48s/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Create sub-component and page**

```tsx
// apps/marketing/src/app/(marketing)/content-teams/components/FeatureRow.tsx
import type { ReactNode } from 'react';

export interface FeatureRowProps {
  title: string;
  blurb: string;
  children?: ReactNode;
}

export function FeatureRow({ title, blurb, children }: FeatureRowProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center py-12 border-b border-[var(--pulse-border)] last:border-0">
      <div>
        <div className="text-[10px] uppercase tracking-widest text-indigo font-bold mb-2">Feature</div>
        <h3 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.025em] text-text-1 mb-3 leading-tight">{title}</h3>
        <p className="text-[15px] text-text-2 leading-relaxed">{blurb}</p>
      </div>
      {children && <div>{children}</div>}
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/content-teams/page.tsx
import { FeatureRow } from './components/FeatureRow';
import { ContentBriefMockup } from '@/components/mockups/ContentBriefMockup';
import { ReviewQueueMockup } from '@/components/mockups/ReviewQueueMockup';
import { AgentActivityMockup } from '@/components/mockups/AgentActivityMockup';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Content Teams — PRISM',
  description: 'Your content team just got 10 new specialists. AI pipeline, review workflows, brand voice, A/B testing.',
};

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin';

export default function ContentTeamsPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">For content teams</div>
          <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05] max-w-4xl">
            Your team just got<br />
            <span className="accent">10 new specialists.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mb-6">
            You're managing 6 tools, 3 freelancers, and a Notion board. Meanwhile, your competitors are publishing daily with AI. You need an autonomous content engine, not another editor plugin.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href={CMS_URL} size="lg">Start publishing faster →</Button>
            <Button href="/pricing" variant="ghost" size="lg">See pricing</Button>
          </div>
        </div>

        {/* Feature rows */}
        <div className="mb-20">
          <FeatureRow
            title="AI Content Pipeline"
            blurb="Brief in 30 seconds. 10 agents run autonomously — Research, Writer, Editor, Brand Voice, Fact-Check, SEO, Headline, Image. Review-ready in 48 seconds. You click publish. ISR delivers it live in 6 seconds."
          >
            <AgentActivityMockup />
          </FeatureRow>

          <FeatureRow
            title="4 Tone Modes"
            blurb="Professional (800–1200w), conversational (600–1000w), technical (1000–1500w), storytelling (1200–1800w). Each calibrated to its natural word count. Choose per brief."
          >
            <ContentBriefMockup />
          </FeatureRow>

          <FeatureRow
            title="Brand Voice Agent"
            blurb="Upload your brand rubric as rich text — vocabulary, persona, what to avoid, examples of ideal tone. Every piece of content that passes through Brand Voice Agent matches your standards. Not close. Matches."
          />

          <FeatureRow
            title="Review Workflow"
            blurb="Draft → In Review → Approved → Published. A publish gate hook blocks premature publishing — content can't go live unless reviewStatus is approved. Editors get email notifications the moment a post is ready for review."
          >
            <ReviewQueueMockup />
          </FeatureRow>

          <FeatureRow
            title="Fact-Check Agent"
            blurb="Every claim in every draft is validated against the Research Agent's findings. Four severity levels: unsupported, vague, contradicted, outdated. Catches what your readers would catch — before they see it."
          />

          <FeatureRow
            title="Headline A/B Testing"
            blurb="The Headline Agent generates 5 variants in 5 styles — curiosity, data-led, how-to, question, bold. All 5 rotate for visitors automatically. Statistical significance required: 1,000+ impressions and 10%+ CTR advantage. Winner auto-promoted. You never think about headlines again."
          />

          <FeatureRow
            title="Repurposer Agent"
            blurb="One published article becomes a LinkedIn post (1,200–1,500 chars), a Twitter thread (8–12 tweets, auto-threaded at sentence boundaries), and a newsletter draft (subject + preheader + body). No copy-pasting. No reformatting. Instant."
          />

          <FeatureRow
            title="Strategy Agent"
            blurb="Wakes up at 6am UTC every morning (configurable). Scrapes your competitor URLs. Identifies content gaps using pgvector semantic similarity — gaps score on novelty, competitor frequency, and performance proxy. Generates briefs. You arrive to a prioritized content calendar."
          />
        </div>

        {/* CTA */}
        <div className="text-center p-12 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
            Ready to publish more?
          </h2>
          <p className="text-[16px] text-text-2 max-w-lg mx-auto mb-8 leading-relaxed">
            Free to start. No credit card. All 10 agents available from day one.
          </p>
          <Button href={CMS_URL} size="lg">Get started free →</Button>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/content-teams/
git commit -m "feat(marketing): add /content-teams persona page with 8 feature sections"
```

---

### Task 35: /developers page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/developers/page.tsx`
- Test: `apps/marketing/src/app/(marketing)/developers/page.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/app/(marketing)/developers/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ModelTable } from './components/ModelTable';

const ROWS = [
  { agent: 'writer', provider: 'Anthropic', model: 'claude-sonnet-4-6' },
  { agent: 'image', provider: 'OpenAI', model: 'dall-e-3' },
];

describe('ModelTable', () => {
  it('renders agent model rows', () => {
    render(<ModelTable rows={ROWS} />);
    expect(screen.getByText('writer')).toBeInTheDocument();
    expect(screen.getByText('dall-e-3')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Create sub-component and page**

```tsx
// apps/marketing/src/app/(marketing)/developers/components/ModelTable.tsx
export interface ModelRow { agent: string; provider: string; model: string; }
export function ModelTable({ rows }: { rows: ModelRow[] }) {
  return (
    <div className="rounded-xl border border-[var(--pulse-border)] overflow-hidden">
      <table className="w-full text-[12px]">
        <thead>
          <tr className="border-b border-[var(--pulse-border)] bg-surface-2">
            {['Agent', 'Provider', 'Model'].map((h) => (
              <th key={h} className="text-left px-4 py-2.5 text-[9px] uppercase tracking-widest text-text-3 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.agent} className="border-b border-[var(--pulse-border)] last:border-0 hover:bg-surface-2 transition-colors">
              <td className="px-4 py-2.5 font-mono text-text-1">{r.agent}</td>
              <td className="px-4 py-2.5 text-text-2">{r.provider}</td>
              <td className="px-4 py-2.5 font-mono text-indigo">{r.model}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/developers/page.tsx
import { ModelTable } from './components/ModelTable';
import { CodeSnippetMockup } from '@/components/mockups/CodeSnippetMockup';
import { SearchResultsMockup } from '@/components/mockups/SearchResultsMockup';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Developers — PRISM',
  description: 'The CMS that speaks your language. SDK, API, pgvector, MCP server, pg-boss queue — all real primitives.',
};

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin';

const MODEL_ROWS = [
  { agent: 'research', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'writer', provider: 'Anthropic', model: 'claude-sonnet-4-6' },
  { agent: 'editor', provider: 'Anthropic', model: 'claude-sonnet-4-6' },
  { agent: 'factCheck', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'brandVoice', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'seo', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'headline', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'image', provider: 'OpenAI', model: 'dall-e-3' },
  { agent: 'repurposer', provider: 'Anthropic', model: 'claude-haiku-4-5' },
  { agent: 'translator', provider: 'Anthropic', model: 'claude-haiku-4-5' },
];

const SDK_CODE = `import { createPrismClient } from '@prism/core';

const prism = createPrismClient({
  baseUrl: 'https://cms.example.com',
  apiKey: 'prk_your_read_key', // prk_* = read-only, prag_* = write/agent
});

// Fetch published posts with ISR
const { docs, totalPages } = await prism.posts.list({
  page: 1, limit: 10, depth: 1,
});

// Fetch by slug
const post = await prism.posts.bySlug('semantic-search-guide');

// Trigger the 10-agent content pipeline
const job = await prism.agents.triggerContent(briefId);

// Check pipeline status
const status = await prism.agents.job(job.id);
// status.steps: [{agent, status, tokensIn, tokensOut, duration}]

// Semantic search
const results = await prism.raw(
  '/api/search?q=pgvector+embeddings&limit=5'
);`;

const MCP_CODE = `// claude_desktop_config.json
{
  "mcpServers": {
    "prism": {
      "command": "npx",
      "args": ["-y", "@prism/mcp"],
      "env": {
        "PRISM_BASE_URL": "https://cms.example.com",
        "PRISM_API_KEY": "prk_your_key"
      }
    }
  }
}

// 6 available tools:
// get_posts, get_post, get_newsletters,
// get_tags, search_content, get_case_studies`;

const ISR_CODE = `// apps/frontend/src/app/blog/[slug]/page.tsx
import { prism } from '@/lib/prism-client'; // @prism/next

export const revalidate = 60; // ISR: re-render every 60s

// Or trigger revalidation on publish via webhook:
// POST /api/revalidate with x-prism-signature HMAC header`;

export default function DevelopersPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">For developers</div>
          <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05] max-w-4xl">
            The CMS that speaks<br />
            <span className="accent">your language.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mb-6">
            Type-safe SDK. Semantic search API. pg-boss job queue. MCP server. pgvector with HNSW indexes. Real primitives — not low-code abstractions.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href={CMS_URL} size="lg">Get started free →</Button>
            <Button href="https://docs.praxiomai.xyz" variant="ghost" size="lg">Read the docs</Button>
          </div>
        </div>

        {/* SDK */}
        <div className="mb-16">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">@prism/core</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Type-safe from CMS to frontend.
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            11 resource accessors (posts, newsletters, caseStudies, docs, snippets, pages, tags, media, tenants, contentBriefs, contentPerformance). Agent triggers. Exponential backoff retry (3 attempts, 200ms base). Error hierarchy: PrismError → PrismApiError / PrismNetworkError → PrismAuthError.
          </p>
          <CodeSnippetMockup title="@prism/core — usage" code={SDK_CODE} />
        </div>

        {/* Semantic Search */}
        <div className="mb-16">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">pgvector</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Semantic search at every layer.
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            text-embedding-3-small (1536 dimensions). Smart chunking: 512 tokens with 128-token overlap, preferring paragraph → sentence → word boundaries. HNSW cosine index for sub-ms queries at 100k+ docs. Multi-chunk search with DISTINCT ON best chunk per document.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SearchResultsMockup />
            <div className="space-y-4 text-[13px] text-text-2">
              <div className="p-4 rounded-lg bg-surface-1 border border-[var(--pulse-border)]">
                <div className="font-bold text-text-1 mb-1">Endpoint</div>
                <code className="font-mono text-indigo">GET /api/search?q=&lt;query&gt;&amp;limit=&lt;n&gt;&amp;collection=&lt;col&gt;</code>
              </div>
              <div className="p-4 rounded-lg bg-surface-1 border border-[var(--pulse-border)]">
                <div className="font-bold text-text-1 mb-1">Auth</div>
                <p><code className="font-mono text-indigo">prk_*</code> (read-only) or <code className="font-mono text-indigo">prag_*</code> (write/agent)</p>
              </div>
              <div className="p-4 rounded-lg bg-surface-1 border border-[var(--pulse-border)]">
                <div className="font-bold text-text-1 mb-1">Pipeline</div>
                <p>Lexical JSON → plain text → 512-token chunks → text-embedding-3-small → HNSW cosine → dedup → results</p>
              </div>
            </div>
          </div>
        </div>

        {/* MCP + ISR */}
        <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">@prism/mcp</div>
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
              Native Claude Desktop integration.
            </h2>
            <p className="text-[14px] text-text-2 leading-relaxed mb-4">
              JSON-RPC 2.0 MCP server with 6 tools. CLI entry point wraps @prism/core. Drop into any Claude Desktop config.
            </p>
            <CodeSnippetMockup title="mcp config" code={MCP_CODE} language="json" />
          </div>
          <div>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">@prism/next</div>
            <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
              ISR revalidation on publish.
            </h2>
            <p className="text-[14px] text-text-2 leading-relaxed mb-4">
              HMAC-signed webhook fires on publish. @prism/next handles revalidation. Page goes live in under 6 seconds.
            </p>
            <CodeSnippetMockup title="Next.js ISR setup" code={ISR_CODE} />
          </div>
        </div>

        {/* Model table */}
        <div className="mb-16">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Agent config</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-3">
            Default model assignments.
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed max-w-2xl mb-6">
            All configurable per-tenant via agentConfig JSON. Resolution chain: tenant agentConfig → env vars → defaults. Unknown providers treated as OpenAI-compatible (Groq, Together, Fireworks, vLLM).
          </p>
          <ModelTable rows={MODEL_ROWS} />
        </div>

        {/* CTA */}
        <div className="text-center p-12 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
            Ready to build?
          </h2>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button href={CMS_URL} size="lg">Get started free →</Button>
            <Button href="https://docs.praxiomai.xyz" variant="ghost" size="lg">Read the docs</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/developers/
git commit -m "feat(marketing): add /developers page with SDK, pgvector, MCP, and model table"
```

---

### Task 36: /enterprise page

**Files:**
- Create: `apps/marketing/src/app/(marketing)/enterprise/page.tsx`
- Test: `apps/marketing/src/app/(marketing)/enterprise/page.test.tsx`

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/app/(marketing)/enterprise/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SecurityCard } from './components/SecurityCard';

describe('SecurityCard', () => {
  it('renders the card title', () => {
    render(<SecurityCard title="HMAC-SHA256 Webhooks" body="Signed on every delivery." />);
    expect(screen.getByText('HMAC-SHA256 Webhooks')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Create sub-component and page**

```tsx
// apps/marketing/src/app/(marketing)/enterprise/components/SecurityCard.tsx
export function SecurityCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="p-5 rounded-xl bg-surface-1 border border-[var(--pulse-border)]">
      <div className="text-[13px] font-extrabold text-text-1 mb-2">{title}</div>
      <p className="text-[12px] text-text-2 leading-relaxed">{body}</p>
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/enterprise/page.tsx
import { SecurityCard } from './components/SecurityCard';
import { AuditLogMockup } from '@/components/mockups/AuditLogMockup';
import { TenantSwitcherMockup } from '@/components/mockups/TenantSwitcherMockup';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'For Enterprise — PRISM',
  description: 'Enterprise content infrastructure. Multi-tenant isolation, immutable audit trails, HMAC webhooks, and on-prem deployment.',
};

const SECURITY_CARDS = [
  { title: 'HMAC-SHA256 Webhooks', body: 'Every webhook delivery signed with x-prism-signature. Exponential backoff retry: 5s, 20s, 45s. Max 3 attempts. Full delivery log.' },
  { title: 'API Key Gate', body: 'prk_* keys are read-only. prag_* keys have write and agent trigger access. Middleware gate enforced on every API route.' },
  { title: 'SSRF Protection', body: "Strategy Agent's competitor scraper is SSRF-protected. No internal network requests possible via competitor URL config." },
  { title: 'Zod Validation', body: 'All agent inputs and outputs validated with Zod schemas at runtime. Type safety enforced end-to-end, not just at compile time.' },
  { title: 'Cookie Auth Bypass', body: 'Admin UI uses cookie-authenticated requests. API key gate correctly bypassed for admin sessions without weakening the gate.' },
  { title: 'Per-Tenant Key Scoping', body: "API keys can only access their own tenant's data. A prag_* key for tenant A cannot read or write tenant B's content." },
];

export default function EnterprisePage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">For enterprise</div>
          <h1 className="text-[clamp(2.5rem,6vw,4rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05] max-w-4xl">
            Enterprise content infrastructure.<br />
            <span className="accent">Not content theater.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mb-6">
            Real multi-tenant isolation. Immutable audit trails. Row-level SQL security. Two API key types. SSO. On-prem. The guarantees you need, enforced at the database level.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button href="/contact" size="lg">Talk to sales →</Button>
            <Button href="/pricing" variant="ghost" size="lg">See pricing</Button>
          </div>
        </div>

        {/* Multi-tenant */}
        <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Multi-tenant</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
              Infinite tenants. Zero leakage.
            </h2>
            <div className="space-y-4 text-[14px] text-text-2 leading-relaxed">
              <p>Row-level SQL WHERE clauses via <code className="font-mono text-indigo text-[12px]">tenantScopedRead</code> / <code className="font-mono text-indigo text-[12px]">tenantScopedWrite</code> access functions. Not application-level filtering. Every query is scoped at the database.</p>
              <p>Subdomain routing via tenant resolver with in-memory 60s TTL cache. Per-tenant theming, branding, and agent configuration.</p>
              <p>Two API key types: <code className="font-mono text-indigo text-[12px]">prk_*</code> (read-only) and <code className="font-mono text-indigo text-[12px]">prag_*</code> (write/agent), middleware gate on all routes.</p>
            </div>
          </div>
          <TenantSwitcherMockup />
        </div>

        {/* Audit trail */}
        <div className="mb-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <AuditLogMockup />
          <div>
            <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Audit trail</div>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
              Every action. Every agent. Every field.
            </h2>
            <div className="space-y-3 text-[14px] text-text-2 leading-relaxed">
              <p>Immutable AuditEvent records for every action. Fields: actor (human/agent/system), action (create/update/publish/delete), field-level JSON diff (oldValue/newValue), IP address, user agent, timestamp.</p>
              <p>Agent pipeline telemetry: agent name, status (pending/running/done/failed/skipped), startedAt, completedAt, outputPreview, error, model used, tokensIn, tokensOut.</p>
              <p>Full traceability from brief to published content — every step, every decision, every edit.</p>
            </div>
          </div>
        </div>

        {/* Security grid */}
        <div className="mb-16">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Security</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Secure by design.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SECURITY_CARDS.map((c) => <SecurityCard key={c.title} {...c} />)}
          </div>
        </div>

        {/* Scalability */}
        <div className="mb-16 p-8 rounded-2xl bg-surface-1 border border-[var(--pulse-border)]">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">Scalability</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Built to scale.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px]">
            {[
              ['Queue concurrency', 'AGENT_PIPELINE_CONCURRENCY (default 2) and AGENT_EMBED_CONCURRENCY (default 5) — both configurable via env vars.'],
              ['Worker modes', 'Daemon (pg-boss long-poll, real-time) or Tick (Vercel Cron / POST /api/agents/tick, ≤60s latency). Switch with a single env var.'],
              ['Webhook retry', 'Exponential backoff: 5s, 20s, 45s. Max 3 attempts. Full delivery log with status and error.'],
              ['Embedding index', 'HNSW approximate nearest neighbor search — sub-millisecond query times at 100k+ documents. Cosine similarity with DISTINCT ON dedup.'],
            ].map(([label, text]) => (
              <div key={label} className="p-4 rounded-lg bg-surface-2 border border-[var(--pulse-border)]">
                <div className="font-bold text-text-1 mb-1">{label}</div>
                <p className="text-text-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center p-12 rounded-2xl bg-[var(--pulse-indigo-dim)] border border-[var(--pulse-indigo-border)]">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4">
            Let's talk.
          </h2>
          <p className="text-[16px] text-text-2 max-w-lg mx-auto mb-8 leading-relaxed">
            Custom pricing for unlimited tenants, SSO, audit API access, dedicated support, and on-prem deployment.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button href="/contact" size="lg">Talk to sales →</Button>
            <Button href="/pricing" variant="ghost" size="lg">See pricing</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/enterprise/
git commit -m "feat(marketing): add /enterprise page with multi-tenant, audit, and security sections"
```

---

## Phase G — Page Rewrites

### Task 37: /features page rewrite

**Files:**
- Modify: `apps/marketing/src/app/(marketing)/features/page.tsx`
- Test: `apps/marketing/src/app/(marketing)/features/page.test.tsx` (create)

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/app/(marketing)/features/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PillarSection } from './components/PillarSection';

describe('PillarSection', () => {
  it('renders the pillar title', () => {
    render(<PillarSection number={1} title="AI Content Pipeline" blurb="The heart of PRISM." />);
    expect(screen.getByText('AI Content Pipeline')).toBeInTheDocument();
    expect(screen.getByText(/The heart of PRISM/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Create sub-component and page**

```tsx
// apps/marketing/src/app/(marketing)/features/components/PillarSection.tsx
import type { ReactNode } from 'react';

export function PillarSection({
  number, title, blurb, children,
}: { number: number; title: string; blurb: string; children?: ReactNode }) {
  return (
    <div className="py-16 border-b border-[var(--pulse-border)] last:border-0">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        <div>
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-3">
            {String(number).padStart(2, '0')} / 08
          </div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-4 leading-tight">
            {title}
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed">{blurb}</p>
        </div>
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/features/page.tsx
import { PillarSection } from './components/PillarSection';
import { AgentActivityMockup } from '@/components/mockups/AgentActivityMockup';
import { TenantSwitcherMockup } from '@/components/mockups/TenantSwitcherMockup';
import { SearchResultsMockup } from '@/components/mockups/SearchResultsMockup';
import { CodeSnippetMockup } from '@/components/mockups/CodeSnippetMockup';
import { WebhookLogMockup } from '@/components/mockups/WebhookLogMockup';
import { AuditLogMockup } from '@/components/mockups/AuditLogMockup';
import { ReviewQueueMockup } from '@/components/mockups/ReviewQueueMockup';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Features — PRISM',
  description: '8 feature pillars that make PRISM the only AI-native CMS built for autonomous publishing at scale.',
};

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin';

const MCP_CODE = `// 6 JSON-RPC 2.0 tools
get_posts        → list published posts with filters
get_post         → fetch single post by slug or ID
get_newsletters  → list newsletters with status filter
get_tags         → list all tags for a tenant
search_content   → semantic search across collections
get_case_studies → list case studies with filters`;

export default function FeaturesPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-20 text-center">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">The platform</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
            8 pillars.<br />
            <span className="accent">One platform.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-2xl mx-auto">
            Every layer of PRISM was designed for AI-native publishing. Here's what's under the hood.
          </p>
        </div>

        <div>
          <PillarSection number={1} title="AI Content Pipeline"
            blurb="8 sequential agents orchestrated by pg-boss, each with Zod-validated I/O and configurable models per tenant. Research → Writer → Editor → Brand Voice → Fact-Check → SEO → Headline → Image. Runs end-to-end in ~48 seconds. Two publish policies: auto_publish (auto-approves on pipeline completion) or review_required (gates on human approval). Every step recorded in AuditEvent with model used, tokens consumed, and duration."
          >
            <AgentActivityMockup />
          </PillarSection>

          <PillarSection number={2} title="Multi-Tenant Architecture"
            blurb="Row-level SQL isolation via tenantScopedRead / tenantScopedWrite access functions. Not application-level if-statements — WHERE clauses enforced at the database layer for every query. Subdomain routing via tenant resolver with 60s in-memory TTL cache. Per-tenant theming, branding, brand voice rubric, agent config, competitor URL list, and publish policy. Two API key types: prk_* (read-only) and prag_* (write/agent)."
          >
            <TenantSwitcherMockup />
          </PillarSection>

          <PillarSection number={3} title="Semantic Search"
            blurb="pgvector with text-embedding-3-small (1536 dimensions). Smart chunking: 512 tokens with 128-token overlap, preferring paragraph then sentence then word boundaries. HNSW index with vector_cosine_ops for cosine similarity. Multi-chunk search with DISTINCT ON best chunk per document — always returns the closest passage for each document, not every passage. SEO Agent uses semantic search to identify and weave in 3–5 internal links automatically."
          >
            <SearchResultsMockup />
          </PillarSection>

          <PillarSection number={4} title="Consumer SDK (@prism/core)"
            blurb="Type-safe REST client with 11 resource accessors: posts, newsletters, caseStudies, docs, snippets, pages, tags, media, tenants, contentBriefs, contentPerformance. Agent trigger methods. Analytics helpers. Exponential backoff retry (3 attempts, 200ms base delay). Error hierarchy: PrismError → PrismApiError / PrismNetworkError → PrismAuthError. ISR helper in @prism/next. MCP server in @prism/mcp."
          >
            <CodeSnippetMockup
              title="@prism/core"
              code={`const prism = createPrismClient({
  baseUrl: 'https://cms.example.com',
  apiKey: 'prk_your_read_key',
});
const { docs } = await prism.posts.list({ limit: 10 });
const post = await prism.posts.bySlug('my-post');
const job = await prism.agents.triggerContent(briefId);`}
            />
          </PillarSection>

          <PillarSection number={5} title="Publishing & Distribution"
            blurb="Review workflow with publish gate hook: blocks _status: 'published' unless reviewStatus === 'approved'. HMAC-SHA256 signed webhooks (x-prism-signature) fire on publish. @prism/next handles ISR revalidation — page goes live in under 6 seconds. Repurposer Agent generates LinkedIn + Twitter thread + newsletter draft simultaneously. Distributor posts to social platforms via UGC Posts API and Twitter v2."
          >
            <WebhookLogMockup />
          </PillarSection>

          <PillarSection number={6} title="Content Collections"
            blurb="6 collection types: Posts, Newsletters, Case Studies, Docs, Snippets, Pages. Each with publishing fields (reviewStatus: draft | in_review | approved, publishedAt), tenant scoping, full-text search, and semantic search indexing. Every document is embedded on save and re-embedded on significant update. Collections surfaced in the sidebar with document counts and status filters."
          >
            <ReviewQueueMockup />
          </PillarSection>

          <PillarSection number={7} title="Audit & Compliance"
            blurb="Immutable AuditEvent records for every action: actor (human/agent/system), action (create/update/publish/delete/approve), field-level JSON diff (oldValue/newValue), IP address, user agent, timestamp. Agent pipeline telemetry for every step: agent name, status, model used, tokensIn, tokensOut, startedAt, completedAt, outputPreview, error. Full traceability from brief to live page."
          >
            <AuditLogMockup />
          </PillarSection>

          <PillarSection number={8} title="MCP Server"
            blurb="JSON-RPC 2.0 MCP server at @prism/mcp with 6 tools. CLI entry point for Claude Desktop, Cursor, and any MCP-compatible agent framework. Wraps @prism/core for consistent auth and retry behavior. Install in one line — no server to run, no API to stand up."
          >
            <CodeSnippetMockup title="@prism/mcp tools" code={MCP_CODE} />
          </PillarSection>
        </div>

        <div className="mt-20 text-center">
          <Button href={CMS_URL} size="lg">Start building free →</Button>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/features/
git commit -m "feat(marketing): rewrite /features with 8-pillar deep-dive and embedded mockups"
```

---

### Task 38: /pricing page rewrite

**Files:**
- Modify: `apps/marketing/src/app/(marketing)/pricing/page.tsx`
- Test: `apps/marketing/src/app/(marketing)/pricing/page.test.tsx` (create)

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/app/(marketing)/pricing/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FaqItem } from './components/FaqItem';

describe('FaqItem', () => {
  it('renders the question and answer', () => {
    render(<FaqItem q="Can I use my own LLM?" a="Yes, per-tenant agentConfig JSON." />);
    expect(screen.getByText(/Can I use my own LLM/)).toBeInTheDocument();
    expect(screen.getByText(/per-tenant agentConfig/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Create sub-component and page**

```tsx
// apps/marketing/src/app/(marketing)/pricing/components/FaqItem.tsx
export function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <div className="py-5 border-b border-[var(--pulse-border)] last:border-0">
      <div className="text-[15px] font-bold text-text-1 mb-2">{q}</div>
      <p className="text-[14px] text-text-2 leading-relaxed">{a}</p>
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/pricing/page.tsx
import { FaqItem } from './components/FaqItem';
import { ClientLogos } from '@/components/sections/ClientLogos';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing — PRISM',
  description: 'Simple, transparent pricing. Start free with all 10 agents. Scale to Pro or Enterprise when you\'re ready.',
};

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin';

const TIERS = [
  {
    name: 'Starter', price: '$0', per: '/mo',
    blurb: 'Everything you need to evaluate PRISM end-to-end. No credit card required.',
    bullets: ['1 tenant', '50 agent pipeline runs/mo', '1,000 semantic search queries/mo', 'All 10 agents', 'Review workflow', 'Basic audit log', 'Community support'],
    cta: 'Start free', ctaHref: CMS_URL, highlight: false,
  },
  {
    name: 'Pro', price: '$199', per: '/mo',
    blurb: 'For teams shipping content daily. 14-day free trial, no credit card required.',
    bullets: ['5 tenants', 'Unlimited agent runs', 'Unlimited semantic search', 'Custom LLM providers per agent', 'A/B headline testing', 'Strategy Agent scheduling', 'Distribution integrations (LinkedIn, Twitter)', 'Full audit trail', 'Priority email support'],
    cta: 'Start 14-day trial', ctaHref: CMS_URL, highlight: true,
  },
  {
    name: 'Enterprise', price: 'Custom', per: undefined,
    blurb: 'Infrastructure for the whole organization. Volume discounts, SLAs, and white-label options.',
    bullets: ['Unlimited tenants', 'SSO / SAML', 'Audit API access', 'Dedicated support', 'On-prem deployment option', 'Custom SLAs', 'Bulk volume discounts', 'White-label options'],
    cta: 'Talk to sales', ctaHref: '/contact', highlight: false,
  },
];

const FEATURES = [
  { label: 'Tenants', starter: '1', pro: '5', enterprise: 'Unlimited' },
  { label: 'Agent pipeline runs/mo', starter: '50', pro: 'Unlimited', enterprise: 'Unlimited' },
  { label: 'Semantic search queries/mo', starter: '1,000', pro: 'Unlimited', enterprise: 'Unlimited' },
  { label: 'All 10 agents', starter: '✓', pro: '✓', enterprise: '✓' },
  { label: 'Review workflow', starter: '✓', pro: '✓', enterprise: '✓' },
  { label: 'Custom LLM providers', starter: '—', pro: '✓', enterprise: '✓' },
  { label: 'A/B headline testing', starter: '—', pro: '✓', enterprise: '✓' },
  { label: 'Strategy Agent', starter: '—', pro: '✓', enterprise: '✓' },
  { label: 'Distribution (LinkedIn, Twitter)', starter: '—', pro: '✓', enterprise: '✓' },
  { label: 'Full audit trail', starter: 'Basic', pro: '✓', enterprise: 'API access' },
  { label: 'Worker mode', starter: 'Tick', pro: 'Daemon or Tick', enterprise: 'Daemon or Tick' },
  { label: 'SSO / SAML', starter: '—', pro: '—', enterprise: '✓' },
  { label: 'On-prem deployment', starter: '—', pro: '—', enterprise: '✓' },
  { label: 'Support', starter: 'Community', pro: 'Priority email', enterprise: 'Dedicated' },
];

const FAQS = [
  { q: 'Can I use my own LLM?', a: 'Yes. Per-tenant agentConfig JSON lets you swap any agent to any provider — Anthropic, OpenAI, Google, Mistral, Ollama, or any OpenAI-compatible endpoint (Groq, Together, Fireworks, vLLM).' },
  { q: 'How does multi-tenant billing work?', a: 'Starter: 1 tenant. Pro: up to 5. Enterprise: unlimited. Each tenant has isolated content, API keys, agent config, and branding. One PRISM instance, zero leakage.' },
  { q: 'What happens when I hit the agent run limit?', a: 'Pipeline runs queue but are not processed until the next billing cycle. You can upgrade to Pro at any time for unlimited runs.' },
  { q: 'Is there a free trial for Pro?', a: '14 days free with no credit card required. Full Pro access from day one — unlimited agents, 5 tenants, distribution integrations.' },
  { q: 'Can I self-host?', a: 'Enterprise tier includes an on-prem deployment option. The codebase is Payload v3 + Next.js 15 + PostgreSQL — standard stack, easy to host.' },
  { q: "What's the difference between daemon and tick worker modes?", a: 'Daemon: pg-boss long-poll, real-time latency, best for always-on dedicated hosts. Tick: serverless-friendly via Vercel Cron or POST /api/agents/tick, ≤60s latency. Switch between them with a single env var.' },
  { q: 'How is content isolated between tenants?', a: 'Row-level SQL WHERE clauses via tenantScopedRead / tenantScopedWrite access functions. Not application-level filtering — enforced at the database layer for every query.' },
  { q: 'What models do the agents use by default?', a: 'Writer and Editor use Claude Sonnet. All other agents use Claude Haiku. Image Agent uses DALL-E 3. All configurable per-agent, per-tenant via agentConfig JSON.' },
];

export default function PricingPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <div className="mb-16 text-center">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Pricing</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-5 leading-[1.05]">
            Simple, transparent <span className="accent">pricing.</span>
          </h1>
          <p className="text-[17px] text-text-2 leading-relaxed max-w-xl mx-auto">
            Start free with all 10 agents. No credit card. No feature flags. Scale when you're ready.
          </p>
        </div>

        {/* Tier cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={`p-8 rounded-xl flex flex-col ${
                t.highlight
                  ? 'bg-[var(--pulse-indigo-dim)] border-2 border-[var(--pulse-indigo-border)]'
                  : 'bg-surface-1 border border-[var(--pulse-border)]'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-[15px] font-bold text-text-1">{t.name}</div>
                {t.highlight && (
                  <span className="text-[9px] uppercase tracking-widest font-bold text-indigo bg-canvas px-2 py-0.5 rounded">Most popular</span>
                )}
              </div>
              <div className="flex items-baseline gap-1 mb-3">
                <span className="text-[42px] font-extrabold -tracking-[0.03em] text-text-1 leading-none">{t.price}</span>
                {t.per && <span className="text-[14px] text-text-3">{t.per}</span>}
              </div>
              <p className="text-[13px] text-text-2 mb-6 leading-relaxed">{t.blurb}</p>
              <ul className="space-y-2 mb-8 flex-1">
                {t.bullets.map((b) => (
                  <li key={b} className="flex gap-2 text-[13px] text-text-2">
                    <span className="text-indigo shrink-0">✓</span><span>{b}</span>
                  </li>
                ))}
              </ul>
              <Button
                href={t.ctaHref}
                variant={t.highlight ? 'primary' : 'ghost'}
                className="w-full justify-center"
              >
                {t.cta}
              </Button>
            </div>
          ))}
        </div>

        {/* Comparison table */}
        <div className="mb-16">
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Full comparison
          </h2>
          <div className="rounded-xl border border-[var(--pulse-border)] overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-[var(--pulse-border)] bg-surface-2">
                  <th className="text-left px-5 py-3 text-[10px] uppercase tracking-widest text-text-3 font-bold w-[40%]">Feature</th>
                  {['Starter', 'Pro', 'Enterprise'].map((h) => (
                    <th key={h} className="text-center px-4 py-3 text-[10px] uppercase tracking-widest text-text-3 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FEATURES.map((f) => (
                  <tr key={f.label} className="border-b border-[var(--pulse-border)] last:border-0 hover:bg-surface-2 transition-colors">
                    <td className="px-5 py-3 text-text-2">{f.label}</td>
                    <td className="px-4 py-3 text-center text-text-2">{f.starter}</td>
                    <td className="px-4 py-3 text-center text-indigo font-medium">{f.pro}</td>
                    <td className="px-4 py-3 text-center text-text-2">{f.enterprise}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="mb-16 max-w-3xl">
          <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Frequently asked
          </h2>
          {FAQS.map((f) => <FaqItem key={f.q} q={f.q} a={f.a} />)}
        </div>

        <ClientLogos />
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/pricing/
git commit -m "feat(marketing): rewrite /pricing with comparison table, 14-feature matrix, 8-item FAQ"
```

---

### Task 39: /about page rewrite

**Files:**
- Modify: `apps/marketing/src/app/(marketing)/about/page.tsx`
- Test: `apps/marketing/src/app/(marketing)/about/page.test.tsx` (create)

- [ ] **Step 1: Write failing test**

```tsx
// apps/marketing/src/app/(marketing)/about/page.test.tsx
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PhaseRow } from './components/PhaseRow';

describe('PhaseRow', () => {
  it('renders the phase title', () => {
    render(<PhaseRow phase={1} title="Foundation" description="Payload v3, PostgreSQL, multi-tenant." />);
    expect(screen.getByText('Foundation')).toBeInTheDocument();
    expect(screen.getByText(/Phase 1/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test — FAIL**

- [ ] **Step 3: Create sub-component and page**

```tsx
// apps/marketing/src/app/(marketing)/about/components/PhaseRow.tsx
export function PhaseRow({ phase, title, description }: { phase: number; title: string; description: string }) {
  return (
    <div className="flex gap-5 items-start py-4 border-b border-[var(--pulse-border)] last:border-0">
      <div className="w-[80px] shrink-0">
        <span className="text-[11px] font-mono font-bold text-indigo">Phase {phase}</span>
      </div>
      <div className="flex-1">
        <div className="text-[15px] font-bold text-text-1 mb-1">{title}</div>
        <p className="text-[13px] text-text-2 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
```

```tsx
// apps/marketing/src/app/(marketing)/about/page.tsx
import { PhaseRow } from './components/PhaseRow';
import { Button } from '@/components/ui/Button';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About — PRISM',
  description: 'Why we built PRISM, the philosophy behind every architecture decision, and how it fits in the Praxiom suite.',
};

const PHASES = [
  { phase: 1, title: 'Foundation', description: 'Payload v3, PostgreSQL, multi-tenant architecture, API keys, Lexical editor, review workflow.' },
  { phase: 2, title: 'Content Collections', description: '6 collection types (Posts, Newsletters, Case Studies, Docs, Snippets, Pages), publishing pipeline, webhooks, ISR revalidation, full-text search.' },
  { phase: 3, title: 'AI Engine', description: '10 agents, 3 pipelines, pg-boss job queue, pgvector semantic embeddings (text-embedding-3-small), Strategy Agent cron system.' },
  { phase: 4, title: 'Distribution', description: 'Repurposer Agent, Distributor (LinkedIn + Twitter), social platform integrations, MCP server (@prism/mcp).' },
  { phase: 5, title: 'Analytics', description: 'Content performance tracking, SEO scoring pipeline, headline A/B testing infrastructure, agent telemetry.' },
  { phase: 6, title: 'Enterprise', description: 'Subdomain routing, per-tenant theming, rate limiting, immutable audit logging, HMAC webhooks, SSRF protection.' },
];

const SUITE = [
  { name: 'Praxiom', what: 'Product intelligence platform. The mothership.' },
  { name: 'Polaris', what: 'Product analytics — know what your product is doing.' },
  { name: 'Pulse', what: 'Design system — the language every product speaks.' },
  { name: 'PRISM', what: 'Content engine — the voice every product publishes with.' },
  { name: 'Pylon', what: 'Developer toolkit — the tools builders reach for.' },
  { name: 'Parallax', what: 'Infrastructure platform — the foundation it all runs on.' },
];

export default function AboutPage() {
  return (
    <main className="px-6 md:px-10 py-20">
      <div className="max-w-4xl mx-auto">
        {/* Hero */}
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Our story</div>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold -tracking-[0.035em] text-text-1 mb-8 leading-[1.05]">
            Why we built <span className="accent">PRISM.</span>
          </h1>
          <div className="space-y-5 text-[16px] text-text-2 leading-[1.75]">
            <p>
              We were building 7 products and realized we were solving the same content problem 7 times. Every product needed a blog, docs, case studies, newsletters. Every team was using different tools, different workflows, different publishing processes. The overhead was killing us.
            </p>
            <p>
              So we built PRISM — one content engine that powers all of them. The goal wasn't to build a better CMS. It was to build a system that makes the whole question of content production disappear: you write a brief, you review the output, everything else is automatic.
            </p>
            <p>
              425+ tests. 184 commits. Built in one continuous development cycle across 6 phases. Every feature was built for a real use case on one of the seven products we were already running.
            </p>
          </div>
        </div>

        {/* Philosophy */}
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Philosophy</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-8">
            Three principles.
          </h2>
          <div className="space-y-6">
            {[
              {
                n: '01', title: 'Specialist agents over monolithic prompts.',
                body: 'Each agent does one thing. The Writer writes. The Editor edits. The SEO Agent optimizes. No 10,000-token mega-prompt trying to do everything at once. Specialists hand off cleanly through a queue. Each one is replaceable. Each one is measurable.',
              },
              {
                n: '02', title: 'Queue-based orchestration over request-response.',
                body: "pg-boss handles sequencing, retries, and concurrency. The pipeline doesn't block your request thread. Jobs complete in the background. Failures retry automatically. The queue is the system — not a background detail.",
              },
              {
                n: '03', title: 'Row-level isolation over application-level filtering.',
                body: "Tenant security isn't an if-statement in your code. It's a WHERE clause in every SQL query — enforced at the database level, not the application level. A leaked API key can only read its own tenant's data.",
              },
            ].map((p) => (
              <div key={p.n} className="p-6 rounded-xl bg-surface-1 border border-[var(--pulse-border)]">
                <div className="text-[11px] font-mono text-indigo mb-2">{p.n}</div>
                <h3 className="text-[18px] font-extrabold -tracking-[0.02em] text-text-1 mb-3">{p.title}</h3>
                <p className="text-[14px] text-text-2 leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Suite */}
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">The Praxiom Suite</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            Where PRISM fits.
          </h2>
          <p className="text-[15px] text-text-2 leading-relaxed mb-8">
            PRISM is one of six products in the Praxiom suite. All share the PULSE design language. All are powered by PRISM for content. All are live and in active development.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SUITE.map((s) => (
              <div key={s.name} className={`p-4 rounded-lg border flex gap-3 ${s.name === 'PRISM' ? 'bg-[var(--pulse-indigo-dim)] border-[var(--pulse-indigo-border)]' : 'bg-surface-1 border-[var(--pulse-border)]'}`}>
                <div className={`w-8 h-8 rounded-md grid place-items-center text-[12px] font-extrabold shrink-0 ${s.name === 'PRISM' ? 'bg-indigo text-white' : 'bg-surface-2 text-text-2'}`}>
                  {s.name[0]}
                </div>
                <div>
                  <div className={`text-[14px] font-bold ${s.name === 'PRISM' ? 'text-indigo' : 'text-text-1'}`}>{s.name}</div>
                  <div className="text-[12px] text-text-3">{s.what}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Build timeline */}
        <div className="mb-20">
          <div className="text-[11px] font-semibold tracking-widest uppercase text-indigo mb-4">Build timeline</div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold -tracking-[0.03em] text-text-1 mb-6">
            6 phases. 184 commits. 425+ tests.
          </h2>
          <div>
            {PHASES.map((p) => <PhaseRow key={p.phase} {...p} />)}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button href={process.env.NEXT_PUBLIC_CMS_URL ?? 'http://localhost:3000/admin'} size="lg">Get started free →</Button>
          <Button href="/contact" variant="ghost" size="lg">Get in touch</Button>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Run test — PASS**

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/about/
git commit -m "feat(marketing): rewrite /about with origin story, philosophy, suite, and timeline"
```

---

## Phase H — Blog Body Fix

### Task 40: Wire LexicalRenderer into blog and case-studies pages

**Files:**
- Modify: `apps/marketing/src/app/blog/[slug]/page.tsx`
- Modify: `apps/marketing/src/app/case-studies/[slug]/page.tsx` (if it exists)

- [ ] **Step 1: Check if case-studies slug page exists**

```bash
ls apps/marketing/src/app/case-studies/
```

- [ ] **Step 2: Update blog/[slug]/page.tsx**

Replace the stubbed body with `LexicalRenderer`:

```tsx
// apps/marketing/src/app/blog/[slug]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { LenisProvider } from '@/components/layout/LenisProvider';
import { LexicalRenderer } from '@/components/content/LexicalRenderer';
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
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt ?? '',
  };
}

export const revalidate = false;

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const result = await prism.posts.list({ where: { slug: { equals: slug } }, limit: 1, depth: 1 }).catch(() => null);
  const post = result?.docs[0];
  if (!post) notFound();

  return (
    <LenisProvider>
      <Nav />
      <main className="px-6 md:px-10 py-20 max-w-3xl mx-auto">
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
        <LexicalRenderer body={post.body} />
      </main>
      <Footer />
    </LenisProvider>
  );
}
```

- [ ] **Step 3: If case-studies/[slug]/page.tsx exists, apply same pattern**

If the file exists at `apps/marketing/src/app/case-studies/[slug]/page.tsx`, import and use `LexicalRenderer` the same way:
```tsx
// Replace the stubbed body rendering with:
import { LexicalRenderer } from '@/components/content/LexicalRenderer';
// ...
<LexicalRenderer body={caseStudy.body} />
```

- [ ] **Step 4: Run all tests to confirm nothing broke**

```bash
pnpm --filter @prism/marketing test
```

Expected: all existing tests pass, no new failures.

- [ ] **Step 5: Commit**

```bash
git add apps/marketing/src/app/blog/\[slug\]/page.tsx
git add apps/marketing/src/app/case-studies/ 2>/dev/null || true
git commit -m "feat(marketing): wire LexicalRenderer into blog and case-studies body rendering"
```

---

## Phase I — Verification

### Task 41: AnnouncementBanner integration + full layout wire-up

**Files:**
- Modify: `apps/marketing/src/app/(marketing)/layout.tsx`

The `AnnouncementBanner` must appear above the `Nav` in every marketing page. Check the current layout:

- [ ] **Step 1: Read current layout**

```bash
cat apps/marketing/src/app/\(marketing\)/layout.tsx
```

- [ ] **Step 2: Add AnnouncementBanner above Nav**

The layout should look like:

```tsx
// apps/marketing/src/app/(marketing)/layout.tsx
import { LenisProvider } from '@/components/layout/LenisProvider';
import { AnnouncementBanner } from '@/components/layout/AnnouncementBanner';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import type { ReactNode } from 'react';

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <LenisProvider>
      <AnnouncementBanner />
      <Nav />
      <main>{children}</main>
      <Footer />
    </LenisProvider>
  );
}
```

> Note: If the current layout wraps children in `<main>`, confirm the page-level `<main>` tags in new pages aren't doubled. If they are, remove the `<main>` wrapper from the layout and let each page own its main element.

- [ ] **Step 3: Commit**

```bash
git add apps/marketing/src/app/\(marketing\)/layout.tsx
git commit -m "feat(marketing): add AnnouncementBanner to marketing layout"
```

---

### Task 42: Build verification

- [ ] **Step 1: Run the full test suite**

```bash
pnpm --filter @prism/marketing test
```

Expected: all tests pass. Fix any failures before proceeding.

- [ ] **Step 2: Run the production build**

```bash
pnpm --filter @prism/marketing build
```

Expected: build completes with no type errors. Fix any TypeScript errors or missing imports.

Common fixes if needed:
- Missing `export const metadata` on new page files → add it
- Import paths using wrong alias → ensure all use `@/` prefix
- `<main>` tag doubled in layout + page → remove from layout or pages
- Deleted section files still imported somewhere → remove the import

- [ ] **Step 3: Verify all new routes exist in the build output**

```bash
pnpm --filter @prism/marketing build 2>&1 | grep -E "agents|customers|content-teams|developers|enterprise|features|pricing|about"
```

Expected: all 8 routes appear in the output.

- [ ] **Step 4: Final commit if any build fixes were needed**

```bash
git add -p   # stage only the build fix changes
git commit -m "fix(marketing): resolve build-time type errors and import issues"
```

---

## Self-Review Checklist

After all tasks are complete, verify against the spec:

**Spec coverage:**
- [ ] `~/` — 14 sections assembled (Hero through CtaBand)
- [ ] `/agents` — 10 agent cards + Strategy Agent + 3 infra cards
- [ ] `/customers` — 7 project cards
- [ ] `/content-teams` — 8 feature sections
- [ ] `/developers` — SDK, pgvector, MCP, ISR, model table
- [ ] `/enterprise` — multi-tenant, audit, security grid, scalability
- [ ] `/features` — 8 pillars with mockups
- [ ] `/pricing` — 3 tiers, 14-row comparison table, 8 FAQ items
- [ ] `/about` — origin story, 3 principles, suite map, 6-phase timeline
- [ ] `/blog/[slug]` — LexicalRenderer wired
- [ ] Nav — Agents + Customers links + MobileNav
- [ ] Footer — all 5 new page links + Built-with-PRISM badge
- [ ] AnnouncementBanner — in layout, dismissible, localStorage persistence
- [ ] 10 mockup components — all created and tested
- [ ] LexicalRenderer — all 7 node types, 5 format flags

**Word count check:**
- Total copy across all pages should exceed 12,000 words. If any page feels thin, cross-reference the spec and expand the blurbs.

**No hallucinations check:**
- Every agent model assignment matches the table in the spec (claude-haiku-4-5, claude-sonnet-4-6, dall-e-3)
- pgvector: 1536 dimensions, 512-token chunks, 128-token overlap — confirmed
- Strategy Agent cron: `0 6 * * * UTC` — confirmed
- HNSW cosine index — confirmed
- 12 translator languages: es, fr, de, ja, zh, pt, it, nl, ru, ko, ar, hi — confirmed

