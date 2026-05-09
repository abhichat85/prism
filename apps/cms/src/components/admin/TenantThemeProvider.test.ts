import { describe, expect, it } from 'vitest';
import { generateThemeVars, hexToHsl, hslToHex } from './TenantThemeProvider';

describe('TenantThemeProvider utilities', () => {
  describe('hexToHsl', () => {
    it('converts pure red', () => {
      const hsl = hexToHsl('#ff0000');
      expect(hsl).not.toBeNull();
      expect(hsl!.h).toBeCloseTo(0);
      expect(hsl!.s).toBeCloseTo(1);
      expect(hsl!.l).toBeCloseTo(0.5);
    });

    it('converts pure white', () => {
      const hsl = hexToHsl('#ffffff');
      expect(hsl).not.toBeNull();
      expect(hsl!.s).toBe(0);
      expect(hsl!.l).toBeCloseTo(1);
    });

    it('converts brand purple', () => {
      const hsl = hexToHsl('#a78bfa');
      expect(hsl).not.toBeNull();
      expect(hsl!.h).toBeGreaterThan(250);
      expect(hsl!.h).toBeLessThan(270);
    });

    it('returns null for invalid hex', () => {
      expect(hexToHsl('not-a-color')).toBeNull();
      expect(hexToHsl('#gg0000')).toBeNull();
    });

    it('handles hex without hash prefix', () => {
      const hsl = hexToHsl('ff0000');
      expect(hsl).not.toBeNull();
      expect(hsl!.h).toBeCloseTo(0);
    });
  });

  describe('hslToHex', () => {
    it('round-trips with hexToHsl', () => {
      const original = '#a78bfa';
      const hsl = hexToHsl(original)!;
      const result = hslToHex(hsl.h, hsl.s, hsl.l);
      // Allow ±1 due to rounding
      expect(result.toLowerCase()).toBe(original.toLowerCase());
    });

    it('converts pure black', () => {
      expect(hslToHex(0, 0, 0)).toBe('#000000');
    });

    it('converts pure white', () => {
      expect(hslToHex(0, 0, 1)).toBe('#ffffff');
    });
  });

  describe('generateThemeVars', () => {
    it('generates all expected CSS variables', () => {
      const vars = generateThemeVars('#a78bfa');
      expect(vars['--prism-brand']).toBe('#a78bfa');
      expect(vars['--prism-brand-light']).toBeDefined();
      expect(vars['--prism-brand-lighter']).toBeDefined();
      expect(vars['--prism-brand-dark']).toBeDefined();
      expect(vars['--prism-brand-darker']).toBeDefined();
      expect(vars['--prism-brand-h']).toBeDefined();
      expect(vars['--prism-brand-s']).toMatch(/%$/);
      expect(vars['--prism-brand-l']).toMatch(/%$/);
    });

    it('returns empty object for invalid color', () => {
      expect(generateThemeVars('invalid')).toEqual({});
    });

    it('light variant is lighter than original', () => {
      const vars = generateThemeVars('#336699');
      const originalHsl = hexToHsl('#336699')!;
      const lightHsl = hexToHsl(vars['--prism-brand-light']!)!;
      expect(lightHsl.l).toBeGreaterThan(originalHsl.l);
    });

    it('dark variant is darker than original', () => {
      const vars = generateThemeVars('#336699');
      const originalHsl = hexToHsl('#336699')!;
      const darkHsl = hexToHsl(vars['--prism-brand-dark']!)!;
      expect(darkHsl.l).toBeLessThan(originalHsl.l);
    });

    it('clamps light variants to not exceed 0.97', () => {
      // Very light color — lighter variant should be capped
      const vars = generateThemeVars('#f0f0f0');
      const lighterHsl = vars['--prism-brand-lighter']
        ? hexToHsl(vars['--prism-brand-lighter'])
        : null;
      if (lighterHsl) {
        expect(lighterHsl.l).toBeLessThanOrEqual(0.98); // small rounding tolerance
      }
    });
  });
});
