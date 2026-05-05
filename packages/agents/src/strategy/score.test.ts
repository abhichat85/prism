import { describe, expect, it } from 'vitest';
import { scoreGaps } from './score';

describe('scoreGaps', () => {
  it('ranks low-similarity topics first', () => {
    const ranked = scoreGaps({
      topics: [
        { topic: 'AI agents', topSimilarity: 0.2, competitorFrequency: 1, performanceProxy: 0 },
        { topic: 'B2B sales', topSimilarity: 0.85, competitorFrequency: 1, performanceProxy: 0 },
        { topic: 'Devops', topSimilarity: 0.5, competitorFrequency: 1, performanceProxy: 0 },
      ],
    });
    expect(ranked[0]?.topic).toBe('AI agents');
    expect(ranked[1]?.topic).toBe('Devops');
  });

  it('weights competitor frequency', () => {
    const ranked = scoreGaps({
      topics: [
        { topic: 'A', topSimilarity: 0.5, competitorFrequency: 1, performanceProxy: 0 },
        { topic: 'B', topSimilarity: 0.5, competitorFrequency: 5, performanceProxy: 0 },
      ],
    });
    expect(ranked[0]?.topic).toBe('B');
  });

  it('weights performance proxy', () => {
    const ranked = scoreGaps({
      topics: [
        { topic: 'A', topSimilarity: 0.5, competitorFrequency: 1, performanceProxy: 0 },
        { topic: 'B', topSimilarity: 0.5, competitorFrequency: 1, performanceProxy: 1 },
      ],
    });
    expect(ranked[0]?.topic).toBe('B');
  });

  it('drops topics that are not actually gaps (similarity ≥ 0.55)', () => {
    const ranked = scoreGaps({
      topics: [{ topic: 'A', topSimilarity: 0.9, competitorFrequency: 5, performanceProxy: 1 }],
    });
    expect(ranked).toEqual([]);
  });

  it('caps the result at top 5', () => {
    const ranked = scoreGaps({
      topics: Array.from({ length: 10 }).map((_, i) => ({
        topic: `T${i}`,
        topSimilarity: 0.1,
        competitorFrequency: 1,
        performanceProxy: 0,
      })),
    });
    expect(ranked).toHaveLength(5);
  });
});
