/**
 * PULSE design tokens — the design system shared across the Praxiom Suite
 * (Praxiom · Polaris · Pulse · Pylon · Prism).
 *
 * Electric Indigo (#4f46e5) is the SOLE accent color. Use surface-depth
 * (canvas → surface4) instead of borders to express elevation.
 */

export const pulse = {
  canvas:    '#0d0d15',
  surface1:  '#12121c',
  surface2:  '#18182a',
  surface3:  '#1e1e33',
  surface4:  '#252540',

  indigo:      '#4f46e5',
  indigoHover: '#4338ca',
  indigoDim:   'rgba(79, 70, 229, 0.12)',
  indigoBorder:'rgba(79, 70, 229, 0.30)',

  text1: '#f4f4f5',
  text2: '#a1a1aa',
  text3: '#52525b',

  green: '#22c55e',
  amber: '#f59e0b',
  red:   '#ef4444',

  border: 'rgba(255, 255, 255, 0.07)',
} as const;

export type PulseToken = keyof typeof pulse;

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
