/**
 * Marketing-app facade over the shared @prism/pulse package.
 *
 * Existing components import from this path; we keep the path stable but the
 * values now come from the shared design system. New code should import
 * directly from `@prism/pulse`.
 */

export { surface, accent, text, semantic, radius, space } from '@prism/pulse/tokens';

import { surface, accent, text, semantic } from '@prism/pulse/tokens';

export const pulse = {
  canvas: surface[0],
  surface1: surface[1],
  surface2: surface[2],
  surface3: surface[3],
  surface4: surface[4],

  indigo: accent.base,
  indigoHover: accent.glow,
  indigoDim: accent.soft,
  indigoBorder: accent.line,

  text1: text[1],
  text2: text[2],
  text3: text[3],

  green: semantic.success,
  amber: semantic.warning,
  red: semantic.danger,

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
