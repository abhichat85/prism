import { describe, expect, it } from 'vitest';
import { shouldDeclareWinner, pickVariantForVisitor, HeadlineVariant } from './headline-variants';

describe('headline-variants', () => {
  describe('shouldDeclareWinner', () => {
    it('returns null with fewer than 2 variants', () => {
      expect(shouldDeclareWinner([{ title: 'A', score: 80, isWinner: false, impressions: 2000, clicks: 100 }])).toBeNull();
    });

    it('returns null when not enough impressions', () => {
      const variants: HeadlineVariant[] = [
        { title: 'A', score: 80, isWinner: false, impressions: 500, clicks: 50 },
        { title: 'B', score: 70, isWinner: false, impressions: 500, clicks: 30 },
      ];
      expect(shouldDeclareWinner(variants)).toBeNull();
    });

    it('returns winner when CTR advantage exceeds 10%', () => {
      const variants: HeadlineVariant[] = [
        { title: 'A', score: 80, isWinner: false, impressions: 1500, clicks: 150 }, // 10% CTR
        { title: 'B', score: 70, isWinner: false, impressions: 1500, clicks: 100 }, // 6.7% CTR
      ];
      const winner = shouldDeclareWinner(variants);
      expect(winner).not.toBeNull();
      expect(winner!.title).toBe('A');
    });

    it('returns null when advantage is below threshold', () => {
      const variants: HeadlineVariant[] = [
        { title: 'A', score: 80, isWinner: false, impressions: 1500, clicks: 100 }, // 6.67%
        { title: 'B', score: 70, isWinner: false, impressions: 1500, clicks: 95 },  // 6.33%
      ];
      expect(shouldDeclareWinner(variants)).toBeNull();
    });

    it('handles zero clicks on second variant', () => {
      const variants: HeadlineVariant[] = [
        { title: 'A', score: 80, isWinner: false, impressions: 1500, clicks: 100 },
        { title: 'B', score: 70, isWinner: false, impressions: 1500, clicks: 0 },
      ];
      const winner = shouldDeclareWinner(variants);
      expect(winner!.title).toBe('A');
    });
  });

  describe('pickVariantForVisitor', () => {
    it('throws on empty variants', () => {
      expect(() => pickVariantForVisitor([])).toThrow();
    });

    it('returns the only variant if single', () => {
      const variant: HeadlineVariant = { title: 'A', score: 80, isWinner: false, impressions: 0, clicks: 0 };
      expect(pickVariantForVisitor([variant])).toBe(variant);
    });

    it('returns the winner if one is declared', () => {
      const variants: HeadlineVariant[] = [
        { title: 'A', score: 80, isWinner: true, impressions: 1000, clicks: 100 },
        { title: 'B', score: 70, isWinner: false, impressions: 1000, clicks: 50 },
      ];
      expect(pickVariantForVisitor(variants).title).toBe('A');
    });

    it('returns one of the variants randomly when no winner', () => {
      const variants: HeadlineVariant[] = [
        { title: 'A', score: 80, isWinner: false, impressions: 0, clicks: 0 },
        { title: 'B', score: 70, isWinner: false, impressions: 0, clicks: 0 },
      ];
      const result = pickVariantForVisitor(variants);
      expect(['A', 'B']).toContain(result.title);
    });
  });
});
