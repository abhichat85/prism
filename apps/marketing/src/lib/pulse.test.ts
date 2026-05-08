import { describe, expect, it } from 'vitest';
import { pulse, pulseCSSVars } from './pulse';

describe('pulse tokens', () => {
  it('exposes the Electric Indigo accent', () => {
    expect(pulse.indigo).toBe('hsl(235 100% 65%)');
  });

  it('exposes 5 monochromatic surface depth steps from canvas to surface4', () => {
    expect(pulse.canvas).toBe('hsl(0 0% 4%)');
    expect(pulse.surface1).toBe('hsl(0 0% 6%)');
    expect(pulse.surface2).toBe('hsl(0 0% 9%)');
    expect(pulse.surface3).toBe('hsl(0 0% 12%)');
    expect(pulse.surface4).toBe('hsl(0 0% 15%)');
  });

  it('exposes 3 text levels', () => {
    expect(pulse.text1).toBe('hsl(0 0% 95%)');
    expect(pulse.text2).toBe('hsl(220 9% 64%)');
    expect(pulse.text3).toBe('hsl(0 0% 40%)');
  });

  it('emits CSS custom properties via pulseCSSVars()', () => {
    const css = pulseCSSVars();
    expect(css).toContain('--pulse-canvas: hsl(0 0% 4%)');
    expect(css).toContain('--pulse-indigo: hsl(235 100% 65%)');
    expect(css).toContain('--pulse-text-1: hsl(0 0% 95%)');
  });
});
