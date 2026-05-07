# @prism/marketing

Marketing website for PRISM CMS. Lives at `prism.praxiomai.xyz` (or the configured custom domain).

## Tech

- Next.js 15.4 App Router · React 19 · TypeScript
- Tailwind CSS v4 with PULSE design tokens (Praxiom Suite design system)
- Lenis smooth scroll · `motion` (Framer Motion) scroll-triggered reveals
- MDX for design-coupled copy · `@prism/core` for blog + case studies (ISR)

## Develop

cp .env.example .env.local
# Fill in PRISM_BASE_URL, PRISM_API_KEY, REVALIDATE_SECRET
pnpm install
pnpm --filter @prism/marketing dev
# → http://localhost:3001

## Test

pnpm --filter @prism/marketing test

## Build

pnpm --filter @prism/marketing build
