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
