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
